package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.content.res.ColorStateList
import android.graphics.Bitmap
import android.graphics.Color
import android.graphics.Outline
import android.graphics.drawable.GradientDrawable
import android.text.TextUtils
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.SeekBar
import android.widget.TextView
import org.json.JSONObject

/** La canción a pantalla completa. Se abre al tocar la tarjeta y se cierra con «atrás» o deslizando hacia abajo. */
@SuppressLint("ViewConstructor")
class Reproductor(private val pantalla: Activity, alPedirMenu: () -> Unit) : LinearLayout(pantalla) {
    private val portada = Cuadrada(pantalla)
    private val origen = texto(13f, Paleta.suave)
    private val titulo = texto(24f, Paleta.texto).apply { paint.isFakeBoldText = true }
    private val artista = texto(16f, Paleta.suave)
    private val pasado = texto(13f, Paleta.suave)
    private val total = texto(13f, Paleta.suave)
    private val barra = SeekBar(pantalla)
    private val play = boton(R.drawable.i_play, R.string.reproducir, Paleta.sobreAcento) { Motor.orden("play") }
    private val aleatorio = boton(R.drawable.i_aleatorio, R.string.aleatorio) { Motor.orden("aleatorio") }
    private val repetir = boton(R.drawable.i_repetir, R.string.repetir) { Motor.orden("repetir") }
    private val gusta = boton(R.drawable.i_likes, R.string.me_gusta) { Motor.orden("gusta") }
    private var arrastrando = false

    init {
        orientation = VERTICAL
        visibility = GONE
        isClickable = true
        setPadding(dp(20), dp(8), dp(20), dp(16))
        teñir(null)
        // A los lados cambia de canción; hacia abajo se cierra
        Deslizar(this, portada, alBajar = { cuanto, soltado ->
            if (!soltado) translationY = cuanto
            else if (cuanto > dp(120)) cerrar()
            else animate().translationY(0f).setDuration(150).start()
        })

        val arriba = LinearLayout(pantalla).apply {
            gravity = Gravity.CENTER_VERTICAL
            addView(boton(R.drawable.i_bajar, R.string.bajar) { cerrar() }, LayoutParams(dp(48), dp(48)))
            addView(origen.apply { gravity = Gravity.CENTER }, LayoutParams(0, WRAP_CONTENT, 1f))
            addView(boton(R.drawable.i_mas, R.string.mas) { alPedirMenu() }, LayoutParams(dp(48), dp(48)))
        }
        portada.scaleType = ImageView.ScaleType.CENTER_CROP
        portada.setBackgroundColor(Paleta.tarjeta)
        portada.clipToOutline = true
        portada.outlineProvider = object : ViewOutlineProvider() {
            override fun getOutline(view: View, outline: Outline) = outline.setRoundRect(0, 0, view.width, view.height, dp(28).toFloat())
        }
        val hueco = FrameLayout(pantalla).apply {
            addView(portada, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT, Gravity.CENTER))
        }

