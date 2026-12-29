package io.github.cutorline14.pruebayoutube;

import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.service.notification.NotificationListenerService;
import android.util.Log;

/**
 * Mide qué se puede hacer con la app oficial de YouTube desde otra app, con la pantalla encendida y apagada.
 * Solo mira la sesión multimedia de YouTube: no lee ninguna notificación ni manda nada a internet.
 */
public class Escucha extends NotificationListenerService {
    static final String YOUTUBE = "com.google.android.youtube", MUSIC = "com.google.android.apps.youtube.music";
    static String elegida = YOUTUBE;
    private static final String[] VIDEOS = {"", "fJ9rUzIMcZQ", "9bZkp7q19f0"};
    private static final String[] ORDENES = {"parar", "pausar", "reproducir", "atrás", "anterior", "siguiente", "adelante", "valorar", "saltar", "pausar/reproducir",
        "por id", "por búsqueda", "de la cola", "POR DIRECCIÓN", "preparar", "preparar id", "preparar búsqueda", "preparar dirección"};

    static Escucha viva;
    static final StringBuilder informe = new StringBuilder();
    static boolean enMarcha;
    static Runnable alEscribir = () -> { };

    private final Handler reloj = new Handler(Looper.getMainLooper());
    private PowerManager.WakeLock despierto;
    private boolean esperandoApagado;
    private String tituloAntes = "";

    @Override public void onListenerConnected() { viva = this; alEscribir.run(); }
    @Override public void onListenerDisconnected() { viva = null; }

