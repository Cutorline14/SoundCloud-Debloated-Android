package io.github.cutorline14.scdebloated

import android.content.Context
import android.content.res.ColorStateList
import android.graphics.Bitmap
import android.graphics.Canvas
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

    /** Un icono sobre fondo liso, con los colores elegidos: para el coche y para lo que no tiene portada. */
    fun ficha(contexto: Context, icono: Int, lado: Int = 320): Bitmap = Bitmap.createBitmap(lado, lado, Bitmap.Config.ARGB_8888).also { imagen ->
        val lienzo = Canvas(imagen).apply { drawColor(Paleta.tarjeta) }
        contexto.getDrawable(icono)!!.mutate().run {
            setTint(Paleta.acento)
            setBounds(lado * 3 / 10, lado * 3 / 10, lado * 7 / 10, lado * 7 / 10)
            draw(lienzo)
        }
    }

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
