package io.github.cutorline14.scdebloated

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.graphics.Bitmap
import android.graphics.drawable.Icon
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaDescription
import android.media.MediaMetadata
import android.media.browse.MediaBrowser.MediaItem
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.service.media.MediaBrowserService
import android.util.Log
import org.json.JSONObject
import java.util.concurrent.Executors
import kotlin.math.abs

private const val AVISO = 1
private const val CANAL = "sonando"
private const val PARADA_LARGA = 10 * 60_000L
private const val RAIZ = "raiz"
private const val RECIENTE = "reciente"
private const val PORTADA = "portada"
private const val LOCAL = "local"
private const val SEGUIR = "seguir"
private const val GUSTA = "gusta"
private const val ALEATORIO = "aleatorio"
private const val REPETIR = "repetir"
private const val ESPERA_MAXIMA = 40_000L
// Así se le dice a Android Auto cómo enseñar cada apartado
private const val ESTILO = "android.media.browse.CONTENT_STYLE_PLAYABLE_HINT"
private const val ESTILO_CARPETAS = "android.media.browse.CONTENT_STYLE_BROWSABLE_HINT"
private const val EN_LISTA = 1
private const val EN_CUADRICULA = 2
private const val CANCION = "cancion:"
private val FRESCA = Regex("^fresca\\d+:")

/**
 * Mantiene la música con la app fuera de la pantalla y enseña lo que suena en la notificación,
 * la pantalla de bloqueo, los auriculares y Android Auto.
 */
class Servicio : MediaBrowserService() {
    private lateinit var sesion: MediaSession
    private lateinit var audio: AudioManager
    private lateinit var despierto: PowerManager.WakeLock
    private val reloj = Handler(Looper.getMainLooper())
    private val descargas = Executors.newSingleThreadExecutor()
    private var imagen: Bitmap? = null
    private var direccion = ""
    private var ficha = ""
    private var delante = false
    private var sonaba = false
    private var tieneAudio = false
    private var pausadaPorOtro = false
    private var ultimoTiempo = 0
    private var ultimaHora = 0L
    private var pedidoHasta = 0L // has pedido música y todavía no suena: el coche enseña que está cargando
    private var mandosPuestos = ""

    override fun attachBaseContext(base: Context) = super.attachBaseContext(Idioma.envolver(base))

