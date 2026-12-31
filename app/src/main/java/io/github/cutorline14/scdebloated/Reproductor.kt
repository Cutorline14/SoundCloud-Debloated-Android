package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Bitmap
import android.graphics.Matrix
import android.graphics.drawable.GradientDrawable
import android.text.TextUtils
import android.util.LruCache
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import org.json.JSONObject
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * La canción a pantalla completa: la portada de fondo, la onda corriendo y los mandos.
 * La portada se toca para pausar, se desliza a los lados para cambiar de canción y hacia abajo para cerrar.
 */
@SuppressLint("ViewConstructor")
class Reproductor(private val pantalla: Activity, alPedirMenu: () -> Unit) : FrameLayout(pantalla) {
    private val portada = Fondo(pantalla)
    private val vecina = Fondo(pantalla).apply { visibility = GONE } // la de al lado, al deslizar
    private val letras = LinearLayout(pantalla)
    private val titulo = etiqueta(20f, Paleta.texto).apply { background = Dibujo.redondo(ETIQUETA, dp(10)); paint.isFakeBoldText = true; maxLines = 2 }
    private val artista = etiqueta(15f, Paleta.suave)
    private val pagina = etiqueta(13f, Paleta.suave)
    private val playlist = etiqueta(13f, Paleta.texto).apply { // de dónde sale la canción: tocarla vuelve allí
        val dibujo = pantalla.getDrawable(R.drawable.i_listas)!!.mutate().apply { setTint(Paleta.texto); setBounds(0, 0, dp(16), dp(16)) }
        setCompoundDrawablesRelative(dibujo, null, null, null)
        compoundDrawablePadding = dp(6)
    }
    private val sombra = View(pantalla).apply { setBackgroundColor(0xFF000000.toInt()); alpha = 0f }
    private var arrastrando = false
    private var pasando = false // has deslizado y la canción nueva aún no ha llegado
    private var suena = false
    private val onda = Onda(pantalla, alMover = { if (!pasando) portada.mover(it) }, alArrastrar = { arrastrando = it; oscurecer() })
    private val play = boton(R.drawable.i_play, R.string.reproducir, Paleta.sobreAcento) { Motor.alternarPlay() }
    private val aleatorio = boton(R.drawable.i_aleatorio, R.string.aleatorio) { Motor.orden("aleatorio") }
    private val repetir = boton(R.drawable.i_repetir, R.string.repetir) { Motor.orden("repetir") }
    private val gusta = Corazon(pantalla, Paleta.texto) { Motor.alternarGusta() }
    val comentarios = Comentarios(pantalla, alVerPerfil = { cerrar(); Motor.ir(it) })
    private val cuantos = TextView(pantalla).apply { textSize = 11f; setTextColor(Paleta.texto); setPadding(dp(3), 0, 0, 0) }
    private val verComentarios = LinearLayout(pantalla).apply {
        gravity = Gravity.CENTER
        background = Dibujo.pulsable(0, dp(22))
        contentDescription = pantalla.getString(R.string.comentarios)
        addView(ImageView(pantalla).apply { setImageResource(R.drawable.i_comentarios); setColorFilter(Paleta.texto) }, LinearLayout.LayoutParams(dp(24), dp(24)))
        addView(cuantos)
        setOnClickListener { comentarios.abrir() }
    }
    private val menu = boton(R.drawable.i_mas, R.string.mas) { alPedirMenu() }
    private val anadir = boton(R.drawable.i_anadir, R.string.playlists_de) { cerrar(); Motor.orden("playlists", Motor.estado.optString("cancion")) }
    private val cola = Cola(pantalla, alPedirMenu)
    private val verCola = boton(R.drawable.i_listas, R.string.cola) { cola.abrir() }
    private val contenido = LinearLayout(pantalla).apply { orientation = LinearLayout.VERTICAL }

