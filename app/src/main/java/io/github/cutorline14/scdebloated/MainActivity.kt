package io.github.cutorline14.scdebloated

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.res.ColorStateList
import android.graphics.Bitmap
import android.graphics.Outline
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.SystemClock
import android.provider.DocumentsContract
import android.text.Editable
import android.text.InputType
import android.text.TextUtils
import android.text.TextWatcher
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.view.WindowManager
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
import android.window.OnBackInvokedDispatcher
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoView
import java.net.URL
import java.util.concurrent.Executors

private const val INICIO = "/discover"
private const val BUSCAR = "/search"
private const val BIBLIOTECA = "/you/likes"
private const val LOCAL = "local"
private const val PEDIR_CARPETA = 1

/** La única pantalla: título o buscador arriba, SoundCloud en medio, lo que suena y las secciones abajo. */
class MainActivity : Activity(), Motor.Oyente {
    private lateinit var raiz: FrameLayout
    private lateinit var web: GeckoView
    private lateinit var espera: View // tapa la web mientras se cambia de sección
    private lateinit var arriba: View
    private lateinit var abajo: View
    private lateinit var reproductor: Reproductor
    private lateinit var ajustes: Ajustes
    private lateinit var bienvenida: Bienvenida
    private lateinit var hoja: Hoja
    private var local: SeccionLocal? = null // la música del móvil, si está activada
    private var enLocal = false
    private var rutaAlEntrar = ""
    private var enPanel = false // las opciones del script, que están en la web pero son parte de las de la app
    private var porDondeIba = 0
    private lateinit var volver: ImageButton
    private lateinit var seccionActual: TextView
    private lateinit var buscador: EditText
    private lateinit var cajaBuscar: View // la caja con su botón de borrar
    private lateinit var borrarTexto: View
    private lateinit var buscar: SeccionBuscar
    private var busca = "" // lo que está buscado ahora
    private var ultimaBusqueda = "" // para volver a ella desde otra sección
    private val escribiendo get() = buscador.hasFocus()
    private lateinit var fichaSonando: View
    private lateinit var portada: ImageView
    private lateinit var titulo: TextView
    private lateinit var artista: TextView
    private lateinit var botonPlay: ImageButton
    private lateinit var botonGusta: Corazon
    private lateinit var progreso: ProgressBar
    private lateinit var paso: PasoDeTarjeta
    private val secciones = mutableMapOf<String, Seccion>()
    private lateinit var opciones: Seccion
    private val ventanas = ArrayDeque<Ventana>()
    private val descargas = Executors.newSingleThreadExecutor()
    private var portadaPuesta = ""
    private var ruta = ""
    private var borde = Insets.NONE // lo que ocupan las barras de Android y el teclado
    private var destino = "" // la sección a la que se está yendo
    private var destinoHasta = 0L
    private var entrandoHasta = 0L
    private var saliendoHasta = 0L