        barra.progressTintList = color(Paleta.acento)
        barra.thumbTintList = color(Paleta.acento)
        barra.setPadding(dp(6), dp(10), dp(6), dp(10))
        barra.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(bar: SeekBar, valor: Int, tuyo: Boolean) { if (tuyo) pasado.text = reloj(valor) }
            override fun onStartTrackingTouch(bar: SeekBar) { arrastrando = true }
            override fun onStopTrackingTouch(bar: SeekBar) {
                arrastrando = false
                // Sin saber lo que dura todavía, saltar llevaría al principio
                if (Motor.estado.optInt("duracion") > 0) Motor.orden("saltar", parte = bar.progress.toFloat() / bar.max)
            }
        })
        val tiempos = LinearLayout(pantalla).apply {
            addView(pasado, LayoutParams(0, WRAP_CONTENT, 1f))
            addView(total)
        }

        play.background = redondo(Paleta.acento, 28)
        val mandos = fila(76,
            boton(R.drawable.i_anterior, R.string.anterior) { Motor.orden("anterior") }.apply { background = redondo(Paleta.VELO, 28) },
            play,
            boton(R.drawable.i_siguiente, R.string.siguiente) { Motor.orden("siguiente") }.apply { background = redondo(Paleta.VELO, 28) })
        val extras = fila(48, aleatorio, repetir, gusta,
            boton(R.drawable.i_anadir, R.string.playlists_de) { cerrar(); Motor.orden("playlists", Motor.estado.optString("cancion")) },
            boton(R.drawable.i_listas, R.string.cola) { cerrar(); Motor.orden("cola") })
            .apply { background = redondo(Paleta.VELO, 28); setPadding(dp(6), dp(6), dp(6), dp(6)) }

        addView(arriba)
        addView(hueco, LayoutParams(MATCH_PARENT, 0, 1f).apply { setMargins(dp(4), dp(12), dp(4), dp(20)) })
        addView(titulo)
        addView(artista, LayoutParams(WRAP_CONTENT, WRAP_CONTENT).apply { topMargin = dp(4); bottomMargin = dp(14) })
        addView(barra, LayoutParams(MATCH_PARENT, WRAP_CONTENT))
        addView(tiempos)
        addView(mandos, LayoutParams(MATCH_PARENT, dp(76)).apply { topMargin = dp(16) })
        addView(extras, LayoutParams(MATCH_PARENT, dp(60)).apply { topMargin = dp(12) })
    }

    fun abrir() {
        visibility = VISIBLE
        translationY = height.takeIf { it > 0 }?.toFloat() ?: resources.displayMetrics.heightPixels.toFloat()
        animate().translationY(0f).setDuration(220).start()
    }

    fun cerrar() {
        animate().translationY(height.toFloat()).setDuration(180).withEndAction { visibility = GONE; translationY = 0f }.start()
    }

    fun alCambiar(estado: JSONObject) {
        val youtube = estado.optBoolean("youtube")
        titulo.text = estado.optString("titulo")
        artista.text = estado.optString("artista")
        artista.setOnClickListener { estado.optString("autor").ifEmpty { null }?.let { autor -> cerrar(); Motor.ir(autor) } }
        origen.text = pantalla.getString(R.string.sonando_en, if (youtube) "YouTube" else "SoundCloud")
        val suena = estado.optBoolean("suena")
        play.setImageResource(if (suena) R.drawable.i_pausa else R.drawable.i_play)
        play.contentDescription = pantalla.getString(if (suena) R.string.pausar else R.string.reproducir)
        val duracion = estado.optInt("duracion")
        total.text = reloj(duracion)
        if (!arrastrando) {
            barra.max = duracion.coerceAtLeast(1)
            barra.progress = estado.optInt("tiempo")
            pasado.text = reloj(estado.optInt("tiempo"))
        }
        encender(aleatorio, estado.optBoolean("aleatorio"))
        repetir.setImageResource(if (estado.optString("repetir") == "una") R.drawable.i_repetir_una else R.drawable.i_repetir)
        encender(repetir, estado.optString("repetir").isNotEmpty())
        gusta.background = Dibujo.pulsable(0, dp(22))
        gusta.setColorFilter(if (estado.optString("gusta") == "si") Paleta.acento else Paleta.texto)
        gusta.isEnabled = estado.optString("gusta").isNotEmpty()
        gusta.alpha = if (gusta.isEnabled) 1f else .3f // las de YouTube no se marcan desde aquí
    }

    fun ponerPortada(imagen: Bitmap?) {
        portada.setImageBitmap(imagen)
        teñir(imagen)
    }

    /** El fondo toma el color medio de la portada, oscurecido para que se lea bien. */
    private fun teñir(imagen: Bitmap?) {
        val tono = imagen?.let {
            val media = Bitmap.createScaledBitmap(it, 1, 1, true).getPixel(0, 0)
            val hsv = FloatArray(3).also { v -> Color.colorToHSV(media, v) }
            hsv[1] = (hsv[1] * 1.3f).coerceAtMost(.7f)
            hsv[2] = .32f
            Color.HSVToColor(hsv)
        } ?: Paleta.tarjeta
        background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(tono, Paleta.fondo))
    }

    /* ---------- Piezas ---------- */
    /** Una imagen siempre cuadrada, tan grande como quepa. */
    private class Cuadrada(contexto: Activity) : ImageView(contexto) {
        override fun onMeasure(ancho: Int, alto: Int) {
            val lado = minOf(MeasureSpec.getSize(ancho), MeasureSpec.getSize(alto))
            setMeasuredDimension(lado, lado)
        }
    }

    private fun fila(alto: Int, vararg botones: View) = LinearLayout(pantalla).apply {
        for ((i, b) in botones.withIndex()) addView(b, LayoutParams(0, dp(alto), 1f).apply { if (i > 0) marginStart = dp(10) })
    }

    private fun boton(icono: Int, nombre: Int, color: Int = Paleta.texto, alPulsar: () -> Unit) = ImageButton(pantalla).apply {
        setImageResource(icono)
        contentDescription = pantalla.getString(nombre)
        setBackgroundColor(0)
        setColorFilter(color)
        setOnClickListener { alPulsar() }
    }

    /** Encendido se ve de lejos: el botón entero toma el color de acento. */
    private fun encender(boton: ImageButton, si: Boolean) {
        boton.background = Dibujo.pulsable(if (si) Paleta.acento else 0, dp(22))
        boton.setColorFilter(if (si) Paleta.sobreAcento else Paleta.texto)
    }

    private fun texto(tamano: Float, color: Int) = TextView(pantalla).apply {
        textSize = tamano
        setTextColor(color)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private fun redondo(color: Int, radio: Int) = Dibujo.pulsable(color, dp(radio))

    private fun color(cual: Int) = ColorStateList.valueOf(cual)
    private fun reloj(segundos: Int) = "%d:%02d".format(segundos / 60, segundos % 60)
    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()
}
