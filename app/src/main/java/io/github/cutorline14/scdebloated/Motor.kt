package io.github.cutorline14.scdebloated

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.util.Log
import org.json.JSONObject
import org.mozilla.geckoview.AllowOrDeny
import org.mozilla.geckoview.GeckoResult
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoRuntimeSettings
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSession.PermissionDelegate
import org.mozilla.geckoview.GeckoSession.PermissionDelegate.ContentPermission
import org.mozilla.geckoview.GeckoSessionSettings
import org.mozilla.geckoview.WebExtension

const val WEB = "https://soundcloud.com"
// Solo en el emulador se escribe en el registro lo que suena, para las pruebas automáticas
private val EN_EMULADOR = "x86_64" in android.os.Build.SUPPORTED_ABIS
private const val EXTENSION = "resource://android/assets/extension/"
private const val ID_EXTENSION = "app@scdebloated.cutorline14"

/** El navegador que lleva SoundCloud dentro. Hay uno solo y sigue vivo aunque se cierre la pantalla. */
object Motor {
    /** Lo que la pantalla necesita saber. */
    interface Oyente {
        fun alCambiar(estado: JSONObject)
        fun alAbrirVentana(ventana: GeckoSession)
        fun alCerrarVentana(ventana: GeckoSession)
        fun alAvisar(texto: Int, version: String)
    }

    private lateinit var runtime: GeckoRuntime
    private var puerto: WebExtension.Port? = null
    private var pendiente = "$WEB/discover"
    private var listo = false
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
            .build()
        runtime = GeckoRuntime.create(contexto.applicationContext, ajustes)
        sesion = nuevaSesion()
        sesion.open(runtime)
        // La página se abre cuando el script ya está preparado: tiene que llegar antes que ella
        runtime.webExtensionController.ensureBuiltIn(EXTENSION, ID_EXTENSION).accept(
            { extension -> extension?.setMessageDelegate(mensajes, "browser") },
            { error -> Log.e("SCD", "La extensión no ha cargado", error); abrirPagina() }
        )
    }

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

    private fun abrirPagina() {
        listo = true
        sesion.loadUri(pendiente)
    }

    /** Abre una dirección de SoundCloud. Si ya está en marcha, sin recargar. */
    fun ir(ruta: String) {
        if (listo && puerto != null && estado.length() > 0) orden("ir", ruta)
        else {
            pendiente = WEB + ruta
            if (listo) abrirPagina()
        }
    }

    fun orden(nombre: String, ruta: String? = null) {
        puerto?.postMessage(JSONObject().put("orden", nombre).put("ruta", ruta))
    }

    /** Al salir de la pantalla el motor se dormiría y no podría pasar de canción. */
    fun seguirDespierto() {
        reloj.postDelayed({ sesion.setActive(true) }, 300)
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
            "listo" -> { Log.i("SCD", "Script $version preparado"); abrirPagina() }
            "estado" -> {
                estado = mensaje.getJSONObject("estado")
                if (EN_EMULADOR) Log.i("SCD", "Estado $estado")
                oyente?.alCambiar(estado)
            }
            "registro" -> if (EN_EMULADOR) Log.i("SCD", mensaje.optString("texto"))
            "guion-nuevo" -> oyente?.alAvisar(R.string.guion_nuevo, version)
            "guion-fallo" -> {
                Log.e("SCD", "El script $version no ha arrancado")
                oyente?.alAvisar(R.string.guion_fallo, version)
            }
            "error" -> { Log.e("SCD", mensaje.optString("error")); if (!listo) abrirPagina() }
        }
    }

    /* ---------- Navegación, ventanas y permisos ---------- */
    private val navegacion: GeckoSession.NavigationDelegate = object : GeckoSession.NavigationDelegate {
        override fun onCanGoBack(session: GeckoSession, canGoBack: Boolean) {
            if (session === sesion) puedeVolver = canGoBack
        }

        override fun onLoadRequest(session: GeckoSession, request: GeckoSession.NavigationDelegate.LoadRequest): GeckoResult<AllowOrDeny> =
            if (request.uri.startsWith("http") || request.uri.startsWith("about:") || request.uri.startsWith("blob:")) GeckoResult.allow() else GeckoResult.deny()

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
