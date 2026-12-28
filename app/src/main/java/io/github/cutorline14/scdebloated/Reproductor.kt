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
import android.view.MotionEvent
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
class Reproductor(private val pantalla: Activity) : LinearLayout(pantalla) {
    private val portada = Cuadrada(pantalla)
    private val origen = texto(13f, R.color.suave)
    private val titulo = texto(24f, R.color.texto).apply { paint.isFakeBoldText = true }
    private val artista = texto(16f, R.color.suave)
    private val pasado = texto(13f, R.color.suave)
    private val total = texto(13f, R.color.suave)
    private val barra = SeekBar(pantalla)
    private val play = boton(R.drawable.i_play, R.string.reproducir, R.color.fondo) { Motor.orden("play") }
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
        cerrarDeslizando(this)

        val arriba = LinearLayout(pantalla).apply {
            gravity = Gravity.CENTER_VERTICAL
            addView(boton(R.drawable.i_bajar, R.string.bajar) { cerrar() }, LayoutParams(dp(48), dp(48)))
            addView(origen.apply { gravity = Gravity.CENTER }, LayoutParams(0, WRAP_CONTENT, 1f))
            addView(boton(R.drawable.i_pagina, R.string.pagina) { cerrar(); Motor.orden("cancion") }, LayoutParams(dp(48), dp(48)))
        }
        portada.scaleType = ImageView.ScaleType.CENTER_CROP
        portada.setBackgroundColor(pantalla.getColor(R.color.tarjeta))
        portada.clipToOutline = true
        portada.outlineProvider = object : ViewOutlineProvider() {
            override fun getOutline(view: View, outline: Outline) = outline.setRoundRect(0, 0, view.width, view.height, dp(28).toFloat())
        }
        val hueco = FrameLayout(pantalla).apply {
            addView(portada, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT, Gravity.CENTER))
        }

        barra.progressTintList = color(R.color.acento)
        barra.thumbTintList = color(R.color.acento)
        barra.setPadding(dp(6), dp(10), dp(6), dp(10))
        barra.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(bar: SeekBar, valor: Int, tuyo: Boolean) { if (tuyo) pasado.text = reloj(valor) }
            override fun onStartTrackingTouch(bar: SeekBar) { arrastrando = true }
            override fun onStopTrackingTouch(bar: SeekBar) {
                arrastrando = false
                Motor.orden("saltar", parte = bar.progress.toFloat() / bar.max)
            }
        })
        val tiempos = LinearLayout(pantalla).apply {
            addView(pasado, LayoutParams(0, WRAP_CONTENT, 1f))
            addView(total)
        }

        play.background = redondo(R.color.acento, 28)
        val mandos = fila(76,
            boton(R.drawable.i_anterior, R.string.anterior) { Motor.orden("anterior") }.apply { background = redondo(R.color.velo, 28) },
            play,
            boton(R.drawable.i_siguiente, R.string.siguiente) { Motor.orden("siguiente") }.apply { background = redondo(R.color.velo, 28) })
        val extras = fila(60, aleatorio, repetir, gusta, boton(R.drawable.i_listas, R.string.cola) { cerrar(); Motor.orden("cola") })
            .apply { background = redondo(R.color.velo, 28) }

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
        encender(gusta, estado.optString("gusta") == "si")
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
        } ?: pantalla.getColor(R.color.tarjeta)
        background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(tono, pantalla.getColor(R.color.fondo)))
    }

    @SuppressLint("ClickableViewAccessibility") // para quien no puede deslizar está el botón de minimizar
    private fun cerrarDeslizando(vista: View) {
        var desde = 0f
        vista.setOnTouchListener { _, toque ->
            when (toque.action) {
                MotionEvent.ACTION_DOWN -> desde = toque.rawY
                MotionEvent.ACTION_MOVE -> translationY = (toque.rawY - desde).coerceAtLeast(0f)
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL ->
                    if (toque.rawY - desde > dp(120)) cerrar() else animate().translationY(0f).setDuration(150).start()
            }
            true
        }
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

    private fun boton(icono: Int, nombre: Int, color: Int = R.color.texto, alPulsar: () -> Unit) = ImageButton(pantalla).apply {
        setImageResource(icono)
        contentDescription = pantalla.getString(nombre)
        setBackgroundColor(0)
        setColorFilter(pantalla.getColor(color))
        setOnClickListener { alPulsar() }
    }

    private fun encender(boton: ImageButton, si: Boolean) = boton.setColorFilter(pantalla.getColor(if (si) R.color.acento else R.color.texto))

    private fun texto(tamano: Float, color: Int) = TextView(pantalla).apply {
        textSize = tamano
        setTextColor(pantalla.getColor(color))
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private fun redondo(color: Int, radio: Int) = GradientDrawable().apply {
        setColor(pantalla.getColor(color))
        cornerRadius = dp(radio).toFloat()
    }

    private fun color(cual: Int) = ColorStateList.valueOf(pantalla.getColor(cual))
    private fun reloj(segundos: Int) = "%d:%02d".format(segundos / 60, segundos % 60)
    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()
}
