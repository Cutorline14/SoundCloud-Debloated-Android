package io.github.cutorline14.scdebloated

import android.app.Activity
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Outline
import android.os.Bundle
import android.text.TextUtils
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoView
import java.net.URL
import java.util.concurrent.Executors

/** La única pantalla: SoundCloud arriba y, debajo, la tarjeta con lo que suena y las secciones. */
class MainActivity : Activity(), Motor.Oyente {
    private lateinit var raiz: FrameLayout
    private lateinit var web: GeckoView
    private lateinit var reproductor: Reproductor
    private lateinit var ajustes: Ajustes
    private lateinit var fichaSonando: View
    private lateinit var portada: ImageView
    private lateinit var titulo: TextView
    private lateinit var artista: TextView
    private lateinit var botonPlay: ImageButton
    private lateinit var botonGusta: ImageButton
    private lateinit var progreso: ProgressBar
    private val secciones = mutableMapOf<String, Seccion>()
    private val ventanas = ArrayDeque<Ventana>()
    private val descargas = Executors.newSingleThreadExecutor()
    private var portadaPuesta = ""

    private class Ventana(val sesion: GeckoSession, val vista: View, val web: GeckoView)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Paleta.cargar(this)
        montarPantalla()
        Motor.oyente = this
        rutaDe(intent)?.let(Motor::ir)
        Motor.arrancar(this)
        web.setSession(Motor.sesion)
        alCambiar(Motor.estado)
        if (Paleta.reabrirAjustes) { Paleta.reabrirAjustes = false; ajustes.abrir(animado = false) }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        rutaDe(intent)?.let(Motor::ir)
    }

    override fun onStart() { super.onStart(); Motor.alVolver() }

    override fun onStop() { super.onStop(); Motor.alSalir() }

    override fun onDestroy() {
        if (Motor.oyente === this) Motor.oyente = null
        web.releaseSession()
        descargas.shutdown()
        super.onDestroy()
    }

    @Deprecated("Es lo que funciona igual en todos los Android desde el 10")
    @Suppress("DEPRECATION", "GestureBackNavigation")
    override fun onBackPressed() {
        when {
            ajustes.visibility == View.VISIBLE -> ajustes.cerrar()
            reproductor.visibility == View.VISIBLE -> reproductor.cerrar()
            Motor.estado.optBoolean("cola") -> Motor.orden("cerrar-cola")
            ventanas.isNotEmpty() -> alCerrarVentana(ventanas.last().sesion)
            Motor.estado.optBoolean("panel") -> Motor.orden("cerrar-panel")
            Motor.puedeVolver -> Motor.sesion.goBack()
            else -> moveTaskToBack(true) // sin cerrar, para que la música siga
        }
    }

    private fun rutaDe(intent: Intent?) = intent?.data?.takeIf { it.host == "soundcloud.com" }?.let {
        (it.encodedPath ?: "/") + (it.encodedQuery?.let { datos -> "?$datos" } ?: "")
    }

    /* ---------- Lo que cuenta el motor ---------- */
    override fun alCambiar(estado: JSONObject) {
        // Recién instalada, la primera Go+ puede sonar antes de que SoundCloud tenga ficha que enseñar
        val nombre = estado.optString("titulo").ifEmpty { if (estado.optBoolean("youtube")) "YouTube" else "" }
        fichaSonando.visibility = if (nombre.isEmpty()) View.GONE else View.VISIBLE
        titulo.text = nombre
        artista.text = estado.optString("artista")
        val suena = estado.optBoolean("suena")
        botonPlay.setImageResource(if (suena) R.drawable.i_pausa else R.drawable.i_play)
        botonPlay.contentDescription = getString(if (suena) R.string.pausar else R.string.reproducir)
        val gusta = estado.optString("gusta")
        botonGusta.visibility = if (gusta.isEmpty()) View.GONE else View.VISIBLE
        botonGusta.setColorFilter(if (gusta == "si") Paleta.acento else Paleta.suave)
        progreso.max = estado.optInt("duracion").coerceAtLeast(1)
        progreso.progress = estado.optInt("tiempo")
        ponerPortada(estado.optString("portada"))
        reproductor.alCambiar(estado)
        val ruta = estado.optString("ruta")
        for ((destino, seccion) in secciones) seccion.elegir(ruta == destino)
    }

    private fun ponerPortada(direccion: String) {
        if (direccion == portadaPuesta) return
        portadaPuesta = direccion
        portada.setImageDrawable(null)
        reproductor.ponerPortada(null)
        if (!direccion.startsWith("https://")) return
        descargas.execute {
            val imagen: Bitmap? = runCatching { URL(direccion).openStream().use(BitmapFactory::decodeStream) }.getOrNull()
            runOnUiThread { if (portadaPuesta == direccion && imagen != null) { portada.setImageBitmap(imagen); reproductor.ponerPortada(imagen) } }
        }
    }

    override fun alAvisar(texto: Int, version: String) =
        Toast.makeText(this, getString(texto, version), Toast.LENGTH_LONG).show()

    /* ---------- Ventanas encima: inicio de sesión y otras webs ---------- */
    override fun alAbrirVentana(ventana: GeckoSession) {
        val dentro = GeckoView(this).apply { coverUntilFirstPaint(Paleta.fondo); setSession(ventana) }
        val direccion = texto(14f, Paleta.suave).apply { setPadding(dp(16), 0, dp(8), 0) }
        ventana.navigationDelegate = ConDireccion(ventana.navigationDelegate!!) { direccion.text = it }
        val cabecera = LinearLayout(this).apply {
            gravity = Gravity.CENTER_VERTICAL
            addView(direccion, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
            addView(boton(R.drawable.i_cerrar, R.string.cerrar) { alCerrarVentana(ventana) }, LinearLayout.LayoutParams(dp(52), dp(52)))
        }
        val vista = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Paleta.fondo)
            isClickable = true
            addView(cabecera)
            addView(dentro, LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
        }
        raiz.addView(vista, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        ventanas.addLast(Ventana(ventana, vista, dentro))
    }

    override fun alCerrarVentana(ventana: GeckoSession) {
        val cual = ventanas.firstOrNull { it.sesion === ventana } ?: return
        ventanas.remove(cual)
        cual.web.releaseSession()
        raiz.removeView(cual.vista)
        ventana.close()
    }

    /** Enseña arriba en qué web estás: importante para no escribir una contraseña donde no toca. */
    private class ConDireccion(private val base: GeckoSession.NavigationDelegate, private val alCambiar: (String) -> Unit) :
        GeckoSession.NavigationDelegate by base {
        override fun onLocationChange(
            session: GeckoSession, url: String?,
            perms: MutableList<GeckoSession.PermissionDelegate.ContentPermission>, hasUserGesture: Boolean
        ) = alCambiar(url?.let { runCatching { URL(it).host }.getOrNull() }.orEmpty())
        override fun onCanGoBack(session: GeckoSession, canGoBack: Boolean) = base.onCanGoBack(session, canGoBack)
        override fun onLoadRequest(session: GeckoSession, request: GeckoSession.NavigationDelegate.LoadRequest) = base.onLoadRequest(session, request)
        override fun onNewSession(session: GeckoSession, uri: String) = base.onNewSession(session, uri)
    }

    /* ---------- Dibujo de la pantalla ---------- */
    private fun montarPantalla() {
        reproductor = Reproductor(this)
        ajustes = Ajustes(this)
        @Suppress("DEPRECATION") // en los Android nuevos las barras ya son transparentes
        window.run { statusBarColor = Paleta.fondo; navigationBarColor = Paleta.fondo }
        web = GeckoView(this).apply { coverUntilFirstPaint(Paleta.fondo) }
        val columna = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(web, LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
            addView(tarjeta(), LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { setMargins(dp(12), dp(6), dp(12), dp(8)) })
        }
        raiz = FrameLayout(this).apply {
            setBackgroundColor(Paleta.fondo)
            addView(columna, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
            addView(reproductor, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
            addView(ajustes, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        }
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { vista, bordes ->
            val libre = bordes.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            vista.setPadding(libre.left, libre.top, libre.right, libre.bottom)
            WindowInsetsCompat.CONSUMED
        }
        setContentView(raiz)
    }

    private fun tarjeta() = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        background = Dibujo.redondo(Paleta.tarjeta, dp(30))
        setPadding(dp(10), dp(8), dp(10), dp(8))
        fichaSonando = sonando()
        addView(fichaSonando)
        addView(barraSecciones(), LinearLayout.LayoutParams(MATCH_PARENT, dp(48)))
    }

    private fun sonando() = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        portada = ImageView(context).apply {
            scaleType = ImageView.ScaleType.CENTER_CROP
            setBackgroundColor(Paleta.fondo)
            clipToOutline = true
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, outline: Outline) = outline.setRoundRect(0, 0, view.width, view.height, dp(14).toFloat())
            }
        }
        titulo = texto(16f, Paleta.texto).apply { typeface = android.graphics.Typeface.DEFAULT_BOLD }
        artista = texto(13f, Paleta.suave)
        val letras = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(10), 0, dp(4), 0)
            addView(titulo)
            addView(artista)
        }
        botonPlay = boton(R.drawable.i_play, R.string.reproducir) { Motor.orden("play") }.apply {
            background = redondo(Paleta.acento, 18)
            setColorFilter(Paleta.sobreAcento)
        }
        botonGusta = boton(R.drawable.i_likes, R.string.me_gusta) { Motor.orden("gusta") }
        val fila = LinearLayout(context).apply {
            gravity = Gravity.CENTER_VERTICAL
            setOnClickListener { reproductor.abrir() }
            addView(portada, LinearLayout.LayoutParams(dp(50), dp(50)))
            addView(letras, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
            addView(boton(R.drawable.i_anterior, R.string.anterior) { Motor.orden("anterior") }, LinearLayout.LayoutParams(dp(42), dp(48)))
            addView(botonPlay, LinearLayout.LayoutParams(dp(50), dp(48)))
            addView(boton(R.drawable.i_siguiente, R.string.siguiente) { Motor.orden("siguiente") }, LinearLayout.LayoutParams(dp(42), dp(48)))
            addView(botonGusta, LinearLayout.LayoutParams(dp(42), dp(48)))
        }
        progreso = ProgressBar(context, null, android.R.attr.progressBarStyleHorizontal).apply { progressTintList = android.content.res.ColorStateList.valueOf(Paleta.acento) }
        addView(fila)
        addView(progreso, LinearLayout.LayoutParams(MATCH_PARENT, dp(10)).apply { setMargins(dp(6), dp(4), dp(6), dp(2)) })
    }

    private fun barraSecciones() = LinearLayout(this).apply {
        gravity = Gravity.CENTER
        val anadir = { seccion: Seccion -> addView(seccion, LinearLayout.LayoutParams(WRAP_CONTENT, dp(44)).apply { setMargins(dp(2), dp(2), dp(2), dp(2)) }) }
        for ((destino, icono, nombre) in listOf(
            Triple("/discover", R.drawable.i_inicio, R.string.inicio),
            Triple("/you/likes", R.drawable.i_likes, R.string.likes),
            Triple("/you/sets", R.drawable.i_listas, R.string.playlists)
        )) anadir(Seccion(icono, nombre) { Motor.ir(destino) }.also { secciones[destino] = it })
        anadir(Seccion(R.drawable.i_opciones, R.string.opciones) { ajustes.abrir() })
    }

    /** Un icono de la barra de abajo. La sección en la que estás lleva además su nombre. */
    private inner class Seccion(icono: Int, nombre: Int, alPulsar: () -> Unit) : LinearLayout(this@MainActivity) {
        private val dibujo = ImageView(context).apply { setImageResource(icono) }
        private val letras = texto(14f, Paleta.sobreAcento).apply {
            setText(nombre)
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setPadding(dp(8), 0, 0, 0)
        }

        init {
            gravity = Gravity.CENTER
            setPadding(dp(22), 0, dp(22), 0)
            contentDescription = getString(nombre)
            addView(dibujo, LayoutParams(dp(24), dp(24)))
            addView(letras)
            setOnClickListener { alPulsar() }
            elegir(false)
        }

        fun elegir(si: Boolean) {
            background = redondo(if (si) Paleta.acento else 0, 22)
            dibujo.setColorFilter(if (si) Paleta.sobreAcento else Paleta.suave)
            letras.visibility = if (si) View.VISIBLE else View.GONE
        }
    }

    private fun boton(icono: Int, nombre: Int, alPulsar: () -> Unit) = ImageButton(this).apply {
        setImageResource(icono)
        contentDescription = getString(nombre)
        setBackgroundColor(0)
        setColorFilter(Paleta.texto)
        setOnClickListener { alPulsar() }
    }

    private fun texto(tamano: Float, color: Int) = TextView(this).apply {
        textSize = tamano
        setTextColor(color)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private fun redondo(color: Int, radio: Int) = Dibujo.pulsable(color, dp(radio))

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()
}