    override fun onCreate() {
        super.onCreate()
        vivo = this
        audio = getSystemService(AudioManager::class.java)
        despierto = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "SCDebloated:musica")
        getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(CANAL, getString(R.string.canal), NotificationManager.IMPORTANCE_LOW))
        sesion = MediaSession(this, "SCDebloated").apply {
            setCallback(mandos)
            setSessionActivity(abrirApp())
            isActive = true
        }
        sessionToken = sesion.sessionToken
        registerReceiver(sinAuriculares, IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY))
        Paleta.cargar(this)
        Motor.arrancar(this) // Android Auto puede abrir esto sin haber abierto la app
        pintar(Motor.estado)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Android exige la notificación nada más arrancar
        ponerDelante()
        pintar(Motor.estado)
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        vivo = null
        unregisterReceiver(sinAuriculares)
        audio.abandonAudioFocusRequest(pedirAudio)
        if (despierto.isHeld) despierto.release()
        sesion.release()
        descargas.shutdown()
        super.onDestroy()
    }

    // Al quitar la app de recientes, si no suena nada se cierra del todo
    override fun onTaskRemoved(rootIntent: Intent?) { if (!Motor.suena) terminar() }

    /* ---------- Lo que suena ---------- */
    private fun pintar(estado: JSONObject) {
        val titulo = estado.optString("titulo").ifEmpty { getString(R.string.app) }
        val suena = estado.optBoolean("suena")
        val duracion = estado.optInt("duracion")
        val tiempo = estado.optInt("tiempo")
        ponerImagen(estado.optString("portada"))

        val nueva = listOf(titulo, estado.optString("artista"), duracion, imagen?.hashCode()).toString()
        val cambia = nueva != ficha
        if (cambia) {
            ficha = nueva
            sesion.setMetadata(MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, titulo)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, estado.optString("artista"))
                .putLong(MediaMetadata.METADATA_KEY_DURATION, duracion * 1000L)
                .putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, imagen ?: Dibujo.ficha(this, R.drawable.i_nota))
                .build())
        }
        // Mientras suena, Android cuenta los segundos solo: basta con avisarle cuando se sale de lo previsto
        val previsto = ultimoTiempo + if (sonaba) ((SystemClock.elapsedRealtime() - ultimaHora) / 1000).toInt() else 0
        if (suena) pedidoHasta = 0
        val cargando = SystemClock.elapsedRealtime() < pedidoHasta
        val gusta = estado.optString("gusta")
        val aleatorio = estado.optBoolean(ALEATORIO)
        val repetir = estado.optString(REPETIR)
        val mandosAhora = "$cargando $gusta $aleatorio $repetir"
        if (cambia || suena != sonaba || mandosAhora != mandosPuestos || abs(previsto - tiempo) > 2) {
            mandosPuestos = mandosAhora
            ultimoTiempo = tiempo
            ultimaHora = SystemClock.elapsedRealtime()
            sesion.setPlaybackState(PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_PLAY_PAUSE or
                    PlaybackState.ACTION_SKIP_TO_NEXT or PlaybackState.ACTION_SKIP_TO_PREVIOUS or PlaybackState.ACTION_SEEK_TO or
                    PlaybackState.ACTION_PLAY_FROM_MEDIA_ID or PlaybackState.ACTION_PLAY_FROM_SEARCH)
                .setState(when { suena -> PlaybackState.STATE_PLAYING; cargando -> PlaybackState.STATE_BUFFERING; else -> PlaybackState.STATE_PAUSED }, tiempo * 1000L, 1f)
                // Los encendidos llevan un punto debajo: el coche pinta todos los iconos del mismo color
                .addCustomAction(ALEATORIO, getString(R.string.aleatorio), if (aleatorio) R.drawable.i_aleatorio_si else R.drawable.i_aleatorio)
                .addCustomAction(REPETIR, getString(R.string.repetir), when (repetir) { "todas" -> R.drawable.i_repetir_si; "una" -> R.drawable.i_repetir_una_si; else -> R.drawable.i_repetir })
                // El corazón. En las de YouTube no sale, porque no se sabe si ya te gustan
                .apply { if (gusta.isNotEmpty()) addCustomAction(GUSTA, getString(R.string.me_gusta), if (gusta == "si") R.drawable.i_likes else R.drawable.i_likes_borde) }
                .build())
        }
        if (suena != sonaba) alSonar(suena)
        if (delante && (cambia || suena != sonaba)) getSystemService(NotificationManager::class.java).notify(AVISO, aviso(suena))
        sonaba = suena
    }

    private fun alSonar(suena: Boolean) {
        reloj.removeCallbacks(cerrarSiSigueParada)
        reloj.removeCallbacks(soltarDespierto)
        if (suena) {
            if (!despierto.isHeld) despierto.acquire()
            pausadaPorOtro = false
            if (!tieneAudio) tieneAudio = audio.requestAudioFocus(pedirAudio) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
        } else {
            reloj.postDelayed(soltarDespierto, 60_000) // da tiempo a pasar a la siguiente canción
            reloj.postDelayed(cerrarSiSigueParada, PARADA_LARGA)
        }
    }

    private val soltarDespierto = Runnable { if (despierto.isHeld) despierto.release() }
    private val cerrarSiSigueParada = Runnable { if (!Motor.suena) terminar() }

    private fun terminar() {
        delante = false
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun ponerImagen(nueva: String) {
        if (nueva == direccion) return
        direccion = nueva
        imagen = null
        if (!Portadas.sirve(nueva)) return
        descargas.execute {
            val bajada = Portadas.cargar(this, nueva)
            reloj.post { if (direccion == nueva && vivo === this) { imagen = bajada; pintar(Motor.estado) } }
        }
    }

    /* ---------- La notificación ---------- */
    private fun ponerDelante() {
        startForeground(AVISO, aviso(Motor.suena), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        delante = true
    }

    private fun aviso(suena: Boolean): Notification {
        val estado = Motor.estado
        return Notification.Builder(this, CANAL)
            .setSmallIcon(R.drawable.i_nota)
            .setColor(Paleta.acento)
            .setContentTitle(estado.optString("titulo").ifEmpty { getString(R.string.app) })
            .setContentText(estado.optString("artista"))
            .setLargeIcon(imagen)
            .setContentIntent(abrirApp())
            .setVisibility(Notification.VISIBILITY_PUBLIC) // también en la pantalla de bloqueo
            .setOngoing(suena)
            .setShowWhen(false)
            .addAction(accion(R.drawable.i_anterior, R.string.anterior, "anterior"))
            .addAction(if (suena) accion(R.drawable.i_pausa, R.string.pausar, "pausar") else accion(R.drawable.i_play, R.string.reproducir, "reproducir"))
            .addAction(accion(R.drawable.i_siguiente, R.string.siguiente, "siguiente"))
            .setStyle(Notification.MediaStyle().setMediaSession(sesion.sessionToken).setShowActionsInCompactView(0, 1, 2))
            .build()
    }

    private fun accion(icono: Int, nombre: Int, orden: String) = Notification.Action.Builder(
        Icon.createWithResource(this, icono), getString(nombre),
        PendingIntent.getBroadcast(this, orden.hashCode(), Intent(this, Botones::class.java).setAction(orden), PendingIntent.FLAG_IMMUTABLE)
    ).build()

    private fun abrirApp() = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)

    /* ---------- Auriculares, coche y otras apps ---------- */
    private val mandos = object : MediaSession.Callback() {
        override fun onPlay() = pedir { Motor.reproducir() }
        override fun onPause() { pedidoHasta = 0; Motor.pausar() }
        override fun onStop() = Motor.pausar()
        override fun onSkipToNext() = Motor.orden("siguiente")
        override fun onSkipToPrevious() = Motor.orden("anterior")
        override fun onSeekTo(pos: Long) {
            val duracion = Motor.estado.optInt("duracion")
            if (duracion > 0) Motor.orden("saltar", parte = pos / 1000f / duracion)
        }
        override fun onPlayFromMediaId(mediaId: String, extras: Bundle?) = pedir {
            val delMovil = Local.pistas.indexOfFirst { it.archivo == mediaId }
            when {
                mediaId.startsWith(CANCION) -> Motor.poner(mediaId.removePrefix(CANCION))
                delMovil >= 0 -> Local.poner(Local.pistas, delMovil)
                else -> Motor.reproducir()
            }
        }
        // «Ok Google, pon… en SC Debloated»
        override fun onPlayFromSearch(query: String?, extras: Bundle?) = pedir {
            if (query.isNullOrBlank()) Motor.reproducir() else Motor.poner("/search/sounds?q=${Uri.encode(query)}")
        }
        override fun onCustomAction(action: String, extras: Bundle?) { if (action == GUSTA) Motor.alternarGusta() else Motor.orden(action) }
    }

    private fun pedir(que: () -> Unit) {
        pedidoHasta = SystemClock.elapsedRealtime() + ESPERA_MAXIMA
        que()
        pintar(Motor.estado)
        reloj.postDelayed({ if (vivo === this) pintar(Motor.estado) }, ESPERA_MAXIMA + 100)
    }

    private val pedirAudio = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
        .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
        .setOnAudioFocusChangeListener { cambio ->
            when (cambio) {
                AudioManager.AUDIOFOCUS_LOSS -> { tieneAudio = false; Motor.pausar() } // suena otra app
                AudioManager.AUDIOFOCUS_LOSS_TRANSIENT -> if (Motor.suena) { pausadaPorOtro = true; Motor.pausar() } // una llamada
                AudioManager.AUDIOFOCUS_GAIN -> if (pausadaPorOtro) { pausadaPorOtro = false; Motor.seguir() }
            }
        }.build()

    private val sinAuriculares = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) = Motor.pausar()
    }

    /* ---------- Android Auto ---------- */
    // Arriba, los apartados; dentro, lo que se puede poner. El coche no enseña lo que se pone si va suelto arriba.
    // Tras reiniciar el móvil, Android pregunta por lo último que sonaba para ofrecerlo: se le da solo eso.
    override fun onGetRoot(clientPackageName: String, clientUid: Int, rootHints: Bundle?) =
        BrowserRoot(if (rootHints?.getBoolean(BrowserRoot.EXTRA_RECENT) == true) RECIENTE else RAIZ,
            Bundle().apply { putBoolean("android.media.browse.CONTENT_STYLE_SUPPORTED", true); putInt(ESTILO, EN_CUADRICULA); putInt(ESTILO_CARPETAS, EN_CUADRICULA) })

    override fun onLoadChildren(parentId: String, result: Result<MutableList<MediaItem>>) {
        when (parentId) {
            RAIZ -> result.sendResult(mutableListOf(carpeta(PORTADA, getString(R.string.inicio), icono(R.drawable.i_inicio), estilo = EN_CUADRICULA)).apply {
                if (Local.encendida) add(carpeta(LOCAL, getString(R.string.local), icono(R.drawable.i_local)))
            })
            PORTADA -> result.sendResult(mutableListOf(
                continuar(),
                carpeta(Listas.LIKES, getString(R.string.likes), Fichas.direccion(this, "likes")),
                carpeta(Listas.PLAYLISTS, getString(R.string.playlists), Fichas.direccion(this, "playlists"))
            ))
            RECIENTE -> result.sendResult(mutableListOf(continuar()))
            LOCAL -> result.sendResult(Local.pistas.map { cancion(it.archivo, it.titulo, it.artista, null) }.toMutableList())
            else -> { // una lista de tu cuenta: llega cuando SoundCloud contesta
                result.detach()
                val cual = parentId.replace(FRESCA, "")
                Listas.pedir(cual, fresca = cual != parentId) { fichas -> result.sendResult(filas(cual, fichas)) }
            }
        }
    }

    /** Arriba, ponerla entera y actualizar; debajo, las playlists o las canciones. La flecha de volver la pone el coche. */
    private fun filas(cual: String, fichas: List<Listas.Ficha>?) = mutableListOf(
        // Es una carpeta con la misma lista recién pedida: el coche no deja poner otra clase de botón aquí
        carpeta("fresca${++vecesFresca}:$cual", getString(R.string.refrescar), Fichas.direccion(this, "refrescar"),
            when { fichas == null -> getString(R.string.sin_cargar); fichas.isEmpty() -> getString(R.string.vacia); else -> "" })
    ).apply {
        val primera = fichas?.firstOrNull()
        if (primera != null && cual != Listas.PLAYLISTS) add(0, cancion("$CANCION$cual ${primera.ruta} ", getString(R.string.reproducir), "", Fichas.direccion(this@Servicio, "seguir")))
        for (ficha in fichas.orEmpty()) {
            val foto = Fichas.foto(this@Servicio, ficha.foto)
            add(if (cual == Listas.PLAYLISTS) carpeta(ficha.ruta, ficha.titulo, foto, ficha.detalle) else cancion("$CANCION$cual ${ficha.ruta}", ficha.titulo, ficha.detalle, foto))
        }
    }
    private var vecesFresca = 0

    private fun icono(cual: Int) = Uri.parse("android.resource://$packageName/$cual")

    private fun carpeta(id: String, nombre: String, dibujo: Uri?, detalle: String = "", estilo: Int = EN_LISTA) = MediaItem(
        MediaDescription.Builder().setMediaId(id).setTitle(nombre).setSubtitle(detalle).setIconUri(dibujo)
            .setExtras(Bundle().apply { putInt(ESTILO, estilo); putInt(ESTILO_CARPETAS, estilo) }).build(), MediaItem.FLAG_BROWSABLE)

    private fun cancion(id: String, titulo: String, artista: String, foto: Uri?) = MediaItem(
        MediaDescription.Builder().setMediaId(id).setTitle(titulo).setSubtitle(artista).setIconUri(foto).build(), MediaItem.FLAG_PLAYABLE)

    private fun continuar() = cancion(SEGUIR, getString(R.string.continuar), "", Fichas.direccion(this, "seguir"))

    companion object {
        private var vivo: Servicio? = null

        /** Has cambiado los colores o la música del móvil: el coche y la notificación se ponen al día. */
        fun repintar() = vivo?.run {
            for (parte in listOf(RAIZ, PORTADA, LOCAL)) notifyChildrenChanged(parte)
            ficha = ""
            pintar(Motor.estado)
        }

        /** Lo llama el motor cada vez que cambia algo. El servicio arranca con la primera canción que suena. */
        fun alCambiar(contexto: Context, estado: JSONObject) {
            val servicio = vivo
            if (estado.optBoolean("suena") && servicio?.delante != true) runCatching {
                contexto.startForegroundService(Intent(contexto, Servicio::class.java))
            }.onFailure { Log.w("SCD", "Android no deja poner la notificación ahora: $it") }
            servicio?.pintar(estado)
        }
    }
}

/** Los botones de la notificación. */
class Botones : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (val orden = intent.action) {
            "reproducir" -> Motor.reproducir()
            "pausar" -> Motor.pausar()
            "siguiente", "anterior" -> Motor.orden(orden)
        }
    }
}
