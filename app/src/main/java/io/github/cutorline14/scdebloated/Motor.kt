package io.github.cutorline14.scdebloated

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import org.mozilla.geckoview.AllowOrDeny
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoRuntimeSettings
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSession.PermissionDelegate
import org.mozilla.geckoview.GeckoSession.PermissionDelegate.ContentPermission
import org.mozilla.geckoview.GeckoSessionSettings
import org.mozilla.geckoview.StorageController
import org.mozilla.geckoview.WebExtension
import org.mozilla.geckoview.WebExtensionController
import java.io.File

const val WEB = "https://soundcloud.com"
// Solo en el emulador se escribe en el registro lo que suena, para las pruebas automáticas
internal val EN_EMULADOR = "x86_64" in android.os.Build.SUPPORTED_ABIS
private const val EXTENSION = "resource://android/assets/extension/"
private const val ID_EXTENSION = "app@scdebloated.cutorline14"
// uBlock Origin, el oficial, de la tienda de extensiones de Mozilla
private const val UBLOCK = "https://addons.mozilla.org/firefox/downloads/latest/ublock-origin/latest.xpi"
private const val ID_UBLOCK = "uBlock0@raymondhill.net"
private const val CADA_SEIS_HORAS = 6 * 3600_000L

/** El navegador que lleva SoundCloud dentro. Hay uno solo y sigue vivo aunque se cierre la pantalla. */
object Motor {
    /** Lo que la pantalla necesita saber. */
    interface Oyente {
        fun alCambiar(estado: JSONObject)
        fun alAbrirVentana(ventana: GeckoSession)
        fun alCerrarVentana(ventana: GeckoSession)
        fun alAvisar(texto: Int, version: String)
        fun alPedirMenu(cancion: JSONObject)
        fun alPedirCancion()
        fun alIr(ruta: String)
        fun alPedirFoto(direccion: String)
        fun alHacer(que: String, bien: Boolean)
    }

    private lateinit var runtime: GeckoRuntime
    private var puerto: WebExtension.Port? = null
    private var pendiente = "$WEB/discover"
    private var listo = false
    var guionNuevo = "" // la versión descargada que espera para estrenarse
        private set
    var enFondo = false // la app no está a la vista
        private set
    var tapada = false // hay una ventana de Android encima
    private lateinit var contexto: Context
    var versionGuion = ""
        private set
    var ublock: WebExtension? = null
        private set
    private val reloj = Handler(Looper.getMainLooper())

    var oyente: Oyente? = null
    var estado = JSONObject()
        private set
    var puedeVolver = false
        private set
    lateinit var sesion: GeckoSession
        private set

    fun arrancar(contexto: Context) {
        if (::runtime.isInitialized) return
        val ajustes = GeckoRuntimeSettings.Builder()
            .preferredColorScheme(GeckoRuntimeSettings.COLOR_SCHEME_DARK)
            .aboutConfigEnabled(false)
            .consoleOutput(false)
            .configFilePath(sonidoSinPermiso(contexto))
            .locales(arrayOf(Idioma.delMotor(contexto))) // es el que usa uBlock Origin
            .build()
        this.contexto = contexto.applicationContext
        Local.preparar(this.contexto)
        runtime = GeckoRuntime.create(this.contexto, ajustes)
        sesion = nuevaSesion()
        sesion.open(runtime)
        sesion.setActive(true) // abierta desde el coche no hay pantalla que la despierte
        // La página se abre cuando el script ya está preparado: tiene que llegar antes que ella
        runtime.webExtensionController.ensureBuiltIn(EXTENSION, ID_EXTENSION).accept(
            { extension -> extension?.setMessageDelegate(mensajes, "browser") },
            { error -> Log.e("SCD", "La extensión no ha cargado", error); abrirPagina() }
        )
        runtime.webExtensionController.setPromptDelegate(permisosDeExtensiones)
        ponerseAlDia.run()
    }

