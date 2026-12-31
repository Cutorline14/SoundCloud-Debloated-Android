package io.github.cutorline14.scdebloated

import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMetadataRetriever
import android.media.MediaPlayer
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.provider.DocumentsContract
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.nio.ByteOrder
import java.util.concurrent.Executors
import kotlin.math.abs

/** La música guardada en el móvil: la carpeta que has elegido, sus canciones y cómo suenan. */
object Local {
    class Pista(val archivo: String, val fecha: Long, val titulo: String, val artista: String, val segundos: Int)

    private lateinit var contexto: Context
    private val ajustes get() = contexto.getSharedPreferences("local", Context.MODE_PRIVATE)
    private val pantalla = Handler(Looper.getMainLooper())
    private val fondo = Executors.newSingleThreadExecutor()
    private val ondas = Executors.newSingleThreadExecutor()

    var encendida: Boolean
        get() = ajustes.getBoolean("encendida", false)
        set(si) { ajustes.edit().putBoolean("encendida", si).apply(); if (!si) soltar() }
    val carpeta: String get() = ajustes.getString("nombre", "")!!
    var pistas = emptyList<Pista>()
        private set
    var mirando = false
        private set
    /** Avisa a la lista cuando hay canciones nuevas o cambia la que suena. */
    var alCambiar: (() -> Unit)? = null

    fun preparar(contexto: Context) {
        if (::contexto.isInitialized) return
        this.contexto = contexto.applicationContext
        if (encendida) { pistas = leerGuardadas(); mirar() }
    }

    /* ---------- La carpeta ---------- */
    fun elegirCarpeta(arbol: Uri) {
        contexto.contentResolver.takePersistableUriPermission(arbol, Intent.FLAG_GRANT_READ_URI_PERMISSION)
        val nombre = DocumentsContract.getTreeDocumentId(arbol).substringAfterLast('/').substringAfterLast(':').ifEmpty { "/" }
        ajustes.edit().putString("arbol", arbol.toString()).putString("nombre", nombre).apply()
        pistas = emptyList()
        mirar()
    }

    /** Busca las canciones de la carpeta y de las que tenga dentro. Las que ya conocía no las vuelve a abrir. */
    fun mirar() {
        val arbol = ajustes.getString("arbol", null)?.let(Uri::parse) ?: return
        if (mirando) return
        mirando = true
        avisar()
        val conocidas = pistas.associateBy { it.archivo }
        fondo.execute {
            val nuevas = mutableListOf<Pista>()
            runCatching {
                recorrer(arbol, DocumentsContract.getTreeDocumentId(arbol)) { archivo, nombre, fecha ->
                    nuevas += conocidas[archivo]?.takeIf { it.fecha == fecha } ?: leerFicha(archivo, nombre, fecha)
                    if (nuevas.size % 25 == 0) nuevas.toList().let { van -> pantalla.post { if (van.size > pistas.size) { pistas = van; avisar() } } }
                }
            }.onFailure { Log.w("SCD", "No se puede leer la carpeta: $it") }
            nuevas.sortWith(compareBy(String.CASE_INSENSITIVE_ORDER) { it.titulo })
            guardar(nuevas)
            pantalla.post { pistas = nuevas; mirando = false; avisar() }
        }
    }

