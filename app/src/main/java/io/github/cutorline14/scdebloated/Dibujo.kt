package io.github.cutorline14.scdebloated

import android.content.res.ColorStateList
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.view.animation.OvershootInterpolator
import android.widget.ImageButton

/** Fondos que comparten todas las pantallas. */
object Dibujo {
    fun redondo(color: Int, radio: Int) = GradientDrawable().apply { setColor(color); cornerRadius = radio.toFloat() }

    /** Redondeado y con la onda de Android al tocarlo. */
    fun pulsable(color: Int, radio: Int) =
        RippleDrawable(ColorStateList.valueOf(0x33FFFFFF), redondo(color, radio), redondo(-1, radio))

    /** Cambia el play por la pausa, o al revés, con un pequeño latido. Si ya está puesto, no hace nada. */
    fun playOPausa(boton: ImageButton, suena: Boolean) {
        if (boton.tag == suena) return
        val primera = boton.tag == null
        boton.tag = suena
        boton.setImageResource(if (suena) R.drawable.i_pausa else R.drawable.i_play)
        boton.contentDescription = boton.context.getString(if (suena) R.string.pausar else R.string.reproducir)
        if (primera || !boton.isShown) return
        boton.scaleX = .86f
        boton.scaleY = .86f
        boton.animate().scaleX(1f).scaleY(1f).setDuration(220).setInterpolator(OvershootInterpolator(2f)).start()
    }
}