    private final BroadcastReceiver apagado = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) {
            if (!esperandoApagado) return;
            esperandoApagado = false;
            escribir("\n— PANTALLA APAGADA —");
            reloj.postDelayed(Escucha.this::apagada, 7000);
        }
    };

    static void escribir(String linea) {
        informe.append(linea).append('\n');
        Log.i("PRUEBA", linea);
        alEscribir.run();
    }

    private MediaController youtube() {
        MediaSessionManager sesiones = getSystemService(MediaSessionManager.class);
        for (MediaController c : sesiones.getActiveSessions(new ComponentName(this, Escucha.class))) if (c.getPackageName().equals(elegida)) return c;
        return null;
    }

    private static boolean suena(MediaController c) {
        PlaybackState p = c == null ? null : c.getPlaybackState();
        return p != null && (p.getState() == PlaybackState.STATE_PLAYING || p.getState() == PlaybackState.STATE_BUFFERING);
    }

    private static String titulo(MediaController c) {
        MediaMetadata m = c == null ? null : c.getMetadata();
        String t = m == null ? null : m.getString(MediaMetadata.METADATA_KEY_TITLE);
        return t == null ? "" : t;
    }

    private void anotar(String que) {
        MediaController c = youtube();
        if (c == null) { escribir(que + ": la app no tiene ninguna sesión activa"); return; }
        PlaybackState p = c.getPlaybackState();
        escribir(que + ": " + (suena(c) ? "SUENA" : "parado") + " · «" + titulo(c) + "» · estado " + (p == null ? "?" : p.getState() + ", segundo " + p.getPosition() / 1000));
    }

    void empezar() {
        if (enMarcha) return;
        enMarcha = true;
        informe.setLength(0);
        escribir("Android " + android.os.Build.VERSION.RELEASE + " · " + android.os.Build.MODEL);
        escribir("YouTube: " + estado(this, YOUTUBE) + "\nYouTube Music: " + estado(this, MUSIC));
        escribir("Esperando a que pongas una canción…");
        despierto = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "prueba:medir");
        despierto.acquire(5 * 60_000);
        registerReceiver(apagado, new IntentFilter(Intent.ACTION_SCREEN_OFF));
        esperarCancion(120);
    }

    /** Mira cada segundo qué app está sonando. Sigue si es una de las oficiales; si es otra, dice cuál y termina. */
    private void esperarCancion(int quedan) {
        if (!enMarcha) return;
        for (MediaController c : getSystemService(MediaSessionManager.class).getActiveSessions(new ComponentName(this, Escucha.class))) {
            if (!suena(c)) continue;
            String app = c.getPackageName();
            escribir("Suena: " + app + " · «" + titulo(c) + "»");
            if (app.equals(YOUTUBE) || app.equals(MUSIC)) {
                elegida = app;
                decir("Detectada. En unos segundos cambio de canción");
                reloj.postDelayed(this::encendida, 6000);
            } else {
                escribir("Esta no es la app oficial de YouTube: la prueba no sigue");
                decir("Esa no es la app oficial de YouTube");
                enMarcha = false;
                terminar();
            }
            return;
        }
        if (quedan > 0) reloj.postDelayed(() -> esperarCancion(quedan - 1), 1000);
        else { escribir("En dos minutos no ha sonado nada"); terminar(); }
    }

    private void decir(String que) { android.widget.Toast.makeText(this, que, android.widget.Toast.LENGTH_LONG).show(); }

    private void encendida() {
        escribir("\n— PANTALLA ENCENDIDA —");
        anotar("1. Primer vídeo");
        MediaController c = youtube();
        if (c == null) { terminar(); return; }
        PlaybackState p = c.getPlaybackState();
        StringBuilder admite = new StringBuilder();
        if (p != null) for (int i = 0; i < ORDENES.length; i++) if ((p.getActions() & (1L << i)) != 0) admite.append(admite.length() > 0 ? ", " : "").append(ORDENES[i]);
        escribir("   Órdenes que admite: " + admite);
        cambiar(c, 1);
        reloj.postDelayed(() -> {
            comprobar("2. Cambiar de vídeo desde fuera");
            esperandoApagado = true;
            escribir("   Ahora apaga la pantalla");
            decir("Ahora apaga la pantalla un minuto");
            reloj.postDelayed(() -> { if (esperandoApagado) { esperandoApagado = false; escribir("No se ha apagado la pantalla: falta la mitad de la prueba"); terminar(); } }, 45_000);
        }, 10_000);
    }

    private void apagada() {
        anotar("3. A los 7 segundos de apagar");
        MediaController c = youtube();
        if (c == null) { terminar(); return; }
        if (!suena(c)) c.getTransportControls().play();
        reloj.postDelayed(() -> {
            anotar("4. Tras darle al play desde fuera");
            MediaController otra = youtube();
            if (otra == null) { terminar(); return; }
            cambiar(otra, 2);
            reloj.postDelayed(() -> {
                comprobar("5. Cambiar de vídeo con la pantalla apagada");
                reloj.postDelayed(() -> { anotar("6. Diez segundos después"); terminar(); }, 10_000);
            }, 10_000);
        }, 6000);
    }

    private void cambiar(MediaController c, int cual) {
        tituloAntes = titulo(c);
        c.getTransportControls().playFromUri(Uri.parse(direccion(cual)), new Bundle());
    }

    private void comprobar(String que) {
        anotar(que);
        MediaController c = youtube();
        boolean cambio = c != null && !titulo(c).isEmpty() && !titulo(c).equals(tituloAntes);
        escribir("   " + (cambio && suena(c) ? "FUNCIONA" : cambio ? "Cambia, pero no suena" : "NO FUNCIONA"));
    }

    private void terminar() {
        MediaController c = enMarcha ? youtube() : null;
        if (c != null) c.getTransportControls().pause();
        escribir("\nPrueba terminada.");
        enMarcha = false;
        try { unregisterReceiver(apagado); } catch (IllegalArgumentException e) { /* ya no estaba */ }
        if (despierto.isHeld()) despierto.release();
        alEscribir.run();
    }

    private static String direccion(int cual) { return "https://" + (elegida.equals(MUSIC) ? "music" : "www") + ".youtube.com/watch?v=" + VIDEOS[cual]; }

    /** En qué estado está una de las apps oficiales. */
    static String estado(Context c, String app) {
        try {
            android.content.pm.PackageInfo p = c.getPackageManager().getPackageInfo(app, 0);
            return p.versionName + (p.applicationInfo.enabled ? "" : " · DESACTIVADA");
        } catch (Exception e) { return "no está instalada"; }
    }
}
