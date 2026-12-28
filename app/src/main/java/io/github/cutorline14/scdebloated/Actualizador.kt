package io.github.cutorline14.scdebloated

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageInstaller
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Log
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

private const val ULTIMA = "https://api.github.com/repos/Cutorline14/SoundCloud-Debloated-Android/releases/latest"

/** Busca una versión nueva de la app en GitHub y la instala. Android siempre pide que lo confirmes. */
object Actualizador {
    private val fondo = Executors.newSingleThreadExecutor()
    private val pantalla = Handler(Looper.getMainLooper())

    class Nueva(val version: String, val direccion: String)

    /** Devuelve la versión nueva, o nada si estás al día. [alSaber] recibe también si se ha podido mirar. */
    fun buscar(contexto: Context, alSaber: (Nueva?, Boolean) -> Unit) = fondo.execute {
        val mirado = runCatching {
            val datos = JSONObject((URL(ULTIMA).openConnection() as HttpURLConnection).run { connectTimeout = 10_000; inputStream.bufferedReader().readText() })
            val version = datos.getString("tag_name").removePrefix("v")
            val nombre = if (Build.SUPPORTED_64_BIT_ABIS.isNotEmpty()) "SC-Debloated-$version.apk" else "SC-Debloated-$version-moviles-antiguos.apk"
            val archivos = datos.getJSONArray("assets")
            val direccion = (0 until archivos.length()).map(archivos::getJSONObject).first { it.getString("name") == nombre }.getString("browser_download_url")
            Nueva(version, direccion).takeIf { esMayor(version, instalada(contexto)) }
        }.onFailure { Log.i("SCD", "Sin datos de versiones nuevas: $it") }
        pantalla.post { alSaber(mirado.getOrNull(), mirado.isSuccess) }
    }

    fun instalada(contexto: Context) = contexto.packageManager.getPackageInfo(contexto.packageName, 0).versionName ?: "0"

    private fun esMayor(a: String, b: String): Boolean {
        val (x, y) = listOf(a, b).map { v -> v.split(".").map { it.toIntOrNull() ?: 0 } }
        for (i in 0 until maxOf(x.size, y.size)) {
            val resta = (x.getOrNull(i) ?: 0) - (y.getOrNull(i) ?: 0)
            if (resta != 0) return resta > 0
        }
        return false
    }

    /** Android comprueba que lleve la misma firma: si no es de este repositorio, no la instala. */
    fun instalar(contexto: Context, nueva: Nueva, alFallar: () -> Unit) = fondo.execute {
        runCatching {
            val instalador = contexto.packageManager.packageInstaller
            val id = instalador.createSession(PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL))
            instalador.openSession(id).use { sesion ->
                sesion.openWrite("apk", 0, -1).use { salida ->
                    URL(nueva.direccion).openStream().use { it.copyTo(salida) }
                    sesion.fsync(salida)
                }
                val aviso = PendingIntent.getBroadcast(contexto, id, Intent(contexto, AlInstalar::class.java),
                    if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
                sesion.commit(aviso.intentSender)
            }
        }.onFailure { Log.e("SCD", "No se ha podido instalar", it); pantalla.post(alFallar) }
    }
}

/** Android contesta aquí: casi siempre, para enseñar su ventana de «¿Quieres actualizar?». */
class AlInstalar : BroadcastReceiver() {
    @Suppress("DEPRECATION")
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.getIntExtra(PackageInstaller.EXTRA_STATUS, -1) != PackageInstaller.STATUS_PENDING_USER_ACTION) return
        intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)?.let { context.startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }
}
