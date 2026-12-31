package io.github.cutorline14.scdebloated

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.LruCache
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.nl.languageid.LanguageIdentification
import com.google.mlkit.nl.languageid.LanguageIdentificationOptions
import com.google.mlkit.nl.translate.TranslateLanguage
import com.google.mlkit.nl.translate.Translation
import com.google.mlkit.nl.translate.TranslatorOptions
import org.json.JSONObject
import java.text.Collator
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

private const val IDIOMAS_DE_UNA_VEZ = 3 // cada idioma nuevo son unos 30 MB: no se baja uno por un comentario suelto

private const val TANDA = 50 // comentarios que se le mandan a la IA de una vez

private val REINTENTOS = longArrayOf(4_000, 12_000, 35_000) // si no se ha podido, se vuelve a probar solo

private const val DUDA = "?"

// Los de una o dos palabras no se reconocen, y casi todos los que no están en el idioma de la canción son de estos
private val EN_INGLES = setOf("great", "nice", "love", "fire", "amazing", "awesome", "good", "best", "sick", "banger", "beautiful", "perfect", "thanks", "insane", "crazy", "song", "track", "music", "this", "the", "yeah", "classic", "underrated", "legend")
private val CON_OTRAS_LETRAS = setOf("ru", "uk", "be", "bg", "mk", "ar", "fa", "ur", "he", "el", "hi", "mr", "bn", "gu", "ta", "te", "kn", "th", "ka", "ja", "ko", "zh")

/**
 * Traduce los comentarios. Con tu clave de [Gemini] puesta, con inteligencia artificial; sin ella, o si falla, dentro del
 * móvil con el traductor sin conexión de Google, que se pierde con la jerga pero no manda nada fuera.
 */
object Traductor {
    const val HOJA = "hoja" // los del reproductor, que se están mirando: van delante de los de la página
    private val hechas = LruCache<String, String>(3000)
    private val hechasConIA = LruCache<String, String>(3000)
    private val repasados = ConcurrentHashMap.newKeySet<String>() // los que la IA ha mirado dos veces: no se le insiste más
    private val fondo = Executors.newSingleThreadExecutor()
    private val pantalla = Handler(Looper.getMainLooper())
    @Volatile private var hojaEsperando = 0 // la petición del reproductor que aún no ha empezado
    private val vueltas = ConcurrentHashMap<String, Int>() // quién lo pide → cuál es su última petición

    private fun guardado(contexto: Context) = contexto.getSharedPreferences("aspecto", Context.MODE_PRIVATE)
    fun encendido(contexto: Context) = guardado(contexto).getBoolean("traducir", false)
    fun encender(contexto: Context, si: Boolean) { guardado(contexto).edit().putBoolean("traducir", si).commit(); if (!si) parar(HOJA); repasarPagina(contexto) } // se guarda ya, aunque cierres la app en ese momento

    /* A qué idioma: el que elijas en Opciones o, si no, el de la app */
    fun elegido(contexto: Context): String = guardado(contexto).getString("traducir_a", "")!!
    fun idioma(contexto: Context) = elegido(contexto).ifEmpty { Idioma.actual(contexto) }
    fun elegir(contexto: Context, cual: String) { guardado(contexto).edit().putString("traducir_a", cual).apply(); repasarPagina(contexto) }
    fun nombre(contexto: Context, idioma: String): String = Locale.forLanguageTag(Idioma.actual(contexto)).let { deAqui -> Locale.forLanguageTag(idioma).getDisplayLanguage(deAqui).replaceFirstChar { it.uppercase(deAqui) } }
    fun idiomas(contexto: Context): List<Pair<String, String>> = TranslateLanguage.getAllLanguages().map { it to nombre(contexto, it) }.sortedWith(compareBy(Collator.getInstance(Locale.forLanguageTag(Idioma.actual(contexto)))) { it.second })

