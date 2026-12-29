package io.github.cutorline14.pruebayoutube;

import android.app.Activity;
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
        empezar = boton("2. Empezar la prueba", this::empezar);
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

    private void empezar() {
        Escucha.viva.empezar();
        // El menú de Android «Abrir con», con todas las apps que tengas. La prueba mira después cuál suena
        Intent video = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse("https://www.youtube.com/watch?v=dQw4w9WgXcQ"));
        try { startActivity(Intent.createChooser(video, "Elige YouTube")); }
        catch (RuntimeException e) { Toast.makeText(this, "Abre tú YouTube y pon una canción", Toast.LENGTH_LONG).show(); }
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
            ? "\n1. Pulsa «Empezar la prueba».\n2. Elige YouTube en el menú. Si no se abre, sal, abre tú YouTube como siempre y pon una canción: vale igual.\n3. Esta app le cambiará la canción sola.\n4. Cuando salga el aviso «Ahora apaga la pantalla», apágala un minuto.\n5. Vuelve aquí y copia el resultado."
            : "\nHace falta un permiso para mandar en la reproducción de YouTube. Esta app no lee tus notificaciones ni usa internet.");
    }
}