    /* ---------- uBlock Origin ---------- */
    // Solo se admite uBlock Origin: cualquier otra extensión se rechaza
    private val permisosDeExtensiones = object : WebExtensionController.PromptDelegate {
        override fun onInstallPromptRequest(
            extension: WebExtension, permissions: Array<String>, origins: Array<String>, dataCollectionPermissions: Array<String>
        ): GeckoResult<WebExtension.PermissionPromptResponse> =
            GeckoResult.fromValue(WebExtension.PermissionPromptResponse(extension.id == ID_UBLOCK, false, false))

        override fun onUpdatePrompt(
            extension: WebExtension, newPermissions: Array<String>, newOrigins: Array<String>, newDataCollectionPermissions: Array<String>
        ): GeckoResult<AllowOrDeny> = if (extension.id == ID_UBLOCK) GeckoResult.allow() else GeckoResult.deny()
    }

    /** La primera vez lo instala; después mira si hay versión nueva. Al abrir la app, pasado un minuto: antes manda que cargue la música. */
    private fun cuidarUblock(sinPrisa: Boolean = false) {
        val extensiones = runtime.webExtensionController
        val apuntar = { extension: WebExtension? ->
            if (extension != null) {
                ublock = extension
                Log.i("SCD", "uBlock Origin ${extension.metaData.version} encendido=${extension.metaData.enabled}")
            }
        }
        val fallo = { error: Throwable? -> Log.e("SCD", "uBlock Origin: $error"); Unit }
        extensiones.list().accept({ lista ->
            val puesto = lista?.firstOrNull { it.id == ID_UBLOCK }
            if (puesto == null) extensiones.install(UBLOCK, WebExtensionController.INSTALLATION_METHOD_MANAGER).accept({ apuntar(it) }, { fallo(it) })
            else {
                apuntar(puesto)
                reloj.postDelayed({ extensiones.update(puesto).accept({ apuntar(it) }, { fallo(it) }) }, if (sinPrisa) 60_000 else 0)
            }
        }, { fallo(it) })
    }

    private val ponerseAlDia = object : Runnable {
        override fun run() { cuidarUblock(sinPrisa = true); reloj.postDelayed(this, CADA_SEIS_HORAS) }
    }

    /** Cuando lo pides tú. Lo nuevo entra solo. */
    fun buscarActualizaciones(alAcabar: () -> Unit) { alRevisar = alAcabar; cuidarUblock(); orden("buscar-guion") }
    private var alRevisar: (() -> Unit)? = null

    /** Pasa a la web los colores elegidos. */
    fun pintarWeb() = orden("colores", Paleta.paraLaWeb())

    /** El idioma que se le acaba de pedir a la web. Mientras se vuelve a cargar sigue diciendo el de antes, y no hay que hacerle caso. */
    var idiomaPedido = ""
    /** Pone en otro idioma SoundCloud y uBlock Origin, que solo lo mira al arrancar: se apaga y se enciende. */
    fun hablar(idioma: String) {
        idiomaPedido = idioma
        orden("idioma", idioma)
        runtime.settings.setLocales(arrayOf(Idioma.delMotor(contexto)))
        val extensiones = runtime.webExtensionController
        ublock?.let { puesto -> extensiones.disable(puesto, WebExtensionController.EnableSource.APP).accept { apagado ->
            if (apagado != null) extensiones.enable(apagado, WebExtensionController.EnableSource.APP).accept { if (it != null) ublock = it }
        } }
    }

    /** Los ajustes de uBlock Origin, en una ventana encima. */
    fun abrirUblock() {
        // Recién instalado, la dirección de sus ajustes todavía no viene: se vuelve a preguntar
        runtime.webExtensionController.list().accept { lista ->
            val datos = lista?.firstOrNull { it.id == ID_UBLOCK }?.metaData
            val pagina = datos?.optionsPageUrl?.ifEmpty { null } ?: datos?.baseUrl?.ifEmpty { null }?.let { it + "dashboard.html" }
            Log.i("SCD", "Ajustes de uBlock Origin: $pagina")
            val pantalla = oyente
            if (pagina != null && pantalla != null) {
                val ventana = nuevaSesion()
                ventana.open(runtime)
                pantalla.alAbrirVentana(ventana)
                ventana.loadUri(pagina)
            }
        }
    }

