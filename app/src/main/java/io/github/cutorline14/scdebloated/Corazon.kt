package io.github.cutorline14.scdebloated

import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.view.animation.DecelerateInterpolator
import android.view.animation.OvershootInterpolator
import android.widget.ImageButton
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

private const val CHISPAS = 8

/** El botón de Me gusta, de la canción o de un comentario: solo el borde si no lo has dado; relleno y de color si sí. Al darlo salta y suelta unas chispas. */
@SuppressLint("ViewConstructor")
class Corazon(contexto: Context, private val apagado: Int, alPulsar: () -> Unit) : ImageButton(contexto) {
    private val pincel = Paint(Paint.ANTI_ALIAS_FLAG)
    private var estallido = 1f // de 0 a 1; en 1 no se ve nada
    private var puesto: Pair<String, String>? = null // de quién es y si gusta

    init {
        background = Dibujo.pulsable(0, (22 * resources.displayMetrics.density).toInt())
        setOnClickListener { alPulsar() }
    }

    /** [gusta]: "si", "no" o vacío cuando no se puede saber. [de]: la canción o el comentario; si cambia, no se anima. */
    fun poner(gusta: String, de: String) {
        val nuevo = de to gusta
        if (nuevo == puesto) return
        val misma = puesto?.first == de
        puesto = nuevo
        val si = gusta == "si"
        setImageResource(if (si) R.drawable.i_likes else R.drawable.i_likes_borde)
        setColorFilter(if (si) Paleta.gusta else apagado)
        contentDescription = context.getString(if (si) R.string.ya_no_gusta else R.string.me_gusta)
        isEnabled = gusta.isNotEmpty()
        alpha = if (isEnabled) 1f else .3f
        if (misma && isShown) saltar(si)
    }

    private fun saltar(si: Boolean) {
        animate().cancel()
        scaleX = if (si) .5f else .8f
        scaleY = scaleX
        animate().scaleX(1f).scaleY(1f).setDuration(if (si) 420 else 200).setInterpolator(OvershootInterpolator(if (si) 4f else 1.5f)).start()
        if (si) ValueAnimator.ofFloat(0f, 1f).apply {
            duration = 500
            interpolator = DecelerateInterpolator()
            addUpdateListener { estallido = it.animatedValue as Float; invalidate() }
            start()
        }
    }

    override fun onDraw(lienzo: Canvas) {
        super.onDraw(lienzo)
        if (estallido >= 1f) return
        val densidad = resources.displayMetrics.density
        val lejos = min(width, height) / 2f * (.45f + .5f * estallido)
        pincel.color = Paleta.gusta
        pincel.alpha = (255 * (1 - estallido)).toInt()
        for (i in 0 until CHISPAS) {
            val angulo = 2 * Math.PI * i / CHISPAS
            lienzo.drawCircle(width / 2f + lejos * cos(angulo).toFloat(), height / 2f + lejos * sin(angulo).toFloat(), 2.2f * densidad * (1 - estallido * .6f), pincel)
        }
    }
}
