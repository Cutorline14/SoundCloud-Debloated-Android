package io.github.cutorline14.pruebayoutube;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

/** Explica la prueba, la empieza y enseña el resultado. */
public class Pantalla extends Activity {
    private TextView texto;
    private Button permiso, empezar, copiar;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        int m = (int) (20 * getResources().getDisplayMetrics().density);
        LinearLayout caja = new LinearLayout(this);
        caja.setOrientation(LinearLayout.VERTICAL);
        caja.setPadding(m, m * 3, m, m * 2);
        texto = new TextView(this);
        texto.setTextSize(16);
        texto.setTextIsSelectable(true);
        permiso = boton("1. Dar permiso", () -> startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)));
        empezar = boton("2. Elegir app y empezar", this::elegir);
        copiar = boton("3. Copiar el resultado", () -> {
            getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Prueba YouTube", Escucha.informe));
            Toast.makeText(this, "Copiado", Toast.LENGTH_SHORT).show();
        });
        for (Button x : new Button[] {permiso, empezar, copiar}) caja.addView(x);
        caja.addView(texto);
        ScrollView rollo = new ScrollView(this);
        rollo.addView(caja);
        setContentView(rollo);
    }

    private Button boton(String nombre, Runnable alPulsar) {
        Button x = new Button(this);
        x.setText(nombre);
        x.setAllCaps(false);
        x.setOnClickListener(v -> alPulsar.run());
        return x;
    }

    /** Enseña las apps oficiales y deja elegir con cuál se prueba. */
    private void elegir() {
        String[] apps = {Escucha.YOUTUBE, Escucha.MUSIC}, nombres = {"YouTube", "YouTube Music"};
        for (int i = 0; i < apps.length; i++) {
            String estado = Escucha.estado(this, apps[i]);
            nombres[i] += estado == null ? "\nNo está instalada" : "\nVersión " + estado;
        }
        String otras = Escucha.otras(this);
        TextView pie = new TextView(this);
        int m = (int) (24 * getResources().getDisplayMetrics().density);
        pie.setPadding(m, m / 2, m, 0);
        pie.setText(otras.isEmpty() ? "" : "También abren vídeos, pero no valen para esta prueba:\n" + otras);
        new android.app.AlertDialog.Builder(this).setTitle("¿Con qué app pruebo?").setView(pie)
            .setItems(nombres, (d, cual) -> { Escucha.elegida = apps[cual]; empezar(); }).setNegativeButton("Cancelar", null).show();
    }

    private void empezar() {
        String fallo = "";
        for (Intent manera : Escucha.primerVideo()) {
            try { startActivity(manera); Escucha.viva.empezar(); return; }
            catch (ActivityNotFoundException | SecurityException e) { fallo = e.getClass().getSimpleName(); }
        }
        Escucha.informe.setLength(0);
        Escucha.escribir("No he podido abrir la app elegida (" + fallo + ")\n\nYouTube: " + Escucha.estado(this, Escucha.YOUTUBE) + "\nYouTube Music: " + Escucha.estado(this, Escucha.MUSIC) + "\nOtras:\n" + Escucha.otras(this));
    }

    @Override protected void onResume() {
        super.onResume();
        Escucha.alEscribir = () -> runOnUiThread(this::pintar);
        pintar();
        if (getIntent().getBooleanExtra("ya", false) && Escucha.viva != null) { getIntent().removeExtra("ya"); empezar(); }
    }

    @Override protected void onPause() { super.onPause(); Escucha.alEscribir = () -> { }; }

    private void pintar() {
        boolean lista = Escucha.viva != null;
        permiso.setEnabled(!lista);
        empezar.setEnabled(lista && !Escucha.enMarcha);
        copiar.setEnabled(Escucha.informe.length() > 0 && !Escucha.enMarcha);
        texto.setText(Escucha.informe.length() > 0 ? Escucha.informe : lista
            ? "\nElige la app: se abre y suena un vídeo. A los 14 segundos esta app le manda otro.\n\nCuando cambie de vídeo (o a los 25 segundos, aunque no cambie), apaga la pantalla y espera un minuto. Luego vuelve aquí."
            : "\nHace falta un permiso para mandar en la reproducción de YouTube. Esta app no lee tus notificaciones ni usa internet.");
    }
}
