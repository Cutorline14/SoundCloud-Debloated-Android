package io.github.cutorline14.scdebloated

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.drawable.Icon
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaDescription
import android.media.MediaMetadata
import android.media.browse.MediaBrowser.MediaItem
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.SystemClock
import android.service.media.MediaBrowserService
import android.util.Log
import org.json.JSONObject
import java.net.URL
import java.util.concurrent.Executors
import kotlin.math.abs

private const val AVISO = 1
private const val CANAL = "sonando"
private const val PARADA_LARGA = 10 * 60_000L
private const val RAIZ = "raiz"
private const val SEGUIR = "seguir"
private const val LIKES = "/you/likes"

/**
 * Mantiene la música con la app fuera de la pantalla y enseña lo que suena en la notificación,
 * la pantalla de bloqueo, los auriculares y Android Auto.
 */
class Servicio : MediaBrowserService() {
    private lateinit var sesion: MediaSession
    private lateinit var audio: AudioManager
    private lateinit var despierto: PowerManager.WakeLock
    private val reloj = Handler(Looper.getMainLooper())
    private val descargas = Executors.newSingleThreadExecutor()
    private var imagen: Bitmap? = null
    private var direccion = ""
    private var ficha = ""
    private var delante = false
    private var sonaba = false
    private var tieneAudio = false
    private var pausadaPorOtro = false
    private var ultimoTiempo = 0
    private var ultimaHora = 0L

    override fun attachBaseContext(base: Context) = super.attachBaseContext(Idioma.envolver(base))

