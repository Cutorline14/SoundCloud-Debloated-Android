package io.github.cutorline14.scdebloated

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Typeface
import android.os.SystemClock
import android.view.MotionEvent
import android.view.VelocityTracker
import android.view.View
import android.view.animation.DecelerateInterpolator
import kotlin.math.abs
import kotlin.math.max

const val BARRAS = 220
private const val FRENADA = 320L // lo que tarda en pararse, en milésimas

/** La onda de la canción. El punto por el que va está siempre en el centro y la onda corre por debajo; se arrastra para adelantar. */
@SuppressLint("ViewConstructor")
class Onda(contexto: Context, private val alMover: (Float) -> Unit, private val alArrastrar: (Boolean) -> Unit) : View(contexto) {
    private val densidad = resources.displayMetrics.density
    private val paso = 4 * densidad
    private val pincel = Paint()
    private val letra = Paint(Paint.ANTI_ALIAS_FLAG).apply { textSize = 13 * densidad; typeface = Typeface.DEFAULT_BOLD; textAlign = Paint.Align.CENTER }
    private val lisa = FloatArray(BARRAS) { .25f } // mientras no se sabe la de verdad
    private var muestras = lisa
    private var duracion = 0
    private var suena = false
    private var base = 0f // segundo en el que estaba…
    private var desde = 0L // …a esta hora
    private var dedo = 0f
    private var arrastrando = false
    private val velocidad = VelocityTracker.obtain()
    private var inercia: Animator? = null
    private var pedido = 0L // recién soltada, la web tarda un momento en llegar

    fun ponerMuestras(nuevas: FloatArray?) { muestras = nuevas ?: lisa; invalidate() }

    fun alCambiar(tiempo: Int, total: Int, sonando: Boolean) {
        val ahora = segundo()
        // La web cuenta segundos enteros: entre uno y otro se calcula, para que corra suave
        val lejos = total != duracion || abs(ahora - tiempo) > 1.3f
        if (!arrastrando && SystemClock.elapsedRealtime() - pedido > 1500 && (lejos || sonando != suena)) fijar(if (lejos) tiempo.toFloat() else ahora)
        duracion = total
        suena = sonando
        invalidate()
    }

    private fun fijar(segundo: Float) { base = segundo; desde = SystemClock.elapsedRealtime() }

    private fun segundo() = (base + if (suena && !arrastrando) (SystemClock.elapsedRealtime() - desde) / 1000f else 0f).coerceIn(0f, max(duracion, 0).toFloat())

    private fun parte() = if (duracion > 0) segundo() / duracion else 0f

    override fun onDraw(lienzo: Canvas) {
        val parte = parte()
        val centro = width / 2f
        val inicio = centro - parte * BARRAS * paso
        val eje = height * .62f // arriba la onda; debajo, su reflejo más bajo y suave
        for (i in 0 until BARRAS) {
            val x = inicio + i * paso
            if (x < -paso || x > width) continue
            val sonada = x + paso <= centro
            val alto = max(muestras[i], .03f)
            pincel.color = if (sonada) Paleta.onda else 0xFFFFFFFF.toInt()
            lienzo.drawRect(x, eje - alto * (eje - densidad), x + 3 * densidad, eje - densidad, pincel)
            pincel.alpha = 120
            lienzo.drawRect(x, eje, x + 3 * densidad, eje + alto * (height - eje), pincel)
        }
        // La raya de en medio: por dónde vas
        pincel.color = 0xFFFFFFFF.toInt()
        lienzo.drawRect(centro - densidad, 0f, centro + densidad, height.toFloat(), pincel)
        val texto = "${reloj(segundo())}  |  ${reloj(duracion.toFloat())}"
        val ancho = letra.measureText(texto) / 2 + 10 * densidad
        pincel.color = 0xE6000000.toInt()
        lienzo.drawRoundRect(centro - ancho, eje - 26 * densidad, centro + ancho, eje - 2 * densidad, 8 * densidad, 8 * densidad, pincel)
        letra.color = 0xFFFFFFFF.toInt()
        lienzo.drawText(texto, centro, eje - 9 * densidad, letra)
        alMover(parte)
        if (suena && !arrastrando && isShown) postInvalidateDelayed(33)
    }

    @SuppressLint("ClickableViewAccessibility") // los auriculares y la notificación también adelantan
    override fun onTouchEvent(toque: MotionEvent): Boolean {
        if (duracion <= 0) return false
        velocidad.addMovement(toque)
        when (toque.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                inercia?.cancel()
                velocidad.clear()
                velocidad.addMovement(toque)
                fijar(segundo())
                arrastrando = true
                dedo = toque.x
                alArrastrar(true)
            }
            MotionEvent.ACTION_MOVE -> { base = tras(toque.x - dedo); dedo = toque.x }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> { base = tras(toque.x - dedo); velocidad.computeCurrentVelocity(1000); frenar(velocidad.xVelocity) }
        }
        invalidate()
        return true
    }

    /** En qué segundo se queda si la onda se mueve [pixeles]. */
    private fun tras(pixeles: Float) = (base - pixeles / (BARRAS * paso) * duracion).coerceIn(0f, duracion - 1f)

    /** Al soltar no para en seco: sigue a la velocidad que llevaba el dedo y frena enseguida. */
    private fun frenar(rapidez: Float) {
        val hasta = tras(rapidez.coerceIn(-4000 * densidad, 4000 * densidad) * FRENADA / 2000f)
        Motor.probar("Onda a ${rapidez.toInt()} por segundo: de ${base.toInt()} a ${hasta.toInt()}")
        if (abs(rapidez) < 80 * densidad) return soltar()
        inercia = ValueAnimator.ofFloat(base, hasta).apply {
            duration = FRENADA
            interpolator = DecelerateInterpolator() // empieza justo a la velocidad del dedo
            addUpdateListener { base = it.animatedValue as Float; invalidate() }
            addListener(object : AnimatorListenerAdapter() {
                private var cortada = false
                override fun onAnimationCancel(animacion: Animator) { cortada = true }
                override fun onAnimationEnd(animacion: Animator) { inercia = null; if (!cortada) soltar() }
            })
            start()
        }
    }

    private fun soltar() {
        fijar(base)
        arrastrando = false
        alArrastrar(false)
        pedido = SystemClock.elapsedRealtime()
        if (duracion > 0) Motor.orden("saltar", parte = base / duracion)
        invalidate()
    }

    private fun reloj(segundos: Float) = "%d:%02d".format(segundos.toInt() / 60, segundos.toInt() % 60)

    companion object {
        /** Lo que manda la web: una lista de alturas de 0 a 100. */
        fun leer(texto: String) = texto.split(",").mapNotNull { it.toFloatOrNull() }.takeIf { it.size == BARRAS }?.let { v -> FloatArray(BARRAS) { v[it] / 100f } }
    }
}