    /** El motor bloquea por defecto el sonido que no viene de un toque: SoundCloud y YouTube tienen que poder pasar de canción solos. */
    private fun sonidoSinPermiso(contexto: Context) = File(contexto.filesDir, "motor.yaml").apply {
        writeText("prefs:\n  media.autoplay.default: 0\n  media.autoplay.blocking_policy: 0\n  media.geckoview.autoplay.request: false\n")
    }.absolutePath

    /** Se pide como un ordenador, porque el script está hecho para esa web, pero a la medida de la pantalla. */
    private fun nuevaSesion(): GeckoSession = GeckoSession(
        GeckoSessionSettings.Builder()
            .userAgentMode(GeckoSessionSettings.USER_AGENT_MODE_DESKTOP)
            .viewportMode(GeckoSessionSettings.VIEWPORT_MODE_MOBILE)
            .suspendMediaWhenInactive(false)
            .build()
    ).apply {
        navigationDelegate = navegacion
        contentDelegate = contenido
        permissionDelegate = permisos
        if (EN_EMULADOR) progressDelegate = object : GeckoSession.ProgressDelegate {
            override fun onPageStart(session: GeckoSession, url: String) { Log.i("SCD", "Carga $url") }
        }
    }

    /** Cierra la sesión: en SoundCloud y aquí, sin tocar tus opciones. Se vuelve a la bienvenida. */
    fun salir() {
        if (Local.activa) Local.soltar()
        orden("pausar")
        orden("salir")
        Listas.olvidar()
        SeccionBuscar.olvidar(contexto)
        Portadas.olvidarFoto(contexto)
        reloj.postDelayed({ // un momento para que SoundCloud se entere
            val volver = { _: Any? ->
                deLaWeb = JSONObject()
                publicar()
                pendiente = "$WEB/discover"
                abrirPagina()
                // El idioma de la web también iba en una cookie
                esperarA(null, { puerto != null && estado.optString("sesion") == "no" }) { Idioma.elegido(contexto).ifEmpty { null }?.let(::hablar) }
            }
            runtime.storageController.clearDataFromBaseDomain("soundcloud.com", StorageController.ClearFlags.COOKIES or StorageController.ClearFlags.AUTH_SESSIONS).accept({ volver(it) }, { volver(it) })
        }, 1500)
    }

    private fun abrirPagina() {
        listo = true
        sesion.loadUri(pendiente)
    }

    /** Abre una dirección de SoundCloud. Si ya está en marcha, sin recargar. */
    fun ir(ruta: String) {
        oyente?.alIr(ruta)
        if (listo && puerto != null && estado.length() > 0) orden("ir", ruta)
        else {
            pendiente = WEB + ruta
            if (listo) abrirPagina()
        }
    }

    /** Los mandos van a la canción del móvil si es la que está puesta; lo demás, siempre a la web. */
    fun orden(nombre: String, ruta: String? = null, parte: Float = 0f) {
        if (EN_EMULADOR) Log.i("SCD", "Orden $nombre")
        if (Local.activa && nombre in MANDOS) Local.mandar(nombre, parte) else aLaWeb(nombre, ruta, parte)
    }

    /* ---------- Lo que se toca se ve al momento ---------- */
    // La web tarda hasta medio segundo en confirmarlo. Hasta entonces la pantalla enseña lo que has pedido; si no llega a pasar, vuelve atrás
    private class Previsto(val valor: Any, val cancion: String) { val cuando = SystemClock.elapsedRealtime() }
    private val previstos = mutableMapOf<String, Previsto>()

