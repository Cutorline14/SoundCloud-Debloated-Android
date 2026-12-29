package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Bitmap
import android.graphics.Outline
import android.graphics.Typeface
import android.icu.text.RelativeDateTimeFormatter
import android.icu.text.RelativeDateTimeFormatter.Direction
import android.icu.text.RelativeDateTimeFormatter.RelativeUnit
import android.icu.util.ULocale
import android.util.LruCache
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.widget.BaseAdapter
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.TextView
import org.json.JSONObject
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/** Un comentario. [segundo] es -1 si no va con ningún momento de la canción. */
class Comentario(val nombre: String, val foto: String, val texto: String, val segundo: Int, val fecha: Long)

/** Los de una canción. [lista] es nula si no se han podido traer. */
class DeCancion(val cancion: String, val total: Int, val lista: List<Comentario>?) {
    companion object {
        /** Lo que manda la web. */
        fun leer(datos: JSONObject): DeCancion {
            val lista = datos.optJSONArray("lista")
            return DeCancion(datos.optString("cancion"), datos.optInt("total"), lista?.let {
                List(it.length()) { i -> it.getJSONObject(i).run { Comentario(optString("nombre"), optString("foto"), optString("texto"), optInt("segundo", -1), optLong("fecha")) } }
            })
        }
    }
}

/** Los comentarios de lo que suena: una hoja que sube dentro del reproductor. Tocar el minuto de uno lleva a ese momento. */
@SuppressLint("ViewConstructor")
class Comentarios(private val pantalla: Activity, private val alEscribir: () -> Unit) : FrameLayout(pantalla) {
    private var datos: DeCancion? = null
    private var duracion = 0
    val abierta get() = visibility == VISIBLE

    private val titulo = letras(17f, Paleta.texto).apply { typeface = Typeface.DEFAULT_BOLD }
    private val aviso = letras(15f, Paleta.suave).apply { gravity = Gravity.CENTER; setPadding(dp(24), 0, dp(24), dp(40)) }
    private val filas = Filas()
    private val papel = object : LinearLayout(pantalla) {
        // Tres cuartas partes de la pantalla, para que se siga viendo la portada
        override fun onMeasure(ancho: Int, alto: Int) = super.onMeasure(ancho, MeasureSpec.makeMeasureSpec(MeasureSpec.getSize(alto) * 3 / 4, MeasureSpec.EXACTLY))
    }

    init {
        visibility = GONE
        setBackgroundColor(0x80000000.toInt())
        setOnClickListener { cerrar() }
        val cabecera = LinearLayout(pantalla).apply {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(20), dp(10), dp(8), dp(6))
            addView(titulo, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
            addView(ImageButton(pantalla).apply {
                setImageResource(R.drawable.i_bajar)
                setColorFilter(Paleta.texto)
                contentDescription = pantalla.getString(R.string.cerrar)
                background = Dibujo.pulsable(0, dp(22))
                setOnClickListener { cerrar() }
            }, LinearLayout.LayoutParams(dp(44), dp(44)))
        }
        // La cabecera también se arrastra hacia abajo para cerrar
        Deslizar(cabecera, object : Paso { override fun mover(dx: Float) {}; override fun volver() {}; override fun cambiar(sentido: Int) {} }, marcar = false, alBajar = { cuanto, soltado ->
            if (!soltado) papel.translationY = cuanto
            else if (cuanto > dp(90)) cerrar()
            else papel.animate().translationY(0f).setDuration(150).start()
        })
        papel.apply {
            orientation = LinearLayout.VERTICAL
            isClickable = true
            background = Dibujo.redondo(Paleta.fondo, dp(26))
            addView(cabecera)
            addView(FrameLayout(pantalla).apply {
                addView(ListView(pantalla).apply { adapter = filas; divider = null; selector = Dibujo.redondo(0, 0); isVerticalScrollBarEnabled = false }, LayoutParams(MATCH_PARENT, MATCH_PARENT))
                addView(aviso, LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.CENTER))
            }, LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
            addView(letras(15f, Paleta.texto).apply {
                setText(R.string.escribir_comentario)
                gravity = Gravity.CENTER
                background = Dibujo.pulsable(Paleta.tarjeta, dp(22))
                setOnClickListener { alEscribir() }
            }, LinearLayout.LayoutParams(MATCH_PARENT, dp(46)).apply { setMargins(dp(16), dp(8), dp(16), dp(12)) })
        }
        addView(papel, LayoutParams(MATCH_PARENT, MATCH_PARENT, Gravity.BOTTOM))
    }

    fun bordes(izquierda: Int, derecha: Int, abajo: Int) { setPadding(izquierda, 0, derecha, 0); papel.setPadding(0, 0, 0, abajo) }

    fun abrir() {
        visibility = VISIBLE
        alpha = 0f
        animate().alpha(1f).setDuration(150).start()
        papel.translationY = dp(400).toFloat()
        papel.animate().translationY(0f).setDuration(220).start()
        Motor.orden("comentarios") // por si hay alguno nuevo
    }

    fun cerrar() {
        papel.animate().translationY(papel.height.toFloat()).setDuration(180).start()
        animate().alpha(0f).setDuration(180).withEndAction { visibility = GONE }.start()
    }

