package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import kotlin.math.abs

/** Lo que se ve al pasar de canción con el dedo. [Deslizar] cuenta el gesto y esto lo dibuja. */
interface Paso {
    fun mover(dx: Float)
    fun volver()
    /** 1 a la siguiente, -1 a la anterior. */
    fun cambiar(sentido: Int)
}

/** Deslizar a los lados cambia de canción y, si se pide, hacia abajo cierra. [marcar]: se ilumina al tocarla, ella y todo lo que lleva dentro. */
@SuppressLint("ClickableViewAccessibility") // todo lo que hace tiene también su botón
class Deslizar(
    private val vista: View, private val paso: Paso,
    private val alTocar: () -> Unit = {}, private val marcar: Boolean = true, private val alBajar: ((Float, Boolean) -> Unit)? = null
) {
    private val margen = ViewConfiguration.get(vista.context).scaledTouchSlop
    private val densidad = vista.resources.displayMetrics.density
    private var x = 0f
    private var y = 0f
    private var eje = 0 // 1 a los lados, 2 hacia abajo

    init {
        vista.setOnTouchListener { _, toque ->
            val dx = toque.rawX - x
            val dy = toque.rawY - y
            when (toque.actionMasked) {
                MotionEvent.ACTION_DOWN -> { x = toque.rawX; y = toque.rawY; eje = 0; vista.isPressed = marcar }
                MotionEvent.ACTION_MOVE -> {
                    if (eje == 0 && maxOf(abs(dx), abs(dy)) > margen) { eje = if (abs(dx) > abs(dy)) 1 else 2; vista.isPressed = false }
                    if (eje == 1) paso.mover(dx)
                    if (eje == 2) alBajar?.invoke(dy.coerceAtLeast(0f), false)
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    vista.isPressed = false
                    val suelta = toque.actionMasked == MotionEvent.ACTION_UP
                    // Si va muy rápido, Android solo cuenta dónde empieza y dónde acaba: no es un toque
                    if (eje == 0 && maxOf(abs(dx), abs(dy)) > margen) { eje = if (abs(dx) > abs(dy)) 1 else 2; if (eje == 1) paso.mover(dx) }
                    when {
                        suelta && eje == 0 -> alTocar()
                        // Lejos, o cerca pero de un tirón rápido
                        suelta && eje == 1 && abs(dx) > (if (toque.eventTime - toque.downTime < 250) 28 else 70) * densidad -> paso.cambiar(if (dx < 0) 1 else -1)
                        eje == 1 -> paso.volver()
                    }
                    if (eje == 2) alBajar?.invoke(dy.coerceAtLeast(0f), true)
                }
            }
            true
        }
    }

    companion object {
        /** La orden de cada sentido. Hacia atrás se quiere la canción de antes, no empezar esta de nuevo. */
        fun pedir(sentido: Int) = Motor.orden(if (sentido > 0) "siguiente" else "anterior-ya")
    }
}

/** En la tarjeta pequeña: la canción sale por un lado y la nueva entra por el otro cuando ya se sabe cuál es. */
class PasoDeTarjeta(private val vista: View) : Paso {
    private var esperando = 0 // hacia dónde ha salido la de antes
    private var saliendo = false
    private var llegada = false

    override fun mover(dx: Float) {
        vista.animate().cancel()
        vista.removeCallbacks(entrar)
        esperando = 0
        vista.translationX = dx
        vista.alpha = 1 - (abs(dx) / vista.width).coerceAtMost(.7f)
    }
    override fun volver() { vista.animate().translationX(0f).alpha(1f).setDuration(150).start() }

    override fun cambiar(sentido: Int) {
        vista.removeCallbacks(entrar)
        esperando = sentido
        saliendo = true
        llegada = false
        vista.animate().translationX(-sentido * vista.width.toFloat()).alpha(0f).setDuration(130).withEndAction {
            saliendo = false
            if (llegada) entrar.run() else vista.postDelayed(entrar, 1800) // si no hay otra, vuelve la misma
        }.start()
        Deslizar.pedir(sentido) // ya, sin esperar a la animación: si deslizas otra vez enseguida, esta no se pierde
    }

    fun llegar() {
        if (esperando == 0) return
        if (saliendo) { llegada = true; return }
        vista.removeCallbacks(entrar)
        entrar.run()
    }

    private val entrar = Runnable {
        if (esperando == 0) return@Runnable
        vista.translationX = esperando * vista.width / 2f
        esperando = 0
        vista.animate().translationX(0f).alpha(1f).setDuration(220).start()
    }
}