    private class Ventana(val sesion: GeckoSession, val vista: View, val web: GeckoView)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Paleta.cargar(this)
        Local.preparar(this)
        web = GeckoView(this)
        montarPantalla()
        escucharAtras()
        Motor.oyente = this
        rutaDe(intent)?.let(Motor::ir)
        Motor.arrancar(this)
        web.setSession(Motor.sesion)
        alCambiar(Motor.estado)
        if (savedInstanceState == null) Actualizador.buscar(applicationContext) { Actualizador.nueva?.let { Toast.makeText(this, getString(R.string.hay_version, it.version), Toast.LENGTH_LONG).show() } }
        if (Paleta.reabrirAjustes) { Paleta.reabrirAjustes = false; ajustes.abrir(animado = false) }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        if (EN_EMULADOR && intent.getBooleanExtra("sin_cuenta", false)) { sinCuenta = true; Motor.orden("sin-cuenta"); alCambiar(Motor.estado) }
        if (EN_EMULADOR && intent.getBooleanExtra("salir", false)) salir()
        rutaDe(intent)?.let(Motor::ir)
    }

    // Al cambiar de idioma la pantalla se rehace, pero no has salido: la música no se toca
    override fun onStart() { super.onStart(); Motor.alVolver() }

    override fun onResume() { super.onResume(); Motor.tapada = false; Actualizador.alVolver(this) }

    override fun onPause() { super.onPause(); Motor.tapada = true }

    override fun onStop() { super.onStop(); if (!isChangingConfigurations) Motor.alSalir() }

    override fun attachBaseContext(base: Context) = super.attachBaseContext(Idioma.envolver(base))

    override fun onDestroy() {
        if (Motor.oyente === this) Motor.oyente = null
        web.releaseSession()
        descargas.shutdown()
        super.onDestroy()
    }

    /* ---------- Atrás: el botón y el gesto de Android ---------- */
    // Desde Android 13 se avisa por aquí; en los anteriores, por onBackPressed
    private fun escucharAtras() {
        if (Build.VERSION.SDK_INT >= 33) onBackInvokedDispatcher.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, ::atras)
    }

    @Deprecated("Solo se usa hasta Android 12")
    @Suppress("DEPRECATION", "GestureBackNavigation")
    override fun onBackPressed() = atras()

    /** Cierra lo que esté encima; si no hay nada, vuelve a la página anterior. Solo sale desde Inicio. */
    private fun atras() {
        when {
            ventanas.isNotEmpty() -> alCerrarVentana(ventanas.last().sesion)
            foto != null -> cerrarFoto()
            hoja.visibility == View.VISIBLE -> hoja.cerrar()
            ajustes.visibility == View.VISIBLE -> ajustes.cerrar()
            reproductor.visibility == View.VISIBLE -> reproductor.atras()
            bienvenida.visibility == View.VISIBLE -> moveTaskToBack(true)
            enLocal -> { enLocal = false; pintarArriba() }
            escribiendo -> { buscador.setText(busca); soltarBuscador() }
            Motor.estado.optBoolean("ventana") -> Motor.orden("cerrar-ventana")
            Motor.estado.optBoolean("panel") -> Motor.orden("cerrar-panel")
            ruta.isEmpty() || ruta == "/" || ruta == INICIO -> moveTaskToBack(true) // sin cerrar, para que la música siga
            else -> paginaAnterior()
        }
    }

    private fun paginaAnterior() = if (enPanel) Motor.orden("cerrar-panel") else if (escribiendo) atras() else if (ruta.startsWith(BUSCAR) && busca.isNotEmpty()) irASeccion(BUSCAR) else if (!enRaiz() && Motor.puedeVolver) Motor.sesion.goBack() else irASeccion(INICIO)

    private fun rutaDe(intent: Intent?) = intent?.data?.takeIf { it.host == "soundcloud.com" }?.let {
        (it.encodedPath ?: "/") + (it.encodedQuery?.let { datos -> "?$datos" } ?: "")
    }

    /* ---------- Lo que cuenta el motor ---------- */
    override fun alCambiar(estado: JSONObject) {
        // Lo que has pedido manda hasta que la web llega: así no se mezclan dos secciones si tocas rápido
        ruta = estado.optString("ruta")
        val buscado = estado.optString("busca")
        if (((ruta == destino || (destino == "/settings" && ruta.startsWith(destino))) && buscado == busca && estado.optBoolean("pintada")) || SystemClock.elapsedRealtime() > destinoHasta) destino = "" else if (destino.isNotEmpty()) ruta = destino
        if (destino.isEmpty()) {
            if (ruta.startsWith(BUSCAR) && buscado != busca && !escribiendo) buscador.setText(buscado) // has vuelto a otra búsqueda
            busca = buscado
        }
        if (busca.isNotEmpty()) ultimaBusqueda = "$ruta?q=${Uri.encode(busca)}"
        espera.visibility = if (destino.isEmpty()) View.GONE else View.VISIBLE
        revisarSesion(estado)
        // Si cambias el idioma en la propia web, la app te sigue
        val idioma = estado.optString("idioma")
        if (idioma == Motor.idiomaPedido) Motor.idiomaPedido = ""
        if (Motor.idiomaPedido.isEmpty() && Idioma.elegido(this).isNotEmpty() && idioma != Idioma.elegido(this) && Idioma.TODOS.any { it.first == idioma }) { Idioma.elegir(this, idioma); recreate(); return }

        // Recién instalada, la primera Go+ puede sonar antes de que SoundCloud tenga ficha que enseñar
        val nombre = estado.optString("titulo").ifEmpty { if (estado.optBoolean("youtube")) "YouTube" else "" }
        fichaSonando.visibility = if (nombre.isEmpty()) View.GONE else View.VISIBLE
        if (titulo.text.toString() != nombre) paso.llegar()
        titulo.text = nombre
        artista.text = estado.optString("artista")
        val suena = estado.optBoolean("suena")
        Dibujo.playOPausa(botonPlay, suena)
        seguirALaVista(estado.optBoolean("youtube"), suena)
        val gusta = estado.optString("gusta")
        botonGusta.visibility = if (gusta.isEmpty()) View.GONE else View.VISIBLE
        botonGusta.poner(gusta, estado.optString("cancion"))
        progreso.max = estado.optInt("duracion").coerceAtLeast(1)
        progreso.progress = estado.optInt("tiempo")
        ponerPortada(estado.optString("portada"))
        reproductor.alCambiar(estado)
        revisarPanel(estado.optBoolean("panel"))
        pintarArriba()
    }

    /** Al abrirse el panel se quitan de delante las opciones de la app, y al cerrarse vuelven por donde ibas. */
    private fun revisarPanel(abierto: Boolean) {
        if (abierto == enPanel || (abierto && SystemClock.elapsedRealtime() < sinPanelHasta)) return
        enPanel = abierto
        if (abierto) { porDondeIba = ajustes.posicion; ajustes.visibility = View.GONE } else ajustes.abrir(animado = false, porDondeIba)
    }

    /** Te vas a otra sección con el panel abierto: se cierra sin volver a las opciones. */
    private fun dejarPanel() {
        if (!enPanel) return
        enPanel = false
        sinPanelHasta = SystemClock.elapsedRealtime() + 1500 // la web aún puede decir que está abierto
        Motor.orden("cerrar-panel")
    }
    private var sinPanelHasta = 0L

    /**
     * YouTube solo puede sonar con la app a la vista: mientras suena, la pantalla no se apaga sola.
     */
    private fun seguirALaVista(youtube: Boolean, suena: Boolean) {
        if (youtube && suena) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    private fun entrar() {
        entrandoHasta = System.currentTimeMillis() + 10_000 // mientras se abre, se ve la espera
        Motor.orden("entrar")
        alCambiar(Motor.estado)
    }

    /** Cierra la sesión. La bienvenida tapa la web desde ya. */
    private fun salir() {
        sinCuenta = false
        sesionVista = false
        saliendoHasta = System.currentTimeMillis() + 3000
        enLocal = false
        if (reproductor.visibility == View.VISIBLE) reproductor.cerrar()
        Motor.salir()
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
        val preparando = !estado.optBoolean("listo") && !sinCuenta // cargando las secciones por primera vez
        val saliendo = System.currentTimeMillis() < saliendoHasta
        val lista = sesion.isNotEmpty() && !fuera && !entrando && !preparando
        if (lista && estreno == Estreno.PENDIENTE) estrenar(conSesion = sesion == "si")
        val estrenando = estreno == Estreno.CARGANDO || estreno == Estreno.CARGADO
        bienvenida.ensenar(when {
            estreno == Estreno.CARGADO -> Bienvenida.Paso.CONTINUAR
            saliendo || estrenando || sesion.isEmpty() || esperando || (preparando && !fuera) -> Bienvenida.Paso.CARGANDO
            else -> Bienvenida.Paso.ENTRAR
        })
        bienvenida.visibility = if (saliendo || estrenando || (sesion.isEmpty() && !sinCuenta && !sesionVista) || (preparando && !entrando) || (fuera && !entrando)) View.VISIBLE else View.GONE
        if (sesion.isNotEmpty()) sesionVista = true
        val solo = fuera || bienvenida.visibility == View.VISIBLE
        arriba.alpha = if (solo) 0f else 1f
        abajo.alpha = if (solo) 0f else 1f
    }

    /* ---------- La primera vez ---------- */
    // Recién instalada, Inicio carga mal, y bien si llegas desde otra sección. Con el logo delante se abren todas y se
    // acaba en Inicio: cuando sale «Continuar», ya está todo cargado.
    private enum class Estreno { PENDIENTE, CARGANDO, CARGADO, HECHO }
    private val estreno get() = pasoEstreno ?: (if (getPreferences(MODE_PRIVATE).getBoolean("estrenada", false) ||
        packageManager.getPackageInfo(packageName, 0).run { firstInstallTime != lastUpdateTime } // ya la tenías de antes
    ) Estreno.HECHO else Estreno.PENDIENTE).also { pasoEstreno = it }
    private var pasoEstreno: Estreno? = null

    private fun estrenar(conSesion: Boolean) {
        pasoEstreno = Estreno.CARGANDO
        visitar(listOfNotNull(BIBLIOTECA.takeIf { conSesion }, BUSCAR, INICIO))
    }

    /** Abre las secciones una a una, y pasa a la siguiente cuando se ve o si tarda demasiado. */
    private fun visitar(quedan: List<String>) {
        val cual = quedan.firstOrNull()
        if (cual == null) { pasoEstreno = Estreno.CARGADO; alCambiar(Motor.estado); return }
        Motor.ir(cual)
        val limite = SystemClock.elapsedRealtime() + 10_000
        val mirar = object : Runnable {
            override fun run() {
                if (isDestroyed) return // la pantalla nueva empieza otra vez
                val vista = Motor.estado.optString("ruta") == cual && Motor.estado.optBoolean("pintada")
                if (vista || SystemClock.elapsedRealtime() > limite) visitar(quedan.drop(1)) else raiz.postDelayed(this, 300)
            }
        }
        raiz.postDelayed(mirar, 1500)
    }

    private fun acabarEstreno() {
        getPreferences(MODE_PRIVATE).edit().putBoolean("estrenada", true).apply()
        pasoEstreno = Estreno.HECHO
        alCambiar(Motor.estado)
    }

    private fun ponerPortada(direccion: String) {
        if (direccion == portadaPuesta) return
        portadaPuesta = direccion
        if (!Portadas.sirve(direccion)) { alTenerPortada(null); return }
        descargas.execute {
            val imagen = Portadas.cargar(this, direccion)
            runOnUiThread { if (portadaPuesta == direccion) alTenerPortada(imagen) }
        }
    }

    private fun alTenerPortada(imagen: Bitmap?) {
        portada.setImageBitmap(imagen)
        reproductor.ponerPortada(imagen, portadaPuesta)
    }

    /** Lo que suena, con los mismos datos que manda la web al abrir el menú de una fila. */
    private fun cancionActual() = JSONObject().apply {
        for ((dato, origen) in listOf("titulo" to "titulo", "artista" to "artista", "autor" to "autor", "ruta" to "cancion")) put(dato, Motor.estado.optString(origen))
        put("youtube", Motor.estado.optBoolean("youtube"))
    }

    override fun alPedirMenu(cancion: JSONObject) = hoja.abrir(cancion, deFila = true)

    /** Se va a abrir una página de la web: la lista del móvil se quita de delante. */
    override fun alIr(ruta: String) {
        val cual = Uri.parse(ruta).path.orEmpty()
        if (cual != this.ruta && cual != destino) esperar(cual)
        if (enLocal) { enLocal = false; pintarArriba() }
    }

    /** Se tapa lo de antes hasta que llega lo que has pedido: nunca se ve la página de la que vienes. */
    private fun esperar(cual: String) {
        dejarPanel()
        destino = cual
        destinoHasta = SystemClock.elapsedRealtime() + 5000
        espera.visibility = View.VISIBLE
        raiz.postDelayed({ if (destino.isNotEmpty()) alCambiar(Motor.estado) }, 5100) // por si la web no contesta
        ruta = cual
        pintarArriba()
    }

    override fun alPedirCancion() = reproductor.abrir()

    override fun alHacer(que: String, bien: Boolean) = reproductor.comentarios.alHacer(que, bien)

    override fun alAvisar(texto: Int, version: String) =
        Toast.makeText(this, getString(texto, version), Toast.LENGTH_LONG).show()

    /* ---------- Barra de arriba ---------- */
    private fun enRaiz() = ruta.isEmpty() || ruta == "/" || ruta == INICIO || ruta.startsWith("/you/") || ruta.startsWith(BUSCAR)

    private fun pintarArriba() {
        opciones.elegir(enPanel)
        if (enPanel) {
            volver.visibility = View.VISIBLE
            for (vista in listOf(cajaBuscar, buscar, espera)) vista.visibility = View.GONE
            local?.visibility = View.GONE
            seccionActual.visibility = View.VISIBLE
            seccionActual.setText(R.string.opciones)
            for (seccion in secciones.values) seccion.elegir(false)
            return
        }
        if (enLocal && ruta != rutaAlEntrar) enLocal = false // te has ido a otra página
        local?.visibility = if (enLocal) View.VISIBLE else View.GONE
        if (enLocal) {
            volver.visibility = View.GONE
            cajaBuscar.visibility = View.GONE
            buscar.visibility = View.GONE
            seccionActual.visibility = View.VISIBLE
            seccionActual.setText(R.string.en_el_movil)
            for ((cual, seccion) in secciones) seccion.elegir(cual == LOCAL)
            return
        }
        val buscando = ruta.startsWith(BUSCAR)
        volver.visibility = if (if (buscando) escribiendo || busca.isNotEmpty() else !enRaiz()) View.VISIBLE else View.GONE
        cajaBuscar.visibility = if (buscando) View.VISIBLE else View.GONE
        borrarTexto.visibility = if (buscador.text.isEmpty()) View.GONE else View.VISIBLE
        if (buscando) buscar.ensenar(buscador.text.toString(), escribiendo, busca.isNotEmpty()) else buscar.visibility = View.GONE
        seccionActual.visibility = if (buscando) View.GONE else View.VISIBLE
        seccionActual.text = when {
            ruta.startsWith("/you/") -> getString(R.string.biblioteca)
            enRaiz() -> getString(R.string.inicio)
            ruta.startsWith("/settings") -> getString(R.string.cuenta)
            else -> ""
        }
        for ((destino, seccion) in secciones) seccion.elegir(when (destino) {
            INICIO -> ruta == INICIO || ruta == "/"
            BUSCAR -> buscando
            BIBLIOTECA -> ruta.startsWith("/you/")
            else -> false // Local solo se enciende estando dentro
        })
    }

    /** Cambia los colores sin cerrar nada: la web, y lo que suena en ella, sigue siendo la misma. */
    private fun repintar() {
        val abierto = ajustes.posicion
        portadaPuesta = ""
        secciones.clear()
        montarPantalla()
        alCambiar(Motor.estado)
        Servicio.repintar()
        ajustes.abrir(animado = false, abierto)
    }

    private fun barraDeArriba() = LinearLayout(this).apply {
        gravity = Gravity.CENTER_VERTICAL
        setPadding(dp(8), dp(4), dp(16), dp(4))
        volver = boton(R.drawable.i_volver, R.string.volver) { paginaAnterior() }
        seccionActual = texto(26f, Paleta.texto).apply { typeface = Typeface.DEFAULT_BOLD; setPadding(dp(8), 0, 0, 0) }
        buscador = EditText(context).apply {
            hint = getString(R.string.buscar_que)
            textSize = 16f
            setTextColor(Paleta.texto)
            setHintTextColor(Paleta.suave)
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS // propone SoundCloud, no el teclado
            imeOptions = EditorInfo.IME_ACTION_SEARCH or EditorInfo.IME_FLAG_NO_EXTRACT_UI
            background = Dibujo.redondo(Paleta.tarjeta, dp(24))
            setPadding(dp(18), 0, dp(48), 0)
            val lupa = getDrawable(R.drawable.i_buscar)!!.mutate().apply { setTint(Paleta.suave) }
            setCompoundDrawablesRelativeWithIntrinsicBounds(lupa, null, null, null)
            compoundDrawablePadding = dp(12)
            setOnEditorActionListener { _, _, _ ->
                buscarEsto(text.toString().trim())
                true
            }
            setOnFocusChangeListener { _, _ -> pintarArriba() }
            addTextChangedListener(object : TextWatcher {
                override fun beforeTextChanged(s: CharSequence, a: Int, b: Int, c: Int) {}
                override fun onTextChanged(s: CharSequence, a: Int, b: Int, c: Int) {}
                override fun afterTextChanged(s: Editable) { if (escribiendo) pintarArriba() }
            })
        }
        borrarTexto = boton(R.drawable.i_cerrar, R.string.borrar) { buscador.setText(""); abrirTeclado() }.apply { setColorFilter(Paleta.suave) }
        cajaBuscar = FrameLayout(context).apply {
            defaultFocusHighlightEnabled = false
            isFocusableInTouchMode = true // para que la caja no se quede el teclado al soltarla
            addView(buscador, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
            addView(borrarTexto, FrameLayout.LayoutParams(dp(48), dp(48), Gravity.END))
        }
        addView(volver, LinearLayout.LayoutParams(dp(48), dp(48)))
        addView(seccionActual, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
        addView(cajaBuscar, LinearLayout.LayoutParams(0, dp(48), 1f))
    }

    private fun abrirLocal() {
        dejarPanel()
        soltarBuscador()
        enLocal = true
        destino = ""
        espera.visibility = View.GONE
        rutaAlEntrar = ruta
        pintarArriba()
        if (Local.carpeta.isEmpty()) pedirCarpeta()
    }

    /** Android enseña su selector de carpetas, y la app solo puede leer la que elijas. */
    @Suppress("DEPRECATION")
    private fun pedirCarpeta() = startActivityForResult(Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
        .putExtra(DocumentsContract.EXTRA_INITIAL_URI, DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Music")), PEDIR_CARPETA)

    @Deprecated("Lo nuevo pide otra librería solo para esto")
    override fun onActivityResult(cual: Int, resultado: Int, datos: Intent?) {
        @Suppress("DEPRECATION") super.onActivityResult(cual, resultado, datos)
        val carpeta = datos?.data
        if (cual == PEDIR_CARPETA && resultado == RESULT_OK && carpeta != null) { Local.elegirCarpeta(carpeta); ajustes.alCambiarCarpeta() }
    }

    /** Una foto a pantalla completa. Se cierra tocándola o con «atrás». */
    override fun alPedirFoto(direccion: String) {
        foto?.let(raiz::removeView)
        val imagen = ImageView(this).apply { scaleType = ImageView.ScaleType.FIT_CENTER }
        val marco = FrameLayout(this).apply {
            setBackgroundColor(0xF2000000.toInt())
            setOnClickListener { cerrarFoto() }
            addView(imagen, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
            alpha = 0f
            animate().alpha(1f).setDuration(150).start()
        }
        foto = marco
        raiz.addView(marco, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        descargas.execute { val bajada = Portadas.cargar(this, direccion); runOnUiThread { imagen.setImageBitmap(bajada) } }
    }
    private var foto: View? = null

    private fun cerrarFoto() { foto?.let(raiz::removeView); foto = null }

    /** Va a una sección y la app se pinta ya como ella, sin esperar a la web. */
    private fun irASeccion(cual: String, buscando: String = "") {
        enLocal = false
        soltarBuscador()
        busca = buscando
        if (cual.startsWith(BUSCAR)) buscador.setText(buscando)
        esperar(cual)
        Motor.ir(if (buscando.isEmpty()) cual else "$cual?q=${Uri.encode(buscando)}")
    }

    /** Desde otra sección se vuelve a lo último que buscaste; si ya estás en Buscar, al principio. */
    private fun abrirBuscador() {
        val ultima = Uri.parse(ultimaBusqueda)
        if (ultimaBusqueda.isNotEmpty() && (enLocal || !ruta.startsWith(BUSCAR))) irASeccion(ultima.path!!, ultima.getQueryParameter("q")!!)
        else { ultimaBusqueda = ""; irASeccion(BUSCAR) }
    }

    private fun buscarEsto(que: String) {
        if (que.isEmpty()) return
        buscar.apuntar(que)
        irASeccion("$BUSCAR/sounds", que)
    }

    private fun abrirTeclado() {
        buscador.requestFocus()
        getSystemService(InputMethodManager::class.java).showSoftInput(buscador, InputMethodManager.SHOW_IMPLICIT)
    }

    private fun soltarBuscador() {
        getSystemService(InputMethodManager::class.java).hideSoftInputFromWindow(buscador.windowToken, 0)
        if (escribiendo) cajaBuscar.requestFocus()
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
        apartar(vista)
        ventanas.addLast(Ventana(ventana, vista, dentro))
    }

    private fun apartar(vista: View) = vista.setPadding(borde.left, borde.top, borde.right, borde.bottom)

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
        ) = alCambiar(if (url.orEmpty().startsWith("moz-extension:")) "uBlock Origin" else url?.let { runCatching { URL(it).host }.getOrNull() }.orEmpty())
        override fun onCanGoBack(session: GeckoSession, canGoBack: Boolean) = base.onCanGoBack(session, canGoBack)
        override fun onLoadRequest(session: GeckoSession, request: GeckoSession.NavigationDelegate.LoadRequest) = base.onLoadRequest(session, request)
        override fun onNewSession(session: GeckoSession, uri: String) = base.onNewSession(session, uri)
    }

    /* ---------- Dibujo de la pantalla ---------- */
    private fun montarPantalla() {
        @Suppress("DEPRECATION") // en los Android nuevos las barras ya son transparentes
        window.run { statusBarColor = 0; navigationBarColor = 0; isNavigationBarContrastEnforced = false }
        WindowCompat.setDecorFitsSystemWindows(window, false) // la portada del reproductor va también por detrás de ellas
        foto = null
        reproductor = Reproductor(this, alPedirMenu = { hoja.abrir(cancionActual(), deFila = false) })
        ajustes = Ajustes(this, alPintar = ::repintar, alPedirCarpeta = ::pedirCarpeta, alSalir = ::salir)
        hoja = Hoja(this, alIrse = { if (reproductor.visibility == View.VISIBLE) reproductor.cerrar() })
        bienvenida = Bienvenida(this,
            alEntrar = ::entrar,
            alContinuar = ::acabarEstreno)
        web.coverUntilFirstPaint(Paleta.fondo)
        (web.parent as? ViewGroup)?.removeView(web)
        arriba = barraDeArriba()
        abajo = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            fichaSonando = sonando()
            addView(fichaSonando, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { setMargins(dp(10), dp(6), dp(10), dp(4)) })
            addView(barraSecciones(), LinearLayout.LayoutParams(MATCH_PARENT, dp(64)))
        }
        val columna = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            addView(arriba, LinearLayout.LayoutParams(MATCH_PARENT, dp(60)))
            addView(FrameLayout(context).apply {
                espera = FrameLayout(context).apply {
                    setBackgroundColor(Paleta.fondo)
                    visibility = View.GONE
                    addView(ProgressBar(context).apply { indeterminateTintList = ColorStateList.valueOf(Paleta.NARANJA) }, FrameLayout.LayoutParams(dp(36), dp(36), Gravity.CENTER))
                }
                addView(web, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
                addView(espera, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
                buscar = SeccionBuscar(this@MainActivity, ::buscarEsto).also { addView(it, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT)) }
                local = if (Local.encendida) SeccionLocal(this@MainActivity).also { it.visibility = if (enLocal) View.VISIBLE else View.GONE; addView(it, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT)) } else null
                Local.alCambiar = { local?.actualizar() }
            }, LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
            addView(abajo)
        }
        raiz = FrameLayout(this).apply {
            setBackgroundColor(Paleta.fondo)
            for (capa in listOf(columna, reproductor, hoja, ajustes, bienvenida)) addView(capa, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        }
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { _, bordes ->
            val libre = bordes.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime())
            // El reproductor llega hasta los bordes; lo demás se queda dentro de las barras de Android
            for (capa in listOf(columna, ajustes, bienvenida)) capa.layoutParams = (capa.layoutParams as FrameLayout.LayoutParams).apply { setMargins(libre.left, libre.top, libre.right, libre.bottom) }
            hoja.setPadding(libre.left, 0, libre.right, libre.bottom)
            val barras = bordes.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            reproductor.bordes(libre.left, libre.top, libre.right, barras.bottom, conTeclado = libre.bottom)
            borde = libre
            for (ventana in ventanas) apartar(ventana.vista)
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
        botonGusta = Corazon(this@MainActivity, Paleta.suave) { Motor.alternarGusta() }
        botonPlay = boton(R.drawable.i_play, R.string.reproducir) { Motor.alternarPlay() }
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
        paso = PasoDeTarjeta(ficha)
        Deslizar(this, paso, alTocar = { reproductor.abrir() })
    }

    private fun barraSecciones() = LinearLayout(this).apply {
        val anadir = { seccion: Seccion -> addView(seccion, LinearLayout.LayoutParams(0, MATCH_PARENT, 1f)) }
        anadir(Seccion(R.drawable.i_inicio, R.string.inicio) { irASeccion(INICIO) }.also { secciones[INICIO] = it })
        anadir(Seccion(R.drawable.i_buscar, R.string.buscar) { abrirBuscador() }.also { secciones[BUSCAR] = it })
        anadir(Seccion(R.drawable.i_biblioteca, R.string.biblioteca) { irASeccion(BIBLIOTECA) }.also { secciones[BIBLIOTECA] = it })
        if (Local.encendida) anadir(Seccion(R.drawable.i_local, R.string.local) { abrirLocal() }.also { secciones[LOCAL] = it })
        anadir(Seccion(R.drawable.i_opciones, R.string.opciones) { if (enPanel) Motor.orden("cerrar-panel") else ajustes.abrir() }.also { opciones = it })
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
        var sinCuenta = false // solo en las pruebas automáticas: la app no se puede usar sin entrar
        var sesionVista = false // ya se sabe si hay sesión: al rehacer la pantalla no vuelve la bienvenida
    }
}
