package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.text.TextUtils
import android.view.Gravity
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject

/** El menú de una canción: sube desde abajo, como en la app de SoundCloud. */
@SuppressLint("ViewConstructor")
class Hoja(private val pantalla: Activity, private val alIrse: () -> Unit) : FrameLayout(pantalla) {
    private val papel = LinearLayout(pantalla).apply {
        orientation = LinearLayout.VERTICAL
        isClickable = true
        setPadding(dp(12), dp(12), dp(12), dp(16))
        background = Dibujo.redondo(Paleta.tarjeta, dp(28))
    }

    init {
        visibility = GONE
        setBackgroundColor(0x99000000.toInt())
        setOnClickListener { cerrar() }
        addView(papel, LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.BOTTOM).apply { setMargins(dp(8), 0, dp(8), dp(8)) })
    }

    /** [cancion] trae título, artista y direcciones. [deFila]: viene de una lista de la web y no de lo que suena. */
    fun abrir(cancion: JSONObject, deFila: Boolean) {
        papel.removeAllViews()
        papel.addView(texto(cancion.optString("titulo"), 18f, Paleta.texto).apply { paint.isFakeBoldText = true; setPadding(dp(12), dp(8), dp(12), 0) })
        papel.addView(texto(cancion.optString("artista"), 14f, Paleta.suave).apply { setPadding(dp(12), dp(2), dp(12), dp(10)) })

        val ruta = cancion.optString("ruta")
        val autor = cancion.optString("autor")
        if (deFila) {
            if (cancion.optBoolean("siguiente")) opcion(R.drawable.i_despues, R.string.poner_despues) { Motor.orden("menu-siguiente"); decir(R.string.puesta_despues) }
            val gusta = cancion.optString("gusta")
            if (gusta.isNotEmpty()) opcion(if (gusta == "si") R.drawable.i_likes else R.drawable.i_likes_borde, if (gusta == "si") R.string.ya_no_gusta else R.string.me_gusta, gusta == "si") { Motor.orden("menu-gusta") }
        }
        if (ruta.isNotEmpty()) {
            opcion(R.drawable.i_anadir, R.string.playlists_de) { alIrse(); Motor.orden("playlists", ruta) }
            if (cancion.optBoolean("quitar")) opcion(R.drawable.i_quitar, R.string.quitar_de_esta) { Motor.orden("menu-quitar") }
        }
        if (autor.isNotEmpty()) opcion(R.drawable.i_artista, R.string.ver_artista) { alIrse(); Motor.ir(autor) }
        // En su app, YouTube sí deja seguir con la pantalla apagada a quien tiene Premium
        if (cancion.optBoolean("youtube")) opcion(R.drawable.i_play, R.string.abrir_youtube) {
            Motor.pausar()
            val que = Uri.encode("${cancion.optString("artista")} ${cancion.optString("titulo")}")
            runCatching { pantalla.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://www.youtube.com/results?search_query=$que"))) }
        }
        if (ruta.isNotEmpty()) {
            opcion(R.drawable.i_pagina, R.string.pagina) { alIrse(); Motor.ir(ruta) }
            opcion(R.drawable.i_compartir, R.string.compartir) {
                val enviar = Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, WEB + ruta)
                pantalla.startActivity(Intent.createChooser(enviar, null))
            }
        }
        visibility = VISIBLE
        alpha = 0f
        animate().alpha(1f).setDuration(150).start()
        papel.translationY = dp(300).toFloat()
        papel.animate().translationY(0f).setDuration(200).start()
    }

    fun cerrar() { animate().alpha(0f).setDuration(120).withEndAction { visibility = GONE }.start() }

    private fun opcion(icono: Int, nombre: Int, encendida: Boolean = false, alPulsar: () -> Unit) = papel.addView(LinearLayout(pantalla).apply {
        gravity = Gravity.CENTER_VERTICAL
        setPadding(dp(12), 0, dp(12), 0)
        background = Dibujo.pulsable(0, dp(18))
        addView(ImageView(pantalla).apply { setImageResource(icono); setColorFilter(if (encendida) Paleta.gusta else Paleta.texto) }, LinearLayout.LayoutParams(dp(24), dp(24)))
        addView(texto(pantalla.getString(nombre), 16f, Paleta.texto).apply { setPadding(dp(18), 0, 0, 0) }, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
        setOnClickListener { cerrar(); alPulsar() }
    }, LinearLayout.LayoutParams(MATCH_PARENT, dp(52)))

    private fun decir(que: Int) = Toast.makeText(pantalla, que, Toast.LENGTH_SHORT).show()

    private fun texto(letras: String, tamano: Float, color: Int) = TextView(pantalla).apply {
        text = letras
        textSize = tamano
        setTextColor(color)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()
}
