package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Bitmap
import android.graphics.Outline
import android.graphics.Typeface
import android.text.Editable
import android.text.InputType
import android.text.TextUtils
import android.text.TextWatcher
import android.util.LruCache
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.widget.BaseAdapter
import android.widget.EditText
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.TextView
import java.util.concurrent.Executors

/** La lista de canciones del móvil, con un filtro y el botón de mezclar. */
@SuppressLint("ViewConstructor")
class SeccionLocal(private val pantalla: Activity) : LinearLayout(pantalla) {
    private var filtradas = emptyList<Local.Pista>()
    private val aviso = texto(15f, Paleta.suave).apply { gravity = Gravity.CENTER; maxLines = 4; setPadding(dp(24), dp(32), dp(24), 0) }
    private val filtro = EditText(pantalla).apply {
        hint = pantalla.getString(R.string.filtrar)
        textSize = 15f
        setTextColor(Paleta.texto)
        setHintTextColor(Paleta.suave)
        inputType = InputType.TYPE_CLASS_TEXT
        background = Dibujo.redondo(Paleta.tarjeta, dp(22))
        setPadding(dp(18), 0, dp(18), 0)
        addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence, a: Int, b: Int, c: Int) {}
            override fun onTextChanged(s: CharSequence, a: Int, b: Int, c: Int) = actualizar()
            override fun afterTextChanged(s: Editable) {}
        })
    }
    private val filas = Filas()

    init {
        orientation = VERTICAL
        isClickable = true
        setBackgroundColor(Paleta.fondo)
        addView(LinearLayout(pantalla).apply {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(12), dp(8), dp(12), dp(8))
            addView(filtro, LayoutParams(0, dp(44), 1f))
            addView(ImageView(pantalla).apply {
                setImageResource(R.drawable.i_aleatorio)
                scaleType = ImageView.ScaleType.CENTER
                contentDescription = pantalla.getString(R.string.aleatorio)
                setColorFilter(Paleta.sobreAcento)
                background = Dibujo.pulsable(Paleta.acento, dp(22))
                setOnClickListener { if (filtradas.isNotEmpty()) Local.poner(filtradas, filtradas.indices.random(), mezclar = true) }
            }, LayoutParams(dp(44), dp(44)).apply { marginStart = dp(8) })
        })
        addView(aviso, LayoutParams(MATCH_PARENT, WRAP_CONTENT))
        addView(ListView(pantalla).apply {
            adapter = filas
            divider = null
            selector = Dibujo.pulsable(0, 0)
            isVerticalScrollBarEnabled = false
            setOnItemClickListener { _, _, cual, _ -> if (filtradas[cual] === Local.puesta) Motor.oyente?.alPedirCancion() else Local.poner(filtradas, cual, mezclar = false) }
        }, LayoutParams(MATCH_PARENT, 0, 1f))
        actualizar()
    }

    fun actualizar() {
        val que = filtro.text?.toString().orEmpty().trim()
        filtradas = if (que.isEmpty()) Local.pistas else Local.pistas.filter { it.titulo.contains(que, true) || it.artista.contains(que, true) }
        aviso.visibility = if (filtradas.isEmpty()) VISIBLE else GONE
        aviso.setText(when { Local.mirando -> R.string.mirando_carpeta; Local.carpeta.isEmpty() -> R.string.sin_carpeta; else -> R.string.sin_canciones })
        filas.notifyDataSetChanged()
    }

    private inner class Filas : BaseAdapter() {
        override fun getCount() = filtradas.size
        override fun getItem(cual: Int) = filtradas[cual]
        override fun getItemId(cual: Int) = cual.toLong()
        override fun getView(cual: Int, vieja: View?, padre: ViewGroup): View = ((vieja as? Fila) ?: Fila()).apply { pintar(filtradas[cual]) }
    }

    private inner class Fila : LinearLayout(pantalla) {
        private val portada = ImageView(pantalla).apply {
            scaleType = ImageView.ScaleType.CENTER_CROP
            setBackgroundColor(Paleta.tarjeta)
            clipToOutline = true
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, outline: Outline) = outline.setRoundRect(0, 0, view.width, view.height, dp(12).toFloat())
            }
        }
        private val titulo = texto(16f, Paleta.texto).apply { typeface = Typeface.DEFAULT_BOLD }
        private val artista = texto(14f, Paleta.suave)
        private val dura = texto(13f, Paleta.suave).apply { setPadding(dp(12), 0, 0, 0) }

        init {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(16), dp(8), dp(16), dp(8))
            addView(portada, LayoutParams(dp(56), dp(56)))
            addView(LinearLayout(pantalla).apply {
                orientation = VERTICAL
                setPadding(dp(14), 0, 0, 0)
                addView(titulo)
                addView(artista)
            }, LayoutParams(0, WRAP_CONTENT, 1f))
            addView(dura)
        }

        fun pintar(pista: Local.Pista) {
            titulo.text = pista.titulo
            titulo.setTextColor(if (pista === Local.puesta) Paleta.acento else Paleta.texto)
            artista.text = pista.artista
            artista.visibility = if (pista.artista.isEmpty()) GONE else VISIBLE
            dura.text = if (pista.segundos > 0) "%d:%02d".format(pista.segundos / 60, pista.segundos % 60) else ""
            val marca = pista.archivo + vez
            if (tag == marca) return
            tag = marca
            portada.setImageBitmap(null)
            portadas[pista.archivo]?.let { poner(it.imagen); return }
            descargas.execute {
                if (tag != marca) return@execute // ya ha pasado de largo
                val imagen = Portadas.cargar(pantalla, Portadas.DEL_MOVIL + pista.archivo, 150)
                post { portadas.put(pista.archivo, Portada(imagen)); if (tag == marca) poner(imagen) }
            }
        }

        private fun poner(imagen: Bitmap?) {
            portada.scaleType = if (imagen == null) ImageView.ScaleType.CENTER else ImageView.ScaleType.CENTER_CROP
            if (imagen == null) { portada.setImageResource(R.drawable.i_nota); portada.setColorFilter(Paleta.suave) }
            else { portada.clearColorFilter(); portada.setImageBitmap(imagen) }
        }
    }

    private class Portada(val imagen: Bitmap?)

    private fun texto(tamano: Float, color: Int) = TextView(pantalla).apply {
        textSize = tamano
        setTextColor(color)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()

    companion object {
        private val portadas = LruCache<String, Portada>(150)
        private val descargas = Executors.newFixedThreadPool(2)
        private var vez = 0 // cambia cuando hay que volver a mirar las portadas

        fun olvidarPortadas() { portadas.evictAll(); vez++ }
    }
}
