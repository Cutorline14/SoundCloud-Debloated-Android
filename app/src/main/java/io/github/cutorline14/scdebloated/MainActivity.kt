package io.github.cutorline14.scdebloated

import android.app.Activity
import android.app.PictureInPictureParams
import android.content.Intent
import android.content.res.ColorStateList
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Outline
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.text.InputType
import android.text.TextUtils
import android.util.Rational
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.widget.EditText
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

private const val INICIO = "/discover"
private const val BUSCAR = "/search"
private const val BIBLIOTECA = "/you/likes"

/** La única pantalla: título o buscador arriba, SoundCloud en medio, lo que suena y las secciones abajo. */
class MainActivity : Activity(), Motor.Oyente {
    private lateinit var raiz: FrameLayout
    private lateinit var web: GeckoView
    private lateinit var arriba: View
    private lateinit var abajo: View
    private lateinit var reproductor: Reproductor
    private lateinit var ajustes: Ajustes
    private lateinit var bienvenida: Bienvenida
    private lateinit var volver: ImageButton
    private lateinit var seccionActual: TextView
    private lateinit var buscador: EditText
    private lateinit var fichaSonando: View
    private lateinit var portada: ImageView
    private lateinit var titulo: TextView
    private lateinit var artista: TextView
    private lateinit var botonPlay: ImageButton
    private lateinit var botonGusta: ImageButton
    private lateinit var progreso: ProgressBar
    private lateinit var portadaVentanita: ImageView
    private val secciones = mutableMapOf<String, Seccion>()
    private val ventanas = ArrayDeque<Ventana>()
    private val descargas = Executors.newSingleThreadExecutor()
    private var portadaPuesta = ""
    private var ruta = ""
    private var sinCuenta = false
    private var entrandoHasta = 0L
    private var enVentanita = false
    private var ventanitaLista: Boolean? = null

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
            ventanas.isNotEmpty() -> alCerrarVentana(ventanas.last().sesion)
            ajustes.visibility == View.VISIBLE -> ajustes.cerrar()
            reproductor.visibility == View.VISIBLE -> reproductor.cerrar()
            Motor.estado.optBoolean("cola") -> Motor.orden("cerrar-cola")
            Motor.estado.optBoolean("panel") -> Motor.orden("cerrar-panel")
            enRaiz() && ruta != INICIO && bienvenida.visibility != View.VISIBLE -> Motor.ir(INICIO)
            !enRaiz() && Motor.puedeVolver -> Motor.sesion.goBack()
            else -> moveTaskToBack(true) // sin cerrar, para que la música siga
        }
    }

    private fun rutaDe(intent: Intent?) = intent?.data?.takeIf { it.host == "soundcloud.com" }?.let {
        (it.encodedPath ?: "/") + (it.encodedQuery?.let { datos -> "?$datos" } ?: "")
    }

    /* ---------- Ventanita: YouTube sigue a la vista al salir de la app ---------- */
    override fun onUserLeaveHint() {
        super.onUserLeaveHint()
        if (Build.VERSION.SDK_INT < 31 && suenaYoutube()) runCatching { enterPictureInPictureMode(comoVentanita()) }
    }

    private fun suenaYoutube() = Motor.suena && Motor.estado.optBoolean("youtube")

    private fun comoVentanita() = PictureInPictureParams.Builder().setAspectRatio(Rational(1, 1)).apply {
        if (Build.VERSION.SDK_INT >= 31) setAutoEnterEnabled(suenaYoutube())
    }.build()

    override fun onPictureInPictureModeChanged(dentro: Boolean, config: Configuration) {
        super.onPictureInPictureModeChanged(dentro, config)
        enVentanita = dentro
        Motor.orden(if (dentro) "pip" else "sin-pip")
        if (dentro) { reproductor.visibility = View.GONE; ajustes.visibility = View.GONE }
        alCambiar(Motor.estado)
    }

    /* ---------- Lo que cuenta el motor ---------- */
    override fun alCambiar(estado: JSONObject) {
        ruta = estado.optString("ruta")
        revisarSesion(estado)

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
        pintarArriba()

        for (parte in listOf(arriba, abajo)) parte.visibility = if (enVentanita) View.GONE else View.VISIBLE
        portadaVentanita.visibility = if (enVentanita && !estado.optBoolean("youtube")) View.VISIBLE else View.GONE
        if (Build.VERSION.SDK_INT >= 31 && ventanitaLista != suenaYoutube()) {
            ventanitaLista = suenaYoutube()
            runCatching { setPictureInPictureParams(comoVentanita()) }
        }
    }

    private fun entrar() {
        entrandoHasta = System.currentTimeMillis() + 10_000 // mientras se abre, se ve la espera
        Motor.orden("entrar")
        alCambiar(Motor.estado)
    }

    /** Sin sesión solo se ve la bienvenida o la página de entrar, nunca la web a medias. */
    private fun revisarSesion(estado: JSONObject) {
        val sesion = estado.optString("sesion")
        val entrando = estado.optBoolean("entrando")
        if (entrando) entrandoHasta = 0
        if (entrando && sinCuenta) Motor.orden("sin-cuenta") // la página se ha recargado
        val esperando = System.currentTimeMillis() < entrandoHasta
        val fuera = sesion == "no" && !sinCuenta
        bienvenida.cargando(sesion.isEmpty() || esperando)
        bienvenida.visibility = if ((sesion.isEmpty() && !sinCuenta && !sesionVista) || (fuera && !entrando)) View.VISIBLE else View.GONE
        if (sesion.isNotEmpty()) sesionVista = true
        val solo = fuera || bienvenida.visibility == View.VISIBLE
        arriba.alpha = if (solo) 0f else 1f
        abajo.alpha = if (solo) 0f else 1f
    }

    private fun ponerPortada(direccion: String) {
        if (direccion == portadaPuesta) return
        portadaPuesta = direccion
        if (!direccion.startsWith("https://")) { alTenerPortada(null); return }
        descargas.execute {
            val imagen: Bitmap? = runCatching { URL(direccion).openStream().use(BitmapFactory::decodeStream) }.getOrNull()
            runOnUiThread { if (portadaPuesta == direccion) alTenerPortada(imagen) }
        }
    }

    private fun alTenerPortada(imagen: Bitmap?) {
        portada.setImageBitmap(imagen)
        portadaVentanita.setImageBitmap(imagen)
        reproductor.ponerPortada(imagen)
    }

    override fun alAvisar(texto: Int, version: String) =
        Toast.makeText(this, getString(texto, version), Toast.LENGTH_LONG).show()

    /* ---------- Barra de arriba ---------- */
    private fun enRaiz() = ruta.isEmpty() || ruta == "/" || ruta == INICIO || ruta.startsWith("/you/") || ruta.startsWith(BUSCAR)

    private fun pintarArriba() {
        val buscando = ruta.startsWith(BUSCAR)
        volver.visibility = if (enRaiz()) View.GONE else View.VISIBLE
        buscador.visibility = if (buscando) View.VISIBLE else View.GONE
        seccionActual.visibility = if (buscando) View.GONE else View.VISIBLE
        seccionActual.text = when {
            ruta.startsWith("/you/") -> getString(R.string.biblioteca)
            enRaiz() -> getString(R.string.inicio)
            else -> ""
        }
        for ((destino, seccion) in secciones) seccion.elegir(when (destino) {
            INICIO -> ruta == INICIO || ruta == "/"
            BUSCAR -> buscando
            else -> ruta.startsWith("/you/")
        })
    }

    private fun barraDeArriba() = LinearLayout(this).apply {
        gravity = Gravity.CENTER_VERTICAL
        setPadding(dp(8), dp(4), dp(16), dp(4))
        volver = boton(R.drawable.i_volver, R.string.volver) { Motor.sesion.goBack() }
        seccionActual = texto(26f, Paleta.texto).apply { typeface = Typeface.DEFAULT_BOLD; setPadding(dp(8), 0, 0, 0) }
        buscador = EditText(context).apply {
            hint = getString(R.string.buscar_que)
            textSize = 16f
            setTextColor(Paleta.texto)
            setHintTextColor(Paleta.suave)
            inputType = InputType.TYPE_CLASS_TEXT
            imeOptions = EditorInfo.IME_ACTION_SEARCH or EditorInfo.IME_FLAG_NO_EXTRACT_UI
            background = Dibujo.redondo(Paleta.tarjeta, dp(24))
            setPadding(dp(18), 0, dp(18), 0)
            val lupa = getDrawable(R.drawable.i_buscar)!!.mutate().apply { setTint(Paleta.suave) }
            setCompoundDrawablesRelativeWithIntrinsicBounds(lupa, null, null, null)
            compoundDrawablePadding = dp(12)
            setOnEditorActionListener { _, _, _ ->
                val que = text.toString().trim()
                if (que.isNotEmpty()) {
                    Motor.ir("$BUSCAR/sounds?q=${Uri.encode(que)}")
                    getSystemService(InputMethodManager::class.java).hideSoftInputFromWindow(windowToken, 0)
                    clearFocus()
                }
                true
            }
        }
        addView(volver, LinearLayout.LayoutParams(dp(48), dp(48)))
        addView(seccionActual, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
        addView(buscador, LinearLayout.LayoutParams(0, dp(48), 1f))
    }

    private fun abrirBuscador() {
        if (!ruta.startsWith(BUSCAR)) Motor.ir(BUSCAR)
        ruta = BUSCAR
        pintarArriba()
        buscador.requestFocus()
        buscador.selectAll()
        getSystemService(InputMethodManager::class.java).showSoftInput(buscador, InputMethodManager.SHOW_IMPLICIT)
    }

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
        @Suppress("DEPRECATION") // en los Android nuevos las barras ya son transparentes
        window.run { statusBarColor = Paleta.fondo; navigationBarColor = Paleta.fondo }
        reproductor = Reproductor(this)
        ajustes = Ajustes(this, alEntrar = { sinCuenta = false; entrar() })
        bienvenida = Bienvenida(this,
            alEntrar = ::entrar,
            alSeguirSinCuenta = { sinCuenta = true; Motor.orden("sin-cuenta"); alCambiar(Motor.estado) })
        web = GeckoView(this).apply { coverUntilFirstPaint(Paleta.fondo) }
        arriba = barraDeArriba()
        abajo = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            fichaSonando = sonando()
            addView(fichaSonando, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { setMargins(dp(10), dp(6), dp(10), dp(4)) })
            addView(barraSecciones(), LinearLayout.LayoutParams(MATCH_PARENT, dp(64)))
        }
        portadaVentanita = ImageView(this).apply { scaleType = ImageView.ScaleType.CENTER_CROP; setBackgroundColor(Paleta.fondo); visibility = View.GONE }
        val columna = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(arriba, LinearLayout.LayoutParams(MATCH_PARENT, dp(60)))
            addView(web, LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
            addView(abajo)
        }
        raiz = FrameLayout(this).apply {
            setBackgroundColor(Paleta.fondo)
            for (capa in listOf(columna, reproductor, ajustes, bienvenida, portadaVentanita)) addView(capa, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        }
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { vista, bordes ->
            val libre = bordes.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            vista.setPadding(libre.left, libre.top, libre.right, libre.bottom)
            WindowInsetsCompat.CONSUMED
        }
        setContentView(raiz)
    }

    /** Lo que suena, en pequeño. Se toca para abrirlo en grande y se desliza para cambiar de canción. */
    private fun sonando() = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        background = Dibujo.pulsable(Paleta.tarjeta, dp(18))
        clipToOutline = true
        portada = ImageView(context).apply {
            scaleType = ImageView.ScaleType.CENTER_CROP
            setBackgroundColor(Paleta.fondo)
            clipToOutline = true
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, outline: Outline) = outline.setRoundRect(0, 0, view.width, view.height, dp(10).toFloat())
            }
        }
        titulo = texto(15f, Paleta.texto).apply { typeface = Typeface.DEFAULT_BOLD }
        artista = texto(13f, Paleta.suave)
        val letras = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(12), 0, dp(4), 0)
            addView(titulo)
            addView(artista)
        }
        val ficha = LinearLayout(context).apply {
            gravity = Gravity.CENTER_VERTICAL
            addView(portada, LinearLayout.LayoutParams(dp(44), dp(44)))
            addView(letras, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
        }
        botonGusta = boton(R.drawable.i_likes, R.string.me_gusta) { Motor.orden("gusta") }
        botonPlay = boton(R.drawable.i_play, R.string.reproducir) { Motor.orden("play") }
        val fila = LinearLayout(context).apply {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(8), dp(8), dp(6), dp(6))
            addView(ficha, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
            addView(botonGusta, LinearLayout.LayoutParams(dp(46), dp(46)))
            addView(botonPlay, LinearLayout.LayoutParams(dp(46), dp(46)))
        }
        progreso = ProgressBar(context, null, android.R.attr.progressBarStyleHorizontal).apply {
            progressTintList = ColorStateList.valueOf(Paleta.acento)
            progressDrawable = progressDrawable.mutate()
        }
        addView(fila)
        addView(progreso, LinearLayout.LayoutParams(MATCH_PARENT, dp(3)).apply { setMargins(dp(14), 0, dp(14), dp(2)) })
        Deslizar(this, ficha, alTocar = { reproductor.abrir() })
    }

    private fun barraSecciones() = LinearLayout(this).apply {
        val anadir = { seccion: Seccion -> addView(seccion, LinearLayout.LayoutParams(0, MATCH_PARENT, 1f)) }
        anadir(Seccion(R.drawable.i_inicio, R.string.inicio) { Motor.ir(INICIO) }.also { secciones[INICIO] = it })
        anadir(Seccion(R.drawable.i_buscar, R.string.buscar) { abrirBuscador() }.also { secciones[BUSCAR] = it })
        anadir(Seccion(R.drawable.i_biblioteca, R.string.biblioteca) { Motor.ir(BIBLIOTECA) }.also { secciones[BIBLIOTECA] = it })
        anadir(Seccion(R.drawable.i_opciones, R.string.opciones) { ajustes.abrir() })
    }

    /** Un botón de la barra de abajo, con su nombre. La sección en la que estás va resaltada. */
    private inner class Seccion(icono: Int, nombre: Int, alPulsar: () -> Unit) : LinearLayout(this@MainActivity) {
        private val dibujo = ImageView(context).apply { setImageResource(icono); scaleType = ImageView.ScaleType.CENTER }
        private val letras = texto(12f, Paleta.suave).apply { setText(nombre); gravity = Gravity.CENTER }

        init {
            orientation = VERTICAL
            gravity = Gravity.CENTER
            contentDescription = getString(nombre)
            addView(dibujo, LayoutParams(dp(58), dp(30)))
            addView(letras, LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(3) })
            setOnClickListener { alPulsar() }
            elegir(false)
        }

        fun elegir(si: Boolean) {
            dibujo.background = Dibujo.redondo(if (si) Paleta.acento else 0, dp(15))
            dibujo.setColorFilter(if (si) Paleta.sobreAcento else Paleta.suave)
            letras.setTextColor(if (si) Paleta.texto else Paleta.suave)
        }
    }

    private fun boton(icono: Int, nombre: Int, alPulsar: () -> Unit) = ImageButton(this).apply {
        setImageResource(icono)
        contentDescription = getString(nombre)
        background = Dibujo.pulsable(0, dp(24))
        setColorFilter(Paleta.texto)
        setOnClickListener { alPulsar() }
    }

    private fun texto(tamano: Float, color: Int) = TextView(this).apply {
        textSize = tamano
        setTextColor(color)
        maxLines = 1
        ellipsize = TextUtils.TruncateAt.END
    }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()

    private companion object {
        var sesionVista = false // ya se sabe si hay sesión: al rehacer la pantalla no vuelve la bienvenida
    }
}