    fun alternarPlay() = alternar("play", "suena", !aLaVista().optBoolean("suena"))
    fun alternarGusta() = alternar("gusta", "gusta", if (aLaVista().optString("gusta") == "si") "no" else "si")

    private fun alternar(nombre: String, dato: String, valor: Any) {
        previstos[dato] = Previsto(valor, estado.optString("cancion"))
        orden(nombre)
        contar()
        reloj.postDelayed(::contar, 3100)
    }

    private fun aLaVista(): JSONObject {
        val ahora = SystemClock.elapsedRealtime()
        previstos.entries.removeAll { (dato, p) ->
            val pasado = ahora - p.cuando
            p.cancion != estado.optString("cancion") || pasado > 3000 || (pasado > 700 && estado.opt(dato) == p.valor)
        }
        if (previstos.isEmpty()) return estado
        return JSONObject(estado.toString()).apply { for ((dato, p) in previstos) put(dato, p.valor) }
    }

    private fun contar() { oyente?.alCambiar(aLaVista()) }

    private val MANDOS = setOf("play", "pausar", "seguir", "siguiente", "anterior", "anterior-ya", "saltar", "aleatorio", "repetir")

    private fun aLaWeb(nombre: String, ruta: String? = null, parte: Float = 0f) {
        puerto?.postMessage(JSONObject().put("orden", nombre).put("ruta", ruta).put("parte", parte.toDouble()))
    }

    val suena get() = estado.optBoolean("suena")
    fun reproducir() = cuandoCargue({ estado.optBoolean("youtube") || estado.optString("titulo").isNotEmpty() }) { if (!suena) orden("play") }
    fun pausar() { reloj.removeCallbacksAndMessages(PEDIDO); orden("pausar") }

    /** Otra app ha terminado de usar el sonido: se sigue con la misma canción, o con ninguna. */
    fun seguir() = orden("seguir")

    /** Pone la primera canción de una lista, o la que se diga detrás de un espacio. */
    fun poner(ruta: String) = cuandoCargue({ estado.length() > 0 }) { orden("poner", ruta) }

    /** Lo hace ya o, si la app acaba de arrancar (desde el coche, por ejemplo), en cuanto se pueda. Vale lo último que pidas. */
    private fun cuandoCargue(lista: () -> Boolean, hacer: () -> Unit) {
        reloj.removeCallbacksAndMessages(PEDIDO)
        esperarA(PEDIDO, { Local.activa || (puerto != null && lista()) }, hacer)
    }

    /** Le pide a la web una lista para el coche, en cuanto se sepa quién eres. */
    fun pedirLista(cual: String) = esperarA(null, { puerto != null && estado.optString("perfil").isNotEmpty() }) { orden("coche", cual) }

    private fun esperarA(marca: Any?, lista: () -> Boolean, hacer: () -> Unit) {
        var veces = 40
        val mirar = object : Runnable {
            override fun run() {
                if (lista()) hacer()
                else if (veces-- > 0) reloj.postDelayed(this, marca, 500)
            }
        }
        mirar.run()
    }
    private val PEDIDO = Any()

    fun alSalir() {
    enFondo = true
    orden("fondo")

    // No cambiar YouTube por una canción normal.
    // Mantener activa la sesión multimedia.
    reloj.postDelayed({
        sesion.setActive(true)
    }, 300)

    estrenarGuion()
}
    fun alVolver() {
        if (!enFondo) return
        enFondo = false
        orden("frente")
        if (EN_EMULADOR) Log.i("SCD", "De vuelta")
    }

    /** El script nuevo entra solo, recargando la página, cuando no suena nada y no la estás mirando o lo has pedido tú. */
    private fun estrenarGuion() {
        if (guionNuevo.isEmpty() || (!enFondo && alRevisar == null) || suena) return
        guionNuevo = ""
        pendiente = WEB + estado.optString("ruta", "/discover")
        orden("estrenar")
    }