    /** [nuevos] es nulo mientras se traen los de una canción recién puesta. */
    fun poner(nuevos: DeCancion?, duracion: Int) {
        this.duracion = duracion
        if (nuevos === datos && titulo.text.isNotEmpty()) return
        datos = nuevos
        titulo.text = pantalla.getString(R.string.comentarios) + if (nuevos != null && nuevos.total > 0) "  ·  ${nuevos.total}" else ""
        aviso.setText(if (nuevos == null) R.string.trayendo_comentarios else if (nuevos.lista == null) R.string.no_se_pudo else R.string.sin_comentarios)
        aviso.visibility = if (nuevos?.lista.isNullOrEmpty()) VISIBLE else GONE
        filas.notifyDataSetChanged()
    }

    /* ---------- La lista ---------- */
    private inner class Filas : BaseAdapter() {
        override fun getCount() = datos?.lista?.size ?: 0
        override fun getItem(cual: Int) = datos!!.lista!![cual]
        override fun getItemId(cual: Int) = cual.toLong()
        override fun isEnabled(cual: Int) = false
        override fun getView(cual: Int, vieja: View?, donde: ViewGroup) = (vieja as? Fila ?: Fila()).apply { poner(getItem(cual)) }
    }

    private inner class Fila : LinearLayout(pantalla) {
        private val foto = ImageView(pantalla).apply {
            scaleType = ImageView.ScaleType.CENTER_CROP
            setBackgroundColor(Paleta.tarjeta)
            clipToOutline = true
            outlineProvider = object : ViewOutlineProvider() { override fun getOutline(view: View, outline: Outline) = outline.setOval(0, 0, view.width, view.height) }
        }
        private val nombre = letras(13f, Paleta.suave).apply { maxLines = 1; ellipsize = android.text.TextUtils.TruncateAt.END }
        private val minuto = letras(13f, Paleta.gusta).apply { typeface = Typeface.DEFAULT_BOLD; setPadding(dp(8), dp(4), dp(8), dp(4)); background = Dibujo.pulsable(0, dp(10)) }
        private val texto = letras(15f, Paleta.texto)
        private val fecha = letras(12f, Paleta.suave)

        init {
            setPadding(dp(20), dp(9), dp(16), dp(9))
            addView(foto, LayoutParams(dp(36), dp(36)).apply { topMargin = dp(3) })
            addView(LinearLayout(pantalla).apply {
                orientation = VERTICAL
                addView(LinearLayout(pantalla).apply {
                    gravity = Gravity.CENTER_VERTICAL
                    addView(nombre, LayoutParams(0, WRAP_CONTENT, 1f))
                    addView(minuto)
                })
                addView(texto)
                addView(fecha, LayoutParams(WRAP_CONTENT, WRAP_CONTENT).apply { topMargin = dp(2) })
            }, LayoutParams(0, WRAP_CONTENT, 1f).apply { marginStart = dp(12) })
        }

        fun poner(c: Comentario) {
            nombre.text = c.nombre
            texto.text = c.texto
            fecha.text = hace(c.fecha)
            minuto.visibility = if (c.segundo < 0) GONE else VISIBLE
            minuto.text = "%d:%02d".format(c.segundo / 60, c.segundo % 60)
            minuto.setOnClickListener { if (duracion > 0) Motor.orden("saltar", parte = (c.segundo / duracion.toFloat()).coerceIn(0f, 1f)) }
            foto.tag = c.foto
            foto.setImageBitmap(fotos[c.foto])
            if (fotos[c.foto] == null && Portadas.sirve(c.foto) && pedidas.add(c.foto)) descargas.execute {
                val nueva = Portadas.cargar(pantalla, c.foto)
                // Al llegar se repasan todas las filas: la misma persona puede salir en varias
                pantalla.runOnUiThread { pedidas.remove(c.foto); if (nueva != null) { fotos.put(c.foto, nueva); if (isAttachedToWindow && foto.tag == c.foto) foto.setImageBitmap(nueva) else filas.notifyDataSetChanged() } }
            }
        }
    }

    /** "hace 3 días", en el idioma de la app. */
    private fun hace(cuando: Long): String {
        if (cuando <= 0) return ""
        val minutos = ((System.currentTimeMillis() - cuando) / 60_000).coerceAtLeast(1)
        val (cuantos, unidad) = when {
            minutos < 60 -> minutos to RelativeUnit.MINUTES
            minutos < 1440 -> minutos / 60 to RelativeUnit.HOURS
            minutos < 43_200 -> minutos / 1440 to RelativeUnit.DAYS
            minutos < 525_600 -> minutos / 43_200 to RelativeUnit.MONTHS
            else -> minutos / 525_600 to RelativeUnit.YEARS
        }
        return RelativeDateTimeFormatter.getInstance(ULocale.forLocale(resources.configuration.locales[0])).format(cuantos.toDouble(), Direction.LAST, unidad)
    }

    private fun letras(tamano: Float, color: Int) = TextView(pantalla).apply { textSize = tamano; setTextColor(color) }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()

    private companion object {
        val fotos = LruCache<String, Bitmap>(120)
        val pedidas = mutableSetOf<String>()
        val descargas: ExecutorService = Executors.newFixedThreadPool(3)
    }
}
