package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.graphics.Outline
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.text.TextUtils
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import org.json.JSONArray
import org.json.JSONObject

/**
 * Buscar, como en la app de SoundCloud: los estilos en cuadros con portada, lo último que has buscado al tocar la caja y lo que
 * va proponiendo SoundCloud al escribir. Los resultados son de la web, que queda debajo.
 */
@SuppressLint("ViewConstructor")
class SeccionBuscar(private val pantalla: Activity, private val alBuscar: (String) -> Unit) : ScrollView(pantalla) {
    private class Estilo(val ruta: String, val titulo: String, val foto: String)

    private val memoria = pantalla.getSharedPreferences(MEMORIA, Context.MODE_PRIVATE)
    private val lista = LinearLayout(pantalla).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(12), dp(4), dp(12), dp(16)) }
    private var estilos = leerEstilos(memoria.getString("estilos", "[]")!!)
    private var sugeridas = listOf<String>()
    private var escrito = "" // lo que hay en la caja
    private var pintado: Any? = null
    private val pedir = Runnable { if (escrito.isNotEmpty()) Motor.orden("sugerir", escrito) }

    init {
        isClickable = true
        isFillViewport = true
        isVerticalScrollBarEnabled = false
        visibility = GONE
        setBackgroundColor(Paleta.fondo)
        addView(lista, LayoutParams(MATCH_PARENT, WRAP_CONTENT))
        Motor.alLlegarBusqueda = { que, datos ->
            if (que == "estilos") {
                memoria.edit().putString("estilos", datos).apply()
                estilos = leerEstilos(datos)
            } else JSONObject(datos).let { if (it.getString("que") == escrito) sugeridas = textos(it.getJSONArray("lista")) }
            if (visibility == VISIBLE) pintar()
        }
    }

    /** [texto] es lo que hay en la caja; [escribiendo], si está el teclado; [conResultados], si debajo está la web con lo buscado. */
    fun ensenar(texto: String, escribiendo: Boolean, conResultados: Boolean) {
        val nuevo = texto.trim()
        if (nuevo != escrito) {
            escrito = nuevo
            sugeridas = sugeridas.filter { it.startsWith(nuevo, ignoreCase = true) } // hasta que lleguen las nuevas
            removeCallbacks(pedir)
            if (escribiendo) postDelayed(pedir, 180)
        }
        modo = if (!escribiendo) Modo.ESTILOS else if (escrito.isNotEmpty()) Modo.SUGERIDAS else if (recientes().isNotEmpty()) Modo.RECIENTES else Modo.ESTILOS
        val antes = visibility
        visibility = if (escribiendo || !conResultados) VISIBLE else GONE
        if (visibility != VISIBLE) return
        if (!pedidos && Motor.estado.optBoolean("listo")) { pedidos = true; Motor.orden("estilos", "") }
        if (antes != VISIBLE) scrollTo(0, 0)
        pintar()
    }
    private enum class Modo { ESTILOS, RECIENTES, SUGERIDAS }
    private var modo = Modo.ESTILOS

    /** Lo apunta arriba del todo en las recientes. */
    fun apuntar(que: String) = guardar(listOf(que) + recientes().filter { !it.equals(que, ignoreCase = true) })

    private fun recientes() = textos(JSONArray(memoria.getString("recientes", "[]")))
    private fun guardar(cuales: List<String>) = memoria.edit().putString("recientes", JSONArray(cuales.take(15)).toString()).apply()

    /* ---------- Dibujo ---------- */
    private fun pintar() {
        val que: Any = when (modo) { Modo.ESTILOS -> estilos; Modo.RECIENTES -> modo to recientes(); Modo.SUGERIDAS -> Triple(modo, escrito, sugeridas) }
        if (que == pintado) return
        pintado = que
        lista.removeAllViews()
        when (modo) {
            Modo.ESTILOS -> pintarEstilos()
            Modo.RECIENTES -> {
                cabecera(R.string.busquedas_recientes, R.string.borrar_todo) { guardar(emptyList()); modo = Modo.ESTILOS; pintar() }
                for (r in recientes()) fila(r, R.drawable.i_reciente, R.drawable.i_cerrar, R.string.borrar) { guardar(recientes() - r); if (recientes().isEmpty()) modo = Modo.ESTILOS; pintar() }
            }
            Modo.SUGERIDAS -> for (s in (listOf(escrito) + sugeridas).distinctBy { it.lowercase() }) fila(s, R.drawable.i_buscar)
        }
    }

    private fun cabecera(titulo: Int, boton: Int = 0, alPulsar: () -> Unit = {}) = lista.addView(LinearLayout(pantalla).apply {
        gravity = Gravity.CENTER_VERTICAL
        addView(texto(20f, Paleta.texto).apply { setText(titulo); typeface = Typeface.DEFAULT_BOLD; setPadding(dp(4), dp(10), 0, dp(10)) }, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
        if (boton != 0) addView(texto(14f, Paleta.suave).apply {
            setText(boton)
            setPadding(dp(12), dp(10), dp(8), dp(10))
            background = Dibujo.pulsable(0, dp(16))
            setOnClickListener { alPulsar() }
        })
    })

    private fun fila(que: String, icono: Int, iconoDetras: Int = 0, nombreDetras: Int = 0, detras: () -> Unit = {}) = lista.addView(LinearLayout(pantalla).apply {
        gravity = Gravity.CENTER_VERTICAL
        background = Dibujo.pulsable(0, dp(12))
        setOnClickListener { alBuscar(que) }
        addView(dibujo(icono), LinearLayout.LayoutParams(dp(40), dp(52)))
        addView(texto(16f, Paleta.texto).apply { text = que; setPadding(dp(8), 0, dp(8), 0) }, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
        if (iconoDetras != 0) addView(dibujo(iconoDetras).apply {
            contentDescription = pantalla.getString(nombreDetras)
            background = Dibujo.pulsable(0, dp(22))
            setOnClickListener { detras() }
        }, LinearLayout.LayoutParams(dp(44), dp(44)))
    })

    private fun pintarEstilos() {
        if (estilos.isEmpty()) return
        cabecera(R.string.estilos)
        for (dos in estilos.chunked(2)) lista.addView(LinearLayout(pantalla).apply {
            for (i in 0..1) addView(dos.getOrNull(i)?.let(::cuadro) ?: View(pantalla), LinearLayout.LayoutParams(0, dp(104), 1f).apply { setMargins(dp(4), dp(4), dp(4), dp(4)) })
        })
    }

    private fun cuadro(estilo: Estilo) = FrameLayout(pantalla).apply {
        clipToOutline = true
        outlineProvider = object : ViewOutlineProvider() { override fun getOutline(view: View, outline: Outline) = outline.setRoundRect(0, 0, view.width, view.height, dp(12).toFloat()) }
        setBackgroundColor(Paleta.tarjeta)
        contentDescription = estilo.titulo
        addView(ImageView(pantalla).apply { scaleType = ImageView.ScaleType.CENTER_CROP; Portadas.ponerEn(this, estilo.foto) }, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        // Se oscurece por abajo, para que el nombre se lea sobre cualquier portada
        addView(View(pantalla).apply { background = GradientDrawable(GradientDrawable.Orientation.BOTTOM_TOP, intArrayOf(0xE6000000.toInt(), 0x33000000)) }, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        addView(texto(16f, -1).apply { text = estilo.titulo; typeface = Typeface.DEFAULT_BOLD; maxLines = 2; setPadding(dp(12), 0, dp(12), dp(10)) }, FrameLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.BOTTOM))
        foreground = Dibujo.pulsable(0, dp(12))
        setOnClickListener { Motor.ir(estilo.ruta) }
    }

    private fun dibujo(icono: Int) = ImageView(pantalla).apply { setImageResource(icono); setColorFilter(Paleta.suave); scaleType = ImageView.ScaleType.CENTER }

    private fun texto(tamano: Float, color: Int) = TextView(pantalla).apply {
        textSize = tamano
        setTextColor(color)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private fun leerEstilos(datos: String) = JSONArray(datos).let { l -> List(l.length()) { i -> l.getJSONObject(i).run { Estilo(getString("ruta"), getString("titulo"), getString("foto")) } } }
    private fun textos(datos: JSONArray) = List(datos.length()) { datos.getString(it) }
    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()

    companion object {
        private const val MEMORIA = "buscar"
        private var pedidos = false // los estilos se piden una vez cada vez que se abre la app

        /** Al cerrar la sesión: lo que buscabas es tuyo. */
        fun olvidar(contexto: Context) = contexto.getSharedPreferences(MEMORIA, Context.MODE_PRIVATE).edit().remove("recientes").apply()
    }
}
