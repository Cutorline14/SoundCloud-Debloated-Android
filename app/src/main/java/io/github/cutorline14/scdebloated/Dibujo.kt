package io.github.cutorline14.scdebloated

import android.content.res.ColorStateList
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable

/** Fondos que comparten todas las pantallas. */
object Dibujo {
    fun redondo(color: Int, radio: Int) = GradientDrawable().apply { setColor(color); cornerRadius = radio.toFloat() }

    /** Redondeado y con la onda de Android al tocarlo. */
    fun pulsable(color: Int, radio: Int) =
        RippleDrawable(ColorStateList.valueOf(0x33FFFFFF), redondo(color, radio), redondo(-1, radio))
}