    private fun recorrer(arbol: Uri, id: String, alEncontrar: (String, String, Long) -> Unit) {
        val columnas = arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_DISPLAY_NAME,
            DocumentsContract.Document.COLUMN_MIME_TYPE, DocumentsContract.Document.COLUMN_LAST_MODIFIED)
        val carpetas = mutableListOf<String>()
        contexto.contentResolver.query(DocumentsContract.buildChildDocumentsUriUsingTree(arbol, id), columnas, null, null, null)?.use { fila ->
            while (fila.moveToNext()) {
                val hijo = fila.getString(0)
                val nombre = fila.getString(1).orEmpty()
                val tipo = fila.getString(2).orEmpty()
                if (tipo == DocumentsContract.Document.MIME_TYPE_DIR) carpetas += hijo
                else if ((tipo.startsWith("audio/") && !tipo.contains("mpegurl")) || nombre.substringAfterLast('.').lowercase() in EXTENSIONES)
                    alEncontrar(DocumentsContract.buildDocumentUriUsingTree(arbol, hijo).toString(), nombre, fila.getLong(3))
            }
        }
        for (otra in carpetas) recorrer(arbol, otra, alEncontrar)
    }

    private fun leerFicha(archivo: String, nombre: String, fecha: Long): Pista {
        val lector = MediaMetadataRetriever()
        val dato = { cual: Int -> lector.extractMetadata(cual)?.trim().orEmpty() }
        // Sin datos dentro, valen los del nombre: «Artista - Canción.mp3»
        val partes = nombre.substringBeforeLast('.').split(" - ", limit = 2)
        return try {
            lector.setDataSource(contexto, Uri.parse(archivo))
            Pista(archivo, fecha,
                dato(MediaMetadataRetriever.METADATA_KEY_TITLE).ifEmpty { partes.last() },
                dato(MediaMetadataRetriever.METADATA_KEY_ARTIST).ifEmpty { if (partes.size > 1) partes[0] else "" },
                ((dato(MediaMetadataRetriever.METADATA_KEY_DURATION).toLongOrNull() ?: 0) / 1000).toInt())
        } catch (e: Exception) {
            Pista(archivo, fecha, partes.last(), if (partes.size > 1) partes[0] else "", 0)
        } finally { lector.release() }
    }

    private val memoria get() = File(contexto.filesDir, "local.json")

    private fun guardar(lista: List<Pista>) = runCatching {
        memoria.writeText(JSONArray(lista.map { JSONArray(listOf(it.archivo, it.fecha, it.titulo, it.artista, it.segundos)) }).toString())
    }

    private fun leerGuardadas() = runCatching {
        val lista = JSONArray(memoria.readText())
        List(lista.length()) { i -> lista.getJSONArray(i).run { Pista(getString(0), getLong(1), getString(2), getString(3), getInt(4)) } }
    }.getOrDefault(emptyList())

    private fun avisar() = alCambiar?.invoke()

    /* ---------- Lo que suena ---------- */
    private var reproductor: MediaPlayer? = null
    private var listo = false
    private var cola = emptyList<Pista>()
    private var lugar = 0
    private var fallos = 0
    private var aleatorio = false
    private var repetir = "" // «todas» o «una», como en SoundCloud
    var onda: FloatArray? = null
        private set

    /** La canción del móvil puesta ahora, o nada si suena la web. */
    val puesta get() = if (reproductor == null) null else cola.getOrNull(lugar)
    val activa get() = puesta != null

    fun poner(lista: List<Pista>, cual: Int, mezclar: Boolean = aleatorio) {
        if (lista.isEmpty()) return
        aleatorio = mezclar
        cola = if (mezclar) listOf(lista[cual]) + (lista - lista[cual]).shuffled() else lista
        orden = lista
        fallos = 0
        tocar(if (mezclar) 0 else cual)
    }
    private var orden = emptyList<Pista>() // la lista sin mezclar

    private fun tocar(cual: Int) {
        lugar = cual
        listo = false
        val pista = cola[cual]
        reproductor?.release()
        onda = null
        reproductor = MediaPlayer().apply {
            setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
            setWakeMode(contexto, PowerManager.PARTIAL_WAKE_LOCK)
            setOnPreparedListener { listo = true; fallos = 0; it.start(); contar() }
            setOnCompletionListener { if (repetir == "una") { it.seekTo(0); it.start() } else pasar(1, sola = true) }
            setOnErrorListener { _, que, _ -> Log.w("SCD", "No se puede poner ${pista.titulo}: $que"); alFallar(); true }
            runCatching { setDataSource(contexto, Uri.parse(pista.archivo)); prepareAsync() }.onFailure { pantalla.post(::alFallar) }
        }
        contar()
        ondas.execute {
            val enseñar = { alturas: FloatArray? -> pantalla.post { if (pista === puesta) { onda = alturas; contar() } }; Unit }
            if (pista === puesta) runCatching { ondaDe(pista, enseñar) { pista !== puesta } }.onFailure { Log.w("SCD", "Sin onda de ${pista.titulo}: $it") }
        }
    }

    // Un archivo estropeado se salta; si lo están todos, se para
    private fun alFallar() { if (++fallos < minOf(cola.size, 5)) pasar(1) else soltar() }

    private fun pasar(sentido: Int, sola: Boolean = false) {
        val destino = lugar + sentido
        when {
            destino in cola.indices -> tocar(destino)
            sola && repetir.isEmpty() -> { reproductor?.seekTo(0); contar() } // se acabó la lista
            else -> tocar(if (destino < 0) cola.lastIndex else 0)
        }
    }

    /** Deja de sonar y le devuelve los mandos a la web. */
    fun soltar() {
        if (reproductor == null) return
        pantalla.removeCallbacks(reloj)
        reproductor?.release()
        reproductor = null
        Motor.publicar()
        avisar()
    }

    fun mandar(orden: String, parte: Float) {
        val r = reproductor ?: return
        val suena = listo && r.isPlaying
        when (orden) {
            "play" -> if (suena) r.pause() else if (listo) r.start()
            "pausar" -> if (suena) r.pause()
            "seguir" -> if (listo && !suena) r.start()
            "siguiente" -> return pasar(1)
            "anterior" -> if (listo && r.currentPosition > 3000) r.seekTo(0) else return pasar(-1)
            "anterior-ya" -> return pasar(-1)
            "saltar" -> if (listo) r.seekTo((parte * r.duration).toLong(), MediaPlayer.SEEK_CLOSEST)
            "aleatorio" -> {
                aleatorio = !aleatorio
                val esta = cola[lugar]
                cola = if (aleatorio) listOf(esta) + (this.orden - esta).shuffled() else this.orden
                lugar = cola.indexOf(esta).coerceAtLeast(0)
            }
            "repetir" -> repetir = when (repetir) { "" -> "todas"; "todas" -> "una"; else -> "" }
        }
        contar()
    }

    private val reloj = Runnable { contar() }

    private fun contar() {
        pantalla.removeCallbacks(reloj)
        Motor.publicar()
        avisar()
        if (activa && (!listo || reproductor?.isPlaying == true)) pantalla.postDelayed(reloj, 500)
    }

    /** Con la misma forma que lo que cuenta la web, para que el reproductor y la notificación no noten la diferencia. */
    fun contarEn(estado: JSONObject) = estado.apply {
        val pista = puesta ?: return@apply
        val r = reproductor!!
        put("local", true).put("youtube", false).put("gusta", "").put("cancion", "").put("autor", "")
        put("titulo", pista.titulo).put("artista", pista.artista).put("portada", Portadas.DEL_MOVIL + pista.archivo)
        put("suena", !listo || r.isPlaying).put("tiempo", if (listo) r.currentPosition / 1000 else 0).put("exacto", if (listo) r.currentPosition else 0).put("cargando", !listo)
        put("duracion", if (listo) r.duration / 1000 else pista.segundos)
        put("aleatorio", aleatorio).put("repetir", repetir)
        val portadaDe = { cual: Int -> cola[(cual + cola.size) % cola.size].let { Portadas.DEL_MOVIL + it.archivo } }
        put("portadaSiguiente", portadaDe(lugar + 1)).put("portadaAnterior", portadaDe(lugar - 1))
    }

    /* ---------- La onda ---------- */
    // Cada onda se calcula una sola vez
    private fun ondaDe(pista: Pista, enseñar: (FloatArray?) -> Unit, cancelar: () -> Boolean) {
        val guardada = File(File(contexto.cacheDir, "ondas").apply { mkdirs() }, "%08x-%d".format(pista.archivo.hashCode(), pista.fecha))
        if (guardada.exists()) Onda.leer(guardada.readText())?.let { return enseñar(it) }
        val alturas = sacarOnda(Uri.parse(pista.archivo), enseñar, cancelar) ?: return
        enseñar(alturas)
        guardada.writeText(alturas.joinToString(",") { (it * 100).toInt().toString() })
    }

    /**
     * Mira lo fuerte que va la canción en cada una de sus partes, sin que suene. Las normales se escuchan enteras; en
     * las largas se hace una cata en cada parte, que tarda segundos en vez de minutos, y se va enseñando.
     */
    private fun sacarOnda(archivo: Uri, enseñar: (FloatArray?) -> Unit, cancelar: () -> Boolean): FloatArray? {
        val lector = MediaExtractor()
        var deco: MediaCodec? = null
        try {
            lector.setDataSource(contexto, archivo, null)
            val cual = (0 until lector.trackCount).first { lector.getTrackFormat(it).getString(MediaFormat.KEY_MIME)!!.startsWith("audio/") }
            val formato = lector.getTrackFormat(cual)
            lector.selectTrack(cual)
            val total = formato.getLong(MediaFormat.KEY_DURATION)
            deco = MediaCodec.createDecoderByType(formato.getString(MediaFormat.KEY_MIME)!!).apply { configure(formato, null, null, 0); start() }
            val alturas = FloatArray(BARRAS)
            val normal = { alturas.max().let { tope -> if (tope > 0) FloatArray(BARRAS) { alturas[it] / tope } else null } }
            val info = MediaCodec.BufferInfo()
            var queda = true

            /** Da de comer al decodificador y apunta lo que salga; dice si ha salido algo. */
            fun paso(parteFija: Int): Boolean {
                val entra = if (queda) deco.dequeueInputBuffer(5000) else -1
                if (entra >= 0) {
                    val letras = lector.readSampleData(deco.getInputBuffer(entra)!!, 0)
                    queda = letras >= 0
                    if (queda) deco.queueInputBuffer(entra, 0, letras, lector.sampleTime, 0)
                    else deco.queueInputBuffer(entra, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
                    lector.advance()
                }
                info.flags = 0
                val sale = deco.dequeueOutputBuffer(info, 5000)
                if (sale < 0) { info.flags = 0; return false }
                val parte = if (parteFija >= 0) parteFija else (info.presentationTimeUs * BARRAS / total).toInt().coerceIn(0, BARRAS - 1)
                val sonido = deco.getOutputBuffer(sale)!!.order(ByteOrder.nativeOrder()).asShortBuffer()
                for (n in 0 until sonido.remaining() step 16) alturas[parte] = maxOf(alturas[parte], abs(sonido.get(n).toFloat()))
                deco.releaseOutputBuffer(sale, false)
                return true
            }

            if (total < LARGA) while (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM == 0) { if (cancelar()) return null; paso(-1) }
            else for (i in 0 until BARRAS) {
                if (cancelar()) return null
                lector.seekTo(total * i / BARRAS + total / BARRAS / 2, MediaExtractor.SEEK_TO_CLOSEST_SYNC)
                deco.flush()
                queda = true
                var oidos = 0 // los primeros trozos salen mudos hasta que el decodificador coge el hilo
                var vueltas = 0
                while (oidos < 16 && vueltas++ < 60 && info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM == 0) if (paso(i)) oidos++
                info.flags = 0
                if (i % 12 == 11) enseñar(normal())
            }
            return normal()
        } finally { deco?.release(); lector.release() }
    }
    private const val LARGA = 8 * 60_000_000L // en millonésimas de segundo

    private val EXTENSIONES = setOf("mp3", "m4a", "aac", "flac", "ogg", "opus", "wav")
}
