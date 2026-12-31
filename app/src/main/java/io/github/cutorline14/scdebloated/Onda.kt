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
private const val ASENTARSE = 1200L // lo que tarda la web en poner los números de una canción nueva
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

    private var llegando: Animator? = null
    private var puestas: FloatArray? = null

    /** Al llegar la onda de otra canción, las barras crecen o bajan hasta su sitio. */
    fun ponerMuestras(nuevas: FloatArray?) {
        if (nuevas === puestas) return
        puestas = nuevas
        llegando?.cancel()
        val (antes, hasta) = muestras to (nuevas ?: lisa)
        if (!isShown) { muestras = hasta; return }
        llegando = ValueAnimator.ofFloat(0f, 1f).apply {
            duration = 300
            interpolator = DecelerateInterpolator()
            addUpdateListener { val va = it.animatedValue as Float; muestras = FloatArray(BARRAS) { i -> antes[i] + (hasta[i] - antes[i]) * va }; invalidate() }
            start()
        }
    }

    private var cancion = ""
    private var estrenada = 0L // cuándo ha entrado esta canción
    private var deAntes = 0f to 0 // el tiempo y la duración que quedaban de la otra
    private var visto = 0f // el segundo que dice la web
    private var ritmo = 1f
    private var ultimos: (() -> Unit)? = null
    private val repasar = Runnable { ultimos?.invoke() }

    /**
     * La web cuenta segundos enteros y un poco tarde: entre uno y otro se calcula, para que corra suave. El reloj nunca salta
     * hacia atrás por eso: si va algo adelantado, corre más despacio hasta que se igualan. Solo salta si de verdad has ido a otro punto.
     * [exacto] son los milisegundos de verdad, o menos de cero si no se saben. Mientras la canción carga no está [sonando]: el reloj no corre.
     */
    fun alCambiar(de: String, entero: Int, exacto: Int, total: Int, sonando: Boolean) {
        val hora = SystemClock.elapsedRealtime()
        val tiempo = if (exacto >= 0) exacto / 1000f else entero.toFloat()
        if (de != cancion) {
            deAntes = if (cancion.isEmpty()) -1f to -1 else visto to duracion
            cancion = de
            estrenada = hora
            pedido = 0
            inercia?.cancel()
            if (arrastrando) { arrastrando = false; alArrastrar(false) }
            duracion = 0
            fijar(0f)
        }
        // Al cambiar de canción, la web enseña un momento el tiempo y la duración de la de antes: no se les hace caso
        val asentada = hora - estrenada > ASENTARSE || deAntes.second < 0
        val tiempoViejo = !asentada && tiempo > 2 && tiempo >= deAntes.first
        if (!asentada) { ultimos = { alCambiar(de, entero, -1, total, sonando) }; removeCallbacks(repasar); postDelayed(repasar, ASENTARSE) }
        else removeCallbacks(repasar)
        // La duración cambia en un segundo o dos cuando se carga de verdad: se deja la primera
        if (!(!asentada && total == deAntes.second) && (duracion == 0 || abs(total - duracion) > 2)) duracion = total
        val ahora = segundo()
        if (!tiempoViejo) visto = tiempo
        else visto = 0f
        if (!arrastrando && hora - pedido > 1500) {
            val adelanto = ahora - visto
            fijar(if (adelanto > (if (exacto >= 0) 1.5f else 4f) || adelanto < -.7f) visto else ahora)
            ritmo = if (adelanto > (if (exacto >= 0) .25f else 1.3f)) .7f else 1f
        }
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

    private fun segundo(): Float {
        if (!suena || arrastrando) return base.coerceIn(0f, max(duracion, 0).toFloat())
        val calculado = base + (SystemClock.elapsedRealtime() - desde) / 1000f * ritmo
        // Si la canción se para a cargar, el reloj la espera
        val tope = if (SystemClock.elapsedRealtime() - pedido > 1500) max(base, visto + 1.9f) else Float.MAX_VALUE
        return minOf(calculado, tope).coerceIn(0f, max(duracion, 0).toFloat())
    }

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
        val texto = reloj(segundo()) + if (duracion > 0) "  |  ${reloj(duracion.toFloat())}" else ""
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