    /* ---------- La página de la canción que tienes abierta ---------- */
    private var pagina = JSONObject() // su dirección y los textos de sus comentarios

    fun alAbrirPagina(contexto: Context, datos: JSONObject) { pagina = datos; repasarPagina(contexto) }

    /** Le cuenta a la web lo traducido, según va llegando. Con el traductor apagado, nada: vuelven los originales. */
    private fun repasarPagina(contexto: Context) {
        val ruta = pagina.optString("ruta").ifEmpty { vueltas.merge("pagina", 1, Int::plus); return }
        val textos = pagina.optJSONArray("textos")?.let { lista -> List(lista.length()) { lista.getString(it) } }.orEmpty()
        val a = idioma(contexto)
        fun mandar(si: Boolean) {
            val hechos = JSONObject()
            if (si) for (texto in textos) hecha(texto, a)?.takeIf { it != texto }?.let { hechos.put(texto, it) }
            Motor.orden("traducidos", JSONObject().put("ruta", ruta).put("textos", hechos).toString())
        }
        if (encendido(contexto)) traducir(contexto, textos, a, "pagina") { mandar(true) }
        else { vueltas.merge("pagina", 1, Int::plus); mandar(false) }
    }

    fun conIA(texto: String, a: String) = hechasConIA[a + texto] != null
    fun hecha(texto: String, a: String): String? = hechasConIA[a + texto] ?: hechas[a + texto]

    /** Lo que estuviera traduciendo [quien] se corta, y ya no dice nada más. */
    private fun parar(quien: String) { vueltas.merge(quien, 1, Int::plus) }

    /** [alAvanzar] recibe lo que está pasando, o cero cuando ha terminado. Si el mismo [quien] pide otra cosa, se corta lo anterior. */
    fun traducir(contexto: Context, textos: List<String>, a: String, quien: String, alAvanzar: (Int) -> Unit) = traducir(contexto, textos, a, quien, 0, alAvanzar)