    /* ---------- Mensajes de la extensión ---------- */
    private val mensajes = object : WebExtension.MessageDelegate {
        override fun onConnect(port: WebExtension.Port) {
            puerto = port
            port.setDelegate(object : WebExtension.PortDelegate {
                override fun onPortMessage(message: Any, port: WebExtension.Port) = recibir(message as JSONObject)
                override fun onDisconnect(port: WebExtension.Port) { if (puerto === port) puerto = null }
            })
        }
    }

    private fun recibir(mensaje: JSONObject) {
        val version = mensaje.optString("version")
        when (mensaje.optString("tipo")) {
            "listo" -> { versionGuion = version; Log.i("SCD", "Script $version preparado"); abrirPagina() }
            "estado" -> {
                if (estado.length() == 0) reloj.post(::pintarWeb)
                val sonaba = deLaWeb.optBoolean("suena")
                deLaWeb = mensaje.getJSONObject("estado")
                Portadas.apuntarFoto(contexto, deLaWeb.optString("avatar")) { SeccionLocal.olvidarPortadas(); Local.alCambiar?.invoke() }
                // Si pones algo en la web, la del móvil se quita
                if (Local.activa && !sonaba && deLaWeb.optBoolean("suena") && !callando) Local.soltar() else publicar()
                if (!deLaWeb.optBoolean("suena")) callando = false
                estrenarGuion()
            }
            "registro" -> if (EN_EMULADOR) Log.i("SCD", mensaje.optString("texto"))
            "aviso" -> avisar(mensaje.optString("texto"))
            "guion-revisado" -> { alRevisar?.invoke(); alRevisar = null }
            "guion-nuevo" -> { guionNuevo = version; oyente?.alAvisar(R.string.guion_nuevo, version); estrenarGuion() }
            "guion-fallo" -> {
                Log.e("SCD", "El script $version no ha arrancado")
                oyente?.alAvisar(R.string.guion_fallo, version)
                if (mensaje.optBoolean("recargar")) orden("estrenar") // vuelve a la copia de la app
            }
            "error" -> { Log.e("SCD", mensaje.optString("error")); if (!listo) abrirPagina() }
        }
    }

    /** Apuntes para las pruebas: solo se escriben en el emulador. */
    fun probar(que: String) { if (EN_EMULADOR) Log.i("SCD", que) }

    /** La onda de la canción que suena, si ya se sabe. */
    fun ondaDe(cancion: String) = if (Local.activa) Local.onda else onda.second.takeIf { onda.first == cancion }
    private var onda: Pair<String, FloatArray?> = "" to null

    /** Los comentarios de la canción que suena, si ya han llegado. */
    fun comentariosDe(cancion: String) = comentarios?.takeIf { it.cancion == cancion }
    private var comentarios: DeCancion? = null

    /** Las canciones que vienen, mientras se están mirando. */
    var alLlegarCola: ((List<EnCola>) -> Unit)? = null

    /** Lo que propone SoundCloud al buscar («sugerencias») y los estilos («estilos»), con sus datos. */
    var alLlegarBusqueda: ((String, String) -> Unit)? = null

    private var deLaWeb = JSONObject()
    private var callando = false // se acaba de pedir a la web que pare

    /** Junta lo que cuenta la web con la canción del móvil, si la hay, y se lo dice a la pantalla y a la notificación. */
    fun publicar() {
        if (Local.activa && deLaWeb.optBoolean("suena") && !callando) { callando = true; aLaWeb("pausar") }
        estado = if (Local.activa) Local.contarEn(JSONObject(deLaWeb.toString())) else deLaWeb
        if (EN_EMULADOR) Log.i("SCD", "Estado $estado")
        contar()
        Servicio.alCambiar(contexto, estado)
    }

