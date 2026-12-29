package io.github.cutorline14.scdebloated

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.os.SystemClock
import android.view.MotionEvent
import android.view.View
import android.view.animation.DecelerateInterpolator
import kotlin.math.abs
import kotlin.math.max

const val BARRAS = 220
private const val FRENADA = 220L // lo que tarda en pararse, en milésimas
private const val IMPULSO = 1000f // por muy fuerte que se lance, no cuenta más que esto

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
    private val huellas = ArrayDeque<Pair<Long, Float>>() // por dónde ha pasado el dedo en la última décima de segundo
    private var inercia: Animator? = null
    private var brillo = 1f // en pausa se apaga, como la portada
    private var apagado: Animator? = null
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

    /** Se apaga y se enciende a la vez que la portada. */
    fun iluminar(cuanto: Float) {
        apagado?.cancel()
        apagado = ValueAnimator.ofFloat(brillo, cuanto).apply {
            duration = 250
            addUpdateListener { brillo = it.animatedValue as Float; invalidate() }
            start()
        }
    }

    private fun conBrillo(color: Int) = Color.rgb((Color.red(color) * brillo).toInt(), (Color.green(color) * brillo).toInt(), (Color.blue(color) * brillo).toInt())

    private fun fijar(segundo: Float) { base = segundo; desde = SystemClock.elapsedRealtime() }

    private fun segundo() = (base + if (suena && !arrastrando) (SystemClock.elapsedRealtime() - desde) / 1000f else 0f).coerceIn(0f, max(duracion, 0).toFloat())

    private fun parte() = if (duracion > 0) segundo() / duracion else 0f

    override fun onDraw(lienzo: Canvas) {
        val parte = parte()
        val centro = width / 2f
        val inicio = centro - parte * BARRAS * paso
        val eje = height * .62f // arriba la onda; debajo, su reflejo más bajo y suave
        val pasada = conBrillo(Paleta.onda)
        val blanco = conBrillo(Color.WHITE)
        for (i in 0 until BARRAS) {
            val x = inicio + i * paso
            if (x < -paso || x > width) continue
            val sonada = x + paso <= centro
            val alto = max(muestras[i], .03f)
            pincel.color = if (sonada) pasada else blanco
            lienzo.drawRect(x, eje - alto * (eje - densidad), x + 3 * densidad, eje - densidad, pincel)
            pincel.alpha = 120
            lienzo.drawRect(x, eje, x + 3 * densidad, eje + alto * (height - eje), pincel)
        }
        // La raya de en medio: por dónde vas
        pincel.color = blanco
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
        for (i in 0 until toque.historySize) huellas.addLast(toque.getHistoricalEventTime(i) to toque.getHistoricalX(i))
        huellas.addLast(toque.eventTime to toque.x)
        while (huellas.first().first < toque.eventTime - 100) huellas.removeFirst()
        when (toque.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                inercia?.cancel()
                huellas.clear()
                huellas.addLast(toque.eventTime to toque.x)
                fijar(segundo())
                arrastrando = true
                dedo = toque.x
                alArrastrar(true)
            }
            MotionEvent.ACTION_MOVE -> { base = tras(toque.x - dedo); dedo = toque.x }
            MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> { base = tras(toque.x - dedo); frenar(rapidez()) }
        }
        invalidate()
        return true
    }

    /** En qué segundo se queda si la onda se mueve [pixeles]. */
    private fun tras(pixeles: Float) = (base - pixeles / (BARRAS * paso) * duracion).coerceIn(0f, duracion - 1f)

    /** Lo rápido que iba el dedo al soltar, en píxeles por segundo. Si se había parado, cero. */
    private fun rapidez(): Float {
        val (t0, x0) = huellas.first()
        val (t1, x1) = huellas.last()
        return if (t1 - t0 >= 8) (x1 - x0) * 1000 / (t1 - t0) else 0f
    }

    /** Al soltar no para en seco: sigue a la velocidad que llevaba el dedo y frena enseguida. */
    private fun frenar(rapidez: Float) {
        val hasta = tras(rapidez.coerceIn(-IMPULSO * densidad, IMPULSO * densidad) * FRENADA / 2000f)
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
