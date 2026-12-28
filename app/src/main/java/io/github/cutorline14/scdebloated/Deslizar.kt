package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.view.MotionEvent
import android.view.View
import android.view.ViewConfiguration
import kotlin.math.abs

/**
 * Deslizar a los lados cambia de canción y, si se pide, hacia abajo cierra.
 * [vista] recibe el dedo, [mueve] es lo que se ve moverse.
 */
@SuppressLint("ClickableViewAccessibility") // todo lo que hace tiene también su botón
class Deslizar(
    private val vista: View, private val mueve: View,
    private val alTocar: () -> Unit = {}, private val alBajar: ((Float, Boolean) -> Unit)? = null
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
                MotionEvent.ACTION_DOWN -> { x = toque.rawX; y = toque.rawY; eje = 0; vista.isPressed = true }
                MotionEvent.ACTION_MOVE -> {
                    if (eje == 0 && maxOf(abs(dx), abs(dy)) > margen) { eje = if (abs(dx) > abs(dy)) 1 else 2; vista.isPressed = false }
                    if (eje == 1) { mueve.translationX = dx; mueve.alpha = 1 - (abs(dx) / vista.width).coerceAtMost(.7f) }
                    if (eje == 2) alBajar?.invoke(dy.coerceAtLeast(0f), false)
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    vista.isPressed = false
                    when {
                        toque.actionMasked == MotionEvent.ACTION_CANCEL -> volver()
                        eje == 0 -> alTocar()
                        eje == 1 && abs(dx) > 70 * densidad -> cambiar(if (dx < 0) 1 else -1)
                        else -> volver()
                    }
                    if (eje == 2) alBajar?.invoke(dy.coerceAtLeast(0f), true)
                }
            }
            true
        }
    }

    private fun volver() = mueve.animate().translationX(0f).alpha(1f).setDuration(150).start()

    // La de ahora sale por un lado y la nueva entra por el otro
    private fun cambiar(sentido: Int) {
        val ancho = vista.width.toFloat()
        mueve.animate().translationX(-sentido * ancho).alpha(0f).setDuration(130).withEndAction {
            Motor.orden(if (sentido > 0) "siguiente" else "anterior-ya")
            mueve.translationX = sentido * ancho / 2
            mueve.animate().translationX(0f).alpha(1f).setDuration(220).start()
        }.start()
    }
}
