package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Typeface
import android.view.Gravity
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView

/** Lo primero que se ve: el icono mientras carga y, si no hay sesión, el botón de entrar. Nada de la web. */
@SuppressLint("ViewConstructor")
class Bienvenida(private val pantalla: Activity, alEntrar: () -> Unit, alSeguirSinCuenta: () -> Unit) : LinearLayout(pantalla) {
    private val espera = ProgressBar(pantalla).apply { indeterminateTintList = android.content.res.ColorStateList.valueOf(Paleta.acento) }
    private val entrar = LinearLayout(pantalla).apply {
        orientation = VERTICAL
        addView(texto(R.string.entrar_titulo, 26f, Paleta.texto, true))
        addView(texto(R.string.entrar_detalle, 15f, Paleta.suave).apply { setPadding(0, dp(8), 0, dp(32)) })
        addView(texto(R.string.entrar, 17f, Paleta.sobreAcento, true).apply {
            background = Dibujo.pulsable(Paleta.acento, dp(28))
            setOnClickListener { alEntrar() }
        }, LayoutParams(MATCH_PARENT, dp(56)))
        addView(texto(R.string.sin_cuenta, 15f, Paleta.suave).apply {
            background = Dibujo.pulsable(0, dp(24))
            setOnClickListener { alSeguirSinCuenta() }
        }, LayoutParams(MATCH_PARENT, dp(48)).apply { topMargin = dp(8) })
    }

    init {
        orientation = VERTICAL
        gravity = Gravity.CENTER
        isClickable = true
        setBackgroundColor(Paleta.fondo)
        setPadding(dp(28), dp(24), dp(28), dp(24))
        addView(ImageView(pantalla).apply { setImageResource(R.drawable.icono_frente) }, LayoutParams(dp(220), dp(200)))
        addView(espera, LayoutParams(dp(36), dp(36)).apply { topMargin = dp(12) })
        addView(entrar, LayoutParams(MATCH_PARENT, WRAP_CONTENT))
        cargando(true)
    }

    fun cargando(si: Boolean) {
        espera.visibility = if (si) VISIBLE else GONE
        entrar.visibility = if (si) GONE else VISIBLE
    }

    private fun texto(letras: Int, tamano: Float, color: Int, fuerte: Boolean = false) = TextView(pantalla).apply {
        setText(letras)
        textSize = tamano
        gravity = Gravity.CENTER
        setTextColor(color)
        if (fuerte) typeface = Typeface.DEFAULT_BOLD
    }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()
}