    private fun avisar(que: String) {
        if (EN_EMULADOR) Log.i("SCD", "Aviso ${que.take(3000)}")
        when (que) {
            "sin-video" -> oyente?.alAvisar(R.string.sin_video, "")
            "quitada" -> oyente?.alAvisar(R.string.quitada, "")
            "no-se-pudo" -> oyente?.alAvisar(R.string.no_se_pudo, "")
            "abrir" -> oyente?.alPedirCancion()
            else -> if (que.startsWith("onda:")) {
                val (ruta, alturas) = que.substring(5).split(" ", limit = 2)
                onda = ruta to Onda.leer(alturas)
                contar()
            } else if (que.startsWith("comentarios:")) {
                comentarios = DeCancion.leer(JSONObject(que.substring(12)))
                contar()
            } else if (que.startsWith("cola:")) alLlegarCola?.invoke(EnCola.leer(JSONArray(que.substring(5))))
            else if (que.startsWith("sugerencias:") || que.startsWith("estilos:")) alLlegarBusqueda?.invoke(que.substringBefore(":"), que.substringAfter(":"))
            else if (que.startsWith("coche:")) Listas.llegar(JSONObject(que.substring(6)))
            else if (que.startsWith("hecho:")) {
                val (cual, bien) = que.substring(6).split(" ")
                oyente?.alHacer(cual, bien == "si")
            } else if (que.startsWith("foto:")) oyente?.alPedirFoto(que.substring(5))
            else if (que.startsWith("menu:")) oyente?.alPedirMenu(JSONObject(que.substring(5)))
        }
    }

    /* ---------- Navegación, ventanas y permisos ---------- */
    private val navegacion: GeckoSession.NavigationDelegate = object : GeckoSession.NavigationDelegate {
        override fun onCanGoBack(session: GeckoSession, canGoBack: Boolean) {
            if (session === sesion) puedeVolver = canGoBack
        }

        override fun onLoadRequest(session: GeckoSession, request: GeckoSession.NavigationDelegate.LoadRequest): GeckoResult<AllowOrDeny> =
            if (request.uri.startsWith("http") || request.uri.startsWith("about:") || request.uri.startsWith("blob:") || request.uri.startsWith("moz-extension:")) GeckoResult.allow() else GeckoResult.deny()

        // El inicio de sesión con Google y los enlaces a otras webs se abren en una ventana encima
        override fun onNewSession(session: GeckoSession, uri: String): GeckoResult<GeckoSession> {
            val ventana = nuevaSesion()
            oyente?.alAbrirVentana(ventana) ?: return GeckoResult.fromValue(null)
            return GeckoResult.fromValue(ventana)
        }
    }

    private val contenido: GeckoSession.ContentDelegate = object : GeckoSession.ContentDelegate {
        override fun onCloseRequest(session: GeckoSession) {
            if (session !== sesion) oyente?.alCerrarVentana(session)
        }

        override fun onCrash(session: GeckoSession) = recuperar(session)
        override fun onKill(session: GeckoSession) = recuperar(session)
    }

    // Android puede cerrar el motor si le falta memoria: se vuelve a abrir por donde iba
    private fun recuperar(session: GeckoSession) {
        if (session !== sesion) { oyente?.alCerrarVentana(session); return }
        pendiente = WEB + estado.optString("ruta", "/discover")
        sesion.open(runtime)
        sesion.loadUri(pendiente)
    }

    private val permisos: PermissionDelegate = object : PermissionDelegate {
        override fun onContentPermissionRequest(session: GeckoSession, perm: ContentPermission): GeckoResult<Int> {
            val permitido = when (perm.permission) {
                PermissionDelegate.PERMISSION_AUTOPLAY_AUDIBLE,
                PermissionDelegate.PERMISSION_AUTOPLAY_INAUDIBLE,
                PermissionDelegate.PERMISSION_MEDIA_KEY_SYSTEM_ACCESS, // canciones protegidas
                PermissionDelegate.PERMISSION_PERSISTENT_STORAGE -> true
                else -> false
            }
            return GeckoResult.fromValue(if (permitido) ContentPermission.VALUE_ALLOW else ContentPermission.VALUE_DENY)
        }
    }
}