    override fun onCreate() {
        super.onCreate()
        vivo = this
        audio = getSystemService(AudioManager::class.java)
        despierto = getSystemService(PowerManager::class.java).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "SCDebloated:musica")
        getSystemService(NotificationManager::class.java).createNotificationChannel(
            NotificationChannel(CANAL, getString(R.string.canal), NotificationManager.IMPORTANCE_LOW))
        sesion = MediaSession(this, "SCDebloated").apply {
            setCallback(mandos)
            setSessionActivity(abrirApp())
            isActive = true
        }
        sessionToken = sesion.sessionToken
        registerReceiver(sinAuriculares, IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY))
        Paleta.cargar(this)
        Motor.arrancar(this) // Android Auto puede abrir esto sin haber abierto la app
        pintar(Motor.estado)
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        // Android exige la notificación nada más arrancar
        ponerDelante()
        pintar(Motor.estado)
        return START_NOT_STICKY
    }

    override fun onDestroy() {
        vivo = null
        unregisterReceiver(sinAuriculares)
        audio.abandonAudioFocusRequest(pedirAudio)
        if (despierto.isHeld) despierto.release()
        sesion.release()
        descargas.shutdown()
        super.onDestroy()
    }

    // Al quitar la app de recientes, si no suena nada se cierra del todo
    override fun onTaskRemoved(rootIntent: Intent?) { if (!Motor.suena) terminar() }

    /* ---------- Lo que suena ---------- */
    /** El artista; o por qué está parada, si es de YouTube y la app no está a la vista. */
    private fun detalle(estado: JSONObject) =
        if (estado.optBoolean("youtube") && !estado.optBoolean("suena") && Motor.enFondo) getString(R.string.sigue_al_abrir)
        else estado.optString("artista")

    private fun pintar(estado: JSONObject) {
        val titulo = estado.optString("titulo").ifEmpty { getString(R.string.app) }
        val suena = estado.optBoolean("suena")
        val duracion = estado.optInt("duracion")
        val tiempo = estado.optInt("tiempo")
        ponerImagen(estado.optString("portada"))

        val nueva = listOf(titulo, detalle(estado), duracion, imagen?.hashCode()).toString()
        val cambia = nueva != ficha
        if (cambia) {
            ficha = nueva
            sesion.setMetadata(MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, titulo)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, detalle(estado))
                .putLong(MediaMetadata.METADATA_KEY_DURATION, duracion * 1000L)
                .putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, imagen)
                .build())
        }
        // Mientras suena, Android cuenta los segundos solo: basta con avisarle cuando se sale de lo previsto
        val previsto = ultimoTiempo + if (sonaba) ((SystemClock.elapsedRealtime() - ultimaHora) / 1000).toInt() else 0
        if (cambia || suena != sonaba || abs(previsto - tiempo) > 2) {
            ultimoTiempo = tiempo
            ultimaHora = SystemClock.elapsedRealtime()
            sesion.setPlaybackState(PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_PLAY_PAUSE or
                    PlaybackState.ACTION_SKIP_TO_NEXT or PlaybackState.ACTION_SKIP_TO_PREVIOUS or PlaybackState.ACTION_SEEK_TO or
                    PlaybackState.ACTION_PLAY_FROM_MEDIA_ID)
                .setState(if (suena) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED, tiempo * 1000L, 1f)
                .build())
        }
        if (suena != sonaba) alSonar(suena)
        if (delante && (cambia || suena != sonaba)) getSystemService(NotificationManager::class.java).notify(AVISO, aviso(suena))
        sonaba = suena
    }

    private fun alSonar(suena: Boolean) {
        reloj.removeCallbacks(cerrarSiSigueParada)
        reloj.removeCallbacks(soltarDespierto)
        if (suena) {
            if (!despierto.isHeld) despierto.acquire()
            pausadaPorOtro = false
            if (!tieneAudio) tieneAudio = audio.requestAudioFocus(pedirAudio) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
        } else {
            reloj.postDelayed(soltarDespierto, 60_000) // da tiempo a pasar a la siguiente canción
            reloj.postDelayed(cerrarSiSigueParada, PARADA_LARGA)
        }
    }

    private val soltarDespierto = Runnable { if (despierto.isHeld) despierto.release() }
    private val cerrarSiSigueParada = Runnable { if (!Motor.suena) terminar() }

    private fun terminar() {
        delante = false
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    private fun ponerImagen(nueva: String) {
        if (nueva == direccion) return
        direccion = nueva
        imagen = null
        if (!nueva.startsWith("https://")) return
        descargas.execute {
            val bajada = runCatching { URL(nueva).openStream().use(BitmapFactory::decodeStream) }.getOrNull()
            reloj.post { if (direccion == nueva && vivo === this) { imagen = bajada; pintar(Motor.estado) } }
        }
    }

    /* ---------- La notificación ---------- */
    private fun ponerDelante() {
        startForeground(AVISO, aviso(Motor.suena), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
        delante = true
    }

    private fun aviso(suena: Boolean): Notification {
        val estado = Motor.estado
        return Notification.Builder(this, CANAL)
            .setSmallIcon(R.drawable.i_nota)
            .setColor(Paleta.acento)
            .setContentTitle(estado.optString("titulo").ifEmpty { getString(R.string.app) })
            .setContentText(detalle(estado))
            .setLargeIcon(imagen)
            .setContentIntent(abrirApp())
            .setVisibility(Notification.VISIBILITY_PUBLIC) // también en la pantalla de bloqueo
            .setOngoing(suena)
            .setShowWhen(false)
            .addAction(accion(R.drawable.i_anterior, R.string.anterior, "anterior"))
            .addAction(if (suena) accion(R.drawable.i_pausa, R.string.pausar, "pausar") else accion(R.drawable.i_play, R.string.reproducir, "reproducir"))
            .addAction(accion(R.drawable.i_siguiente, R.string.siguiente, "siguiente"))
            .setStyle(Notification.MediaStyle().setMediaSession(sesion.sessionToken).setShowActionsInCompactView(0, 1, 2))
            .build()
    }

    private fun accion(icono: Int, nombre: Int, orden: String) = Notification.Action.Builder(
        Icon.createWithResource(this, icono), getString(nombre),
        PendingIntent.getBroadcast(this, orden.hashCode(), Intent(this, Botones::class.java).setAction(orden), PendingIntent.FLAG_IMMUTABLE)
    ).build()

    private fun abrirApp() = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_IMMUTABLE)

    /* ---------- Auriculares, coche y otras apps ---------- */
    private val mandos = object : MediaSession.Callback() {
        override fun onPlay() = Motor.reproducir()
        override fun onPause() = Motor.pausar()
        override fun onStop() = Motor.pausar()
        override fun onSkipToNext() = Motor.orden("siguiente")
        override fun onSkipToPrevious() = Motor.orden("anterior")
        override fun onSeekTo(pos: Long) {
            val duracion = Motor.estado.optInt("duracion")
            if (duracion > 0) Motor.orden("saltar", parte = pos / 1000f / duracion)
        }
        override fun onPlayFromMediaId(mediaId: String, extras: Bundle?) = if (mediaId == LIKES) Motor.poner(LIKES) else Motor.reproducir()
    }

    private val pedirAudio = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
        .setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
        .setOnAudioFocusChangeListener { cambio ->
            when (cambio) {
                AudioManager.AUDIOFOCUS_LOSS -> { tieneAudio = false; Motor.pausar() } // suena otra app
                AudioManager.AUDIOFOCUS_LOSS_TRANSIENT -> if (Motor.suena) { pausadaPorOtro = true; Motor.pausar() } // una llamada
                AudioManager.AUDIOFOCUS_GAIN -> if (pausadaPorOtro) { pausadaPorOtro = false; Motor.seguir() }
            }
        }.build()

    private val sinAuriculares = object : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent) = Motor.pausar()
    }

    /* ---------- Android Auto ---------- */
    override fun onGetRoot(clientPackageName: String, clientUid: Int, rootHints: Bundle?) = BrowserRoot(RAIZ, null)

    override fun onLoadChildren(parentId: String, result: Result<MutableList<MediaItem>>) {
        val entrada = { id: String, nombre: Int, icono: Int ->
            MediaItem(MediaDescription.Builder().setMediaId(id).setTitle(getString(nombre))
                .setIconBitmap(null).setIconUri(android.net.Uri.parse("android.resource://$packageName/$icono")).build(), MediaItem.FLAG_PLAYABLE)
        }
        result.sendResult(if (parentId == RAIZ) mutableListOf(
            entrada(SEGUIR, R.string.seguir, R.drawable.i_play), entrada(LIKES, R.string.likes, R.drawable.i_likes)
        ) else mutableListOf())
    }

    companion object {
        private var vivo: Servicio? = null

        /** Lo llama el motor cada vez que cambia algo. El servicio arranca con la primera canción que suena. */
        fun alCambiar(contexto: Context, estado: JSONObject) {
            val servicio = vivo
            if (estado.optBoolean("suena") && servicio?.delante != true) runCatching {
                contexto.startForegroundService(Intent(contexto, Servicio::class.java))
            }.onFailure { Log.w("SCD", "Android no deja poner la notificación ahora: $it") }
            servicio?.pintar(estado)
        }
    }
}

/** Los botones de la notificación. */
class Botones : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        when (val orden = intent.action) {
            "reproducir" -> Motor.reproducir()
            "pausar" -> Motor.pausar()
            "siguiente", "anterior" -> Motor.orden(orden)
        }
    }
}