    private fun traducir(contexto: Context, textos: List<String>, a: String, quien: String, intento: Int, alAvanzar: (Int) -> Unit) {
        val esta = vueltas.merge(quien, 1, Int::plus)!!
        fun vale() = esta == vueltas[quien]
        fun otraVez(cuando: Long, cual: Int) = pantalla.postDelayed({ if (vale()) traducir(contexto, textos, a, quien, cual, alAvanzar) }, cuando)
        if (quien == HOJA) hojaEsperando = esta
        // Los de la página dejan pasar a los del reproductor y siguen después, sin repetir los que ya están
        fun cede() = quien != HOJA && hojaEsperando != 0 && hojaEsperando == vueltas[HOJA]
        fun contar(que: Int) = pantalla.post { if (vale()) alAvanzar(que) }
        val clave = Gemini.clave(contexto)
        fondo.execute {
            if (quien == HOJA) { if (hojaEsperando == esta) hojaEsperando = 0 }
            else if (vale() && cede()) { otraVez(500, intento); return@execute }
            if (!vale()) return@execute
            var aviso = 0
            if (clave.isNotEmpty()) try {
                contar(R.string.traduciendo_ia)
                for (tanda in textos.distinct().filter { !conIA(it, a) && it.count(Char::isLetter) > 1 }.chunked(TANDA)) {
                    if (!vale()) return@execute
                    if (cede()) { otraVez(500, intento); return@execute }
                    for ((texto, traducido) in Gemini.traducir(clave, tanda, a)) hechasConIA.put(a + texto, traducido)
                    contar(R.string.traduciendo_ia)
                }
                // A veces se deja alguno en su idioma, o ni lo devuelve: esos se le piden otra vez, solos
                val olvidados = textos.distinct().filter { a + it !in repasados && (hechasConIA[a + it] ?: it) == it && idiomaDe(it) !in listOf(null, a) }
                for (tanda in olvidados.chunked(TANDA / 4)) {
                    if (!vale()) return@execute
                    for ((texto, traducido) in Gemini.traducir(clave, tanda, a, insistir = true)) hechasConIA.put(a + texto, traducido)
                    repasados += tanda.map { a + it }
                    contar(R.string.traduciendo_ia)
                }
                contar(0)
                return@execute
            } catch (e: Exception) { // sin IA esta vez: se hace con el del móvil
                Motor.probar("Gemini: $e")
                aviso = (e as? Gemini.Fallo)?.aviso ?: R.string.ia_no_contesta
            }
            val fallo = runCatching {
                val vistos = textos.distinct().associateWith(::idiomaDe)
                // Los muy cortos no se reconocen solos: se toman por el idioma en el que habla la mayoría en esa canción
                val comun = vistos.values.filter { it != null && it != DUDA }.groupingBy { it }.eachCount().maxByOrNull { it.value }?.key?.takeIf { it !in CON_OTRAS_LETRAS }
                val porIdioma = vistos.keys.filter { hecha(it, a) == null }.groupBy { vistos[it].let { idioma -> if (idioma == DUDA) comun else idioma } }.filterKeys { it != null && it != a }
                for ((idioma, suyos) in porIdioma.entries.sortedByDescending { it.value.size }.take(IDIOMAS_DE_UNA_VEZ)) {
                    if (!vale()) return@execute
                    if (cede()) { otraVez(500, intento); return@execute }
                    contar(R.string.preparando_idioma)
                    Translation.getClient(TranslatorOptions.Builder().setSourceLanguage(idioma!!).setTargetLanguage(a).build()).use { traductor ->
                        Tasks.await(traductor.downloadModelIfNeeded(), 5, TimeUnit.MINUTES)
                        contar(R.string.traduciendo)
                        for ((i, texto) in suyos.withIndex()) {
                            if (!vale()) return@execute
                            val (a_quien, resto) = partir(texto)
                            hechas.put(a + texto, a_quien + Tasks.await(traductor.translate(resto), 30, TimeUnit.SECONDS))
                            if (i % 10 == 9) contar(R.string.traduciendo)
                        }
                    }
                }
            }.exceptionOrNull()
            if (fallo != null) Motor.probar("Traductor: $fallo")
            contar(if (fallo == null) aviso else R.string.no_traducido)
            // Con la clave mal no sirve insistir; con lo demás, casi siempre es cosa de unos segundos
            if ((fallo != null || aviso != 0) && aviso != R.string.ia_clave_mal && intento < REINTENTOS.size) otraVez(REINTENTOS[intento], intento + 1)
        }
    }

    /** Separa el "@alguien" del principio, que no se traduce. */
    private fun partir(texto: String): Pair<String, String> {
        val a_quien = Regex("^(@\\S+\\s+)+").find(texto)?.value.orEmpty()
        return a_quien to texto.substring(a_quien.length)
    }

    private val reconocedor by lazy { LanguageIdentification.getClient(LanguageIdentificationOptions.Builder().setConfidenceThreshold(.5f).build()) }

    /** [DUDA] si no se sabe; nulo si no hay nada que traducir, como en los que solo llevan caritas. */
    private fun idiomaDe(texto: String): String? {
        val resto = partir(texto).second
        if (resto.count(Char::isLetter) < 3) return null
        val visto = TranslateLanguage.fromLanguageTag(Tasks.await(reconocedor.identifyLanguage(resto), 10, TimeUnit.SECONDS))
        // Con dos palabras de jerga no lo reconoce, pero en letras rusas casi siempre es ruso
        if (visto == null && resto.lowercase().split(Regex("[^a-z']+")).any(EN_INGLES::contains)) return TranslateLanguage.ENGLISH
        return visto ?: if (resto.count { it in 'а'..'я' || it in 'А'..'Я' } >= 3) TranslateLanguage.RUSSIAN else DUDA
    }
}