    /* ---------- Pasar de canción ---------- */
    private var vecinas = mapOf<Int, String>() // las portadas de los lados: 1 la siguiente, -1 la anterior

    private fun prepararVecinas(estado: JSONObject) {
        vecinas = mapOf(1 to estado.optString("portadaSiguiente"), -1 to estado.optString("portadaAnterior"))
        for (direccion in vecinas.values) if (Portadas.sirve(direccion) && fotos[direccion] == null && pedidas.add(direccion)) descargas.execute {
            val foto = Portadas.cargar(pantalla, direccion)
            post { pedidas.remove(direccion); if (foto != null) fotos.put(direccion, foto) }
        }
    }

    /**
     * Se mueve la canción entera, con la portada de al lado pegada detrás. La orden de pasar sale en cuanto se suelta el dedo, no al
     * acabar la animación: si vuelves a deslizar antes, la animación se remata de golpe y no se pierde ninguna.
     */
    private val paso = object : Paso {
        private var lado = 0
        private var rematar: (() -> Unit)? = null

        override fun mover(dx: Float) {
            rematar?.invoke()
            for (parte in cancion + vecina) parte.animate().cancel()
            aclarar()
            val nuevo = if (dx < 0) 1 else -1
            if (nuevo != lado || vecina.visibility != VISIBLE) {
                lado = nuevo
                // Si la de antes aún no ha llegado, no se sabe cuál es la de al lado
                vecina.setImageBitmap(if (pasando) null else fotos[vecinas[lado].orEmpty()])
                vecina.mover(0f)
                vecina.visibility = VISIBLE
            }
            for (parte in cancion) parte.translationX = dx
            vecina.translationX = dx + lado * width
        }

        override fun volver() {
            for (parte in cancion) parte.animate().translationX(0f).setDuration(180).start()
            vecina.animate().translationX(lado * width.toFloat()).setDuration(180).withEndAction { vecina.visibility = GONE }.start()
        }

        override fun cambiar(sentido: Int) {
            rematar?.invoke()
            if (vecina.visibility != VISIBLE || lado != sentido) mover(-sentido.toFloat())
            val direccion = if (pasando) "" else vecinas[sentido].orEmpty()
            if (!pasando) cancionAntes = cancionActual
            removeCallbacks(llegar)
            pasando = true
            rematar = {
                rematar = null
                for (parte in cancion + vecina) parte.animate().cancel()
                // La de al lado se queda como portada; las letras y la onda esperan a la canción nueva
                val foto = fotos[direccion]
                puesta = if (foto != null) direccion else ""
                portada.setImageBitmap(foto)
                portada.mover(0f)
                for (parte in listOf(letras, onda)) parte.alpha = 0f
                for (parte in cancion) parte.translationX = 0f
                vecina.visibility = GONE
                postDelayed(llegar, 2500) // si no hay otra, vuelve la misma
                deslizando = false
                guardado?.let { guardado = null; alCambiar(it) }
            }
            deslizando = true
            for (parte in cancion) parte.animate().translationX(-sentido * width.toFloat()).setDuration(220).start()
            vecina.animate().translationX(0f).setDuration(220).withEndAction { rematar?.invoke() }.start()
            Deslizar.pedir(sentido)
        }
    }
    private var deslizando = false // la canción está saliendo por un lado
    private var guardado: JSONObject? = null // lo que ha llegado mientras tanto: se pinta al terminar
    private var cancionActual = ""
    private var cancionAntes = ""

    private val llegar: Runnable = Runnable {
        if (!pasando) return@Runnable
        pasando = false
        for (parte in listOf(letras, onda)) parte.animate().alpha(1f).setDuration(200).start()
        // Si la portada nueva aún se está bajando, llegará sola
        if (actual.second == direccionActual) ponerPortada(actual.first, actual.second)
    }
    private var direccionActual = ""

