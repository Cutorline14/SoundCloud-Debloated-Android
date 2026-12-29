package io.github.cutorline14.scdebloated

import android.content.Context
import android.graphics.Color
import android.os.Build
import org.json.JSONObject

/** Los colores de la app y de la web. Todos salen de uno, el de acento, menos en la paleta normal. */
object Paleta {
    class Opcion(val id: String, val nombre: Int, val acento: Int)

    private const val NORMAL = "normal"
    const val PROPIA = "propia"
    private const val MOVIL = "movil"

    private lateinit var guardado: android.content.SharedPreferences
    var elegida = NORMAL
        private set
    var acento = 0xFFFF7A3D.toInt()
        private set
    var fondo = 0xFF121212.toInt()
        private set
    var tarjeta = 0xFF2B1C16.toInt()
        private set
    var texto = 0xFFF5EFEC.toInt()
        private set
    var suave = 0xFFB5A59D.toInt()
        private set
    /** Lo que se escribe encima del color de acento. */
    var sobreAcento = 0xFF121212.toInt()
        private set
    const val VELO = 0x1FFFFFFF

    /** Tras cambiar de color la pantalla se rehace, y los ajustes tienen que seguir abiertos. */
    var reabrirAjustes = false

    fun cargar(contexto: Context) {
        guardado = contexto.applicationContext.getSharedPreferences("aspecto", Context.MODE_PRIVATE)
        aplicar(contexto, guardado.getString("paleta", NORMAL)!!)
    }

    fun opciones(contexto: Context) = buildList {
        add(Opcion(NORMAL, R.string.color_normal, 0xFFFF7A3D.toInt()))
        add(Opcion("mono", R.string.color_mono, 0xFFF2F2F2.toInt()))
        add(Opcion("rojo", R.string.color_rojo, 0xFFFF5252.toInt()))
        add(Opcion("purpura", R.string.color_purpura, 0xFFB388FF.toInt()))
        add(Opcion("rosa", R.string.color_rosa, 0xFFF48FB1.toInt()))
        add(Opcion("azul", R.string.color_azul, 0xFF6EA8FF.toInt()))
        add(Opcion("turquesa", R.string.color_turquesa, 0xFF4DD0C8.toInt()))
        add(Opcion("verde", R.string.color_verde, 0xFF6FD67F.toInt()))
        add(Opcion("amarillo", R.string.color_amarillo, 0xFFF2C14E.toInt()))
        // Los colores del fondo de pantalla, en Android 12 o posterior
        if (Build.VERSION.SDK_INT >= 31) add(Opcion(MOVIL, R.string.color_movil, contexto.getColor(android.R.color.system_accent1_200)))
        add(Opcion(PROPIA, R.string.color_propio, propio()))
    }

    /** El color de lo que ya ha sonado en la onda: naranja, o el del tema. En el monocromático, negro, porque lo que falta es blanco. */
    var ondaNaranja: Boolean
        get() = guardado.getBoolean("onda-naranja", true)
        set(si) = guardado.edit().putBoolean("onda-naranja", si).apply()
    /** El corazón dado y los minutos de los comentarios. En el monocromático el acento es casi blanco y no se distinguiría. */
    val gusta get() = if (elegida == "mono") 0xFFFF5500.toInt() else acento
    val onda get() = if (ondaNaranja) 0xFFFF5500.toInt() else if (elegida == "mono") 0xFF111111.toInt() else acento

    /** Al apagar la pantalla con una de YouTube: seguir con las de SoundCloud, o esperar en pausa. */
    var seguirSinYoutube: Boolean
        get() = guardado.getBoolean("seguir-sin-youtube", false)
        set(si) = guardado.edit().putBoolean("seguir-sin-youtube", si).apply()

    fun propio() = guardado.getInt("propio", 0xFFFF6FD8.toInt())

    fun elegir(contexto: Context, id: String, color: Int = propio()) {
        guardado.edit().putString("paleta", id).putInt("propio", color).apply()
        aplicar(contexto, id)
    }

    private fun aplicar(contexto: Context, id: String) {
        val opcion = opciones(contexto).firstOrNull { it.id == id } ?: opciones(contexto).first()
        elegida = opcion.id
        acento = opcion.acento
        if (elegida == NORMAL) {
            fondo = 0xFF121212.toInt(); tarjeta = 0xFF2B1C16.toInt(); texto = 0xFFF5EFEC.toInt(); suave = 0xFFB5A59D.toInt(); sobreAcento = fondo
            return
        }
        val hsv = FloatArray(3).also { Color.colorToHSV(acento, it) }
        val fuerza = if (hsv[1] < .06f) 0f else 1f // el monocromático se queda en grises
        val tono = { saturacion: Float, brillo: Float -> Color.HSVToColor(floatArrayOf(hsv[0], saturacion * fuerza, brillo)) }
        fondo = tono(.38f, .08f)
        tarjeta = tono(.42f, .19f)
        suave = tono(.16f, .72f)
        texto = tono(.03f, .96f)
        sobreAcento = if (Color.luminance(acento) > .3f) tono(.5f, .1f) else Color.WHITE
    }

    /** Lo mismo para la web. Con la paleta normal, SoundCloud se queda con sus colores. */
    fun paraLaWeb(): String {
        if (elegida == NORMAL) return ""
        val rgb = { c: Int -> "${Color.red(c)},${Color.green(c)},${Color.blue(c)}" }
        return JSONObject().put("acento", rgb(acento)).put("fondo", rgb(fondo)).put("tarjeta", rgb(tarjeta)).put("sobre", rgb(sobreAcento)).toString()
    }
}