    /** Las letras y la onda, a la vista. Si se corta su aparición a medias, por ejemplo al volver a deslizar, se quedaban transparentes. */
    private fun aclarar() { if (!pasando) for (parte in listOf(letras, onda)) parte.alpha = 1f }

    init {
        visibility = GONE
        isClickable = true
        // Lo que se ve si la canción no tiene portada
        background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(Paleta.tarjeta, Paleta.fondo))
        Deslizar(this, paso, alTocar = { Motor.alternarPlay() }, marcar = false, alBajar = { cuanto, soltado ->
            if (!soltado) translationY = cuanto
            else if (cuanto > dp(120)) cerrar()
            else animate().translationY(0f).setDuration(150).start()
        })

        letras.apply {
            orientation = LinearLayout.VERTICAL
            for (linea in listOf(titulo, artista, playlist, pagina)) addView(linea, LinearLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT).apply { bottomMargin = dp(6) })
        }
        val redondos = LinearLayout(pantalla).apply {
            orientation = LinearLayout.VERTICAL
            for (b in listOf(boton(R.drawable.i_bajar, R.string.bajar) { cerrar() }, menu))
                addView(b.apply { background = Dibujo.pulsable(ETIQUETA, dp(22)) }, LinearLayout.LayoutParams(dp(44), dp(44)).apply { bottomMargin = dp(10) })
        }
        val arriba = LinearLayout(pantalla).apply {
            setPadding(dp(16), dp(16), dp(16), 0)
            addView(letras, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f).apply { marginEnd = dp(12) })
            addView(redondos)
        }
        pagina.setOnClickListener { if (cancionActual.isNotEmpty()) { cerrar(); Motor.ir(cancionActual) } }

        play.background = Dibujo.pulsable(Paleta.acento, dp(28))
        val mandos = fila(68,
            boton(R.drawable.i_anterior, R.string.anterior) { Motor.orden("anterior") }.apply { background = Dibujo.pulsable(ETIQUETA, dp(28)) },
            play,
            boton(R.drawable.i_siguiente, R.string.siguiente) { Motor.orden("siguiente") }.apply { background = Dibujo.pulsable(ETIQUETA, dp(28)) })
        val extras = fila(46, aleatorio, repetir, gusta, verComentarios, anadir, verCola)
            .apply { background = Dibujo.redondo(ETIQUETA, dp(28)); setPadding(dp(6), dp(6), dp(6), dp(6)) }

        contenido.addView(arriba)
        contenido.addView(View(pantalla), LinearLayout.LayoutParams(0, 0, 1f)) // el hueco por el que se ve la portada
        contenido.addView(onda, LinearLayout.LayoutParams(MATCH_PARENT, dp(150)))
        contenido.addView(mandos, LinearLayout.LayoutParams(MATCH_PARENT, dp(68)).apply { setMargins(dp(16), dp(20), dp(16), 0) })
        contenido.addView(extras, LinearLayout.LayoutParams(MATCH_PARENT, dp(58)).apply { setMargins(dp(16), dp(12), dp(16), dp(16)) })

        addView(portada, LayoutParams(MATCH_PARENT, MATCH_PARENT))
        addView(vecina, LayoutParams(MATCH_PARENT, MATCH_PARENT))
        addView(sombra, LayoutParams(MATCH_PARENT, MATCH_PARENT))
        // Un velo por abajo, para que los mandos se lean con cualquier portada
        addView(View(pantalla).apply {
            background = GradientDrawable(GradientDrawable.Orientation.BOTTOM_TOP, intArrayOf(0xCC000000.toInt(), 0))
        }, LayoutParams(MATCH_PARENT, dp(320), Gravity.BOTTOM))
        addView(contenido, LayoutParams(MATCH_PARENT, MATCH_PARENT))
        addView(comentarios, LayoutParams(MATCH_PARENT, MATCH_PARENT))
        addView(cola, LayoutParams(MATCH_PARENT, MATCH_PARENT))
    }

    /** La portada llega hasta los bordes; lo demás se aparta de las barras de Android. */
    fun bordes(izquierda: Int, arriba: Int, derecha: Int, abajo: Int, conTeclado: Int) {
        contenido.setPadding(izquierda, arriba, derecha, abajo)
        cola.setPadding(izquierda, arriba, derecha, abajo)
        comentarios.bordes(izquierda, derecha, conTeclado) // al escribir, la hoja sube con el teclado
    }

    /** Primero se cierra lo que haya encima y después el reproductor. */
    fun atras() = if (cola.abierta) cola.cerrar() else if (comentarios.abierta) comentarios.cerrar() else cerrar()

    fun abrir() {
        if (!deslizando) { pasando = false; aclarar() }
        visibility = VISIBLE
        translationY = height.takeIf { it > 0 }?.toFloat() ?: resources.displayMetrics.heightPixels.toFloat()
        animate().translationY(0f).setDuration(220).start()
    }

    fun cerrar() {
        cola.cerrar()
        animate().translationY(height.toFloat()).setDuration(180).withEndAction { visibility = GONE; translationY = 0f; comentarios.visibility = GONE }.start()
    }

    fun alCambiar(estado: JSONObject) {
        prepararVecinas(estado)
        if (deslizando) { guardado = estado; return }
        cancionActual = estado.optString("cancion")
        direccionActual = estado.optString("portada")
        titulo.text = estado.optString("titulo")
        if (pasando && cancionActual != cancionAntes) { removeCallbacks(llegar); llegar.run() }
        artista.text = estado.optString("artista")
        artista.visibility = if (artista.text.isEmpty()) GONE else VISIBLE
        artista.setOnClickListener { estado.optString("autor").ifEmpty { null }?.let { autor -> cerrar(); Motor.ir(autor) } }
        val local = estado.optBoolean("local")
        for (b in listOf(menu, anadir, verCola, gusta, verComentarios)) b.visibility = if (local) GONE else VISIBLE // son cosas de SoundCloud
        if (local) { comentarios.visibility = GONE; cola.cerrar() }
        cola.alCambiar(estado)
        val lista = estado.optJSONObject("lista").takeIf { !local }
        val ruta = lista?.optString("ruta").orEmpty()
        playlist.text = if (ruta == Listas.LIKES) pantalla.getString(R.string.likes) else lista?.optString("nombre").orEmpty()
        playlist.visibility = if (playlist.text.isEmpty()) GONE else VISIBLE
        playlist.setOnClickListener { cerrar(); Motor.ir(ruta) }
        pagina.isClickable = !local
        pagina.text = if (local) pantalla.getString(R.string.en_el_movil) else pantalla.getString(R.string.sobre_cancion, if (estado.optBoolean("youtube")) "YouTube" else "SoundCloud")
        suena = estado.optBoolean("suena")
        oscurecer()
        Dibujo.playOPausa(play, suena)
        onda.alCambiar(estado.optString("cancion"), estado.optInt("tiempo"), estado.optInt("exacto", -1), estado.optInt("duracion"), suena && !estado.optBoolean("cargando"))
        onda.ponerMuestras(Motor.ondaDe(estado.optString("cancion")))
        encender(aleatorio, estado.optBoolean("aleatorio"))
        repetir.setImageResource(if (estado.optString("repetir") == "una") R.drawable.i_repetir_una else R.drawable.i_repetir)
        encender(repetir, estado.optString("repetir").isNotEmpty())
        gusta.poner(estado.optString("gusta"), estado.optString("cancion")) // apagado mientras no se sepa
        val suyos = Motor.comentariosDe(estado.optString("cancion"))
        comentarios.poner(suyos, estado)
        cuantos.text = suyos?.total?.let { if (it >= 1000) "${it / 1000}k" else if (it > 0) "$it" else "" }.orEmpty()
    }

    /** La portada de la que suena. Si ya entró al deslizar, no se toca; si no, sale de la oscuridad. */
    fun ponerPortada(imagen: Bitmap?, direccion: String) {
        actual = imagen to direccion
        if (pasando) return // aún es la de antes: se pone al llegar la nueva
        if (direccion == puesta) return
        puesta = direccion
        portada.setImageBitmap(imagen)
        sombra.alpha = .8f
        sombreada = -1f
        oscurecer()
    }
    private var actual: Pair<Bitmap?, String> = null to ""
    private var puesta = ""

    /** En pausa se apagan la portada y la onda. Al arrastrar la onda solo se apaga la portada, para verla bien. */
    private fun oscurecer() {
        val cuanto = if (arrastrando) .65f else if (suena) 0f else .4f
        if (cuanto == sombreada) return
        sombreada = cuanto
        sombra.animate().alpha(cuanto).setDuration(250).start()
        onda.iluminar(if (suena || arrastrando) 1f else .5f)
    }
    private var sombreada = -1f

    private val cancion get() = listOf(portada, letras, onda)

    /* ---------- Piezas ---------- */
    /** Llena la pantalla con la portada, que es cuadrada: lo que no cabe a lo ancho se va viendo según avanza la canción. */
    private class Fondo(contexto: Activity) : ImageView(contexto) {
        private var parte = 0f
        init { scaleType = ScaleType.MATRIX }

        fun mover(nueva: Float) { parte = nueva; colocar() }
        override fun setImageBitmap(imagen: Bitmap?) { super.setImageBitmap(imagen); colocar() }
        override fun onSizeChanged(ancho: Int, alto: Int, anchoAntes: Int, altoAntes: Int) { super.onSizeChanged(ancho, alto, anchoAntes, altoAntes); colocar() }

        private fun colocar() {
            val foto = drawable?.takeIf { it.intrinsicWidth > 0 } ?: return
            val escala = maxOf(width / foto.intrinsicWidth.toFloat(), height / foto.intrinsicHeight.toFloat())
            imageMatrix = Matrix().apply {
                setScale(escala, escala)
                postTranslate((width - foto.intrinsicWidth * escala) * parte, (height - foto.intrinsicHeight * escala) / 2)
            }
        }
    }

    private fun fila(alto: Int, vararg botones: View) = LinearLayout(pantalla).apply {
        for ((i, b) in botones.withIndex()) addView(b, LinearLayout.LayoutParams(0, dp(alto), 1f).apply { if (i > 0) marginStart = dp(10) })
    }

    private fun boton(icono: Int, nombre: Int, color: Int = Paleta.texto, alPulsar: () -> Unit) = ImageButton(pantalla).apply {
        setImageResource(icono)
        contentDescription = pantalla.getString(nombre)
        setBackgroundColor(0)
        setColorFilter(color)
        setOnClickListener { alPulsar() }
    }

    /** Encendido se ve de lejos: el botón entero toma el color de acento. */
    private fun encender(boton: ImageButton, si: Boolean) {
        boton.background = Dibujo.pulsable(if (si) Paleta.acento else 0, dp(22))
        boton.setColorFilter(if (si) Paleta.sobreAcento else Paleta.texto)
    }

    /** Texto sobre un fondo oscuro, para leerlo encima de cualquier portada. */
    private fun etiqueta(tamano: Float, color: Int) = TextView(pantalla).apply {
        textSize = tamano
        setTextColor(color)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
        setPadding(dp(10), dp(5), dp(10), dp(5))
        background = Dibujo.pulsable(ETIQUETA, dp(10))
    }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()

    private companion object {
        val ETIQUETA get() = (Paleta.fondo and 0xFFFFFF) or (0xD9 shl 24)
        val fotos = LruCache<String, Bitmap>(6)
        val pedidas = mutableSetOf<String>()
        val descargas: ExecutorService = Executors.newSingleThreadExecutor()
    }
}
