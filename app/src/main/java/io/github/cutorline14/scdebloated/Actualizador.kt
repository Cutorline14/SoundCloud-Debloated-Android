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
import android.widget.Toast
import org.json.JSONObject
import java.io.InputStream
import java.io.OutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

private const val ULTIMA = "https://api.github.com/repos/Cutorline14/SoundCloud-Debloated-Android/releases/latest"

/** Busca una versión nueva de la app en GitHub, la descarga y la instala. Android siempre pide que lo confirmes. */
object Actualizador {
    enum class Paso { QUIETO, BUSCANDO, BAJANDO, INSTALANDO }
    class Nueva(val version: String, val direccion: String, val tamano: Long)

    private val fondo = Executors.newSingleThreadExecutor()
    private val pantalla = Handler(Looper.getMainLooper())

    /** La versión que se ha encontrado, por qué va y cuánto lleva bajado, de 0 a 100. Solo se tocan desde la pantalla. */
    var nueva: Nueva? = null; private set
    var paso = Paso.QUIETO; private set
    var porcentaje = 0; private set
    var alCambiar: (() -> Unit)? = null

    private fun poner(cual: Paso, cuanto: Int = 0) { paso = cual; porcentaje = cuanto; alCambiar?.invoke() }

    /** Mira si hay una versión nueva. [alSaber] recibe si se ha podido mirar. */
    fun buscar(contexto: Context, alSaber: (Boolean) -> Unit = {}) {
        if (paso != Paso.QUIETO) return
        poner(Paso.BUSCANDO)
        fondo.execute {
            val mirado = runCatching {
                val datos = JSONObject(abrir(ULTIMA).inputStream.bufferedReader().readText())
                val version = datos.getString("tag_name").removePrefix("v")
                val nombre = if (Build.SUPPORTED_64_BIT_ABIS.isNotEmpty()) "SC-Debloated-$version.apk" else "SC-Debloated-$version-moviles-antiguos.apk"
                val archivos = datos.getJSONArray("assets")
                val archivo = (0 until archivos.length()).map(archivos::getJSONObject).first { it.getString("name") == nombre }
                Nueva(version, archivo.getString("browser_download_url"), archivo.getLong("size")).takeIf { esMayor(version, instalada(contexto)) }
            }.onFailure { Log.i("SCD", "Sin datos de versiones nuevas: $it") }
            pantalla.post {
                if (mirado.isSuccess) nueva = mirado.getOrNull()
                Log.i("SCD", "Versión nueva: ${nueva?.version}")
                poner(Paso.QUIETO)
                alSaber(mirado.isSuccess)
            }
        }
    }

    private fun abrir(direccion: String) = (URL(direccion).openConnection() as HttpURLConnection).apply { connectTimeout = 15_000; readTimeout = 30_000 }

    fun instalada(contexto: Context) = contexto.packageManager.getPackageInfo(contexto.packageName, 0).versionName ?: "0"

    private fun esMayor(a: String, b: String): Boolean {
        val (x, y) = listOf(a, b).map { v -> v.split(".").map { it.toIntOrNull() ?: 0 } }
        for (i in 0 until maxOf(x.size, y.size)) {
            val resta = (x.getOrNull(i) ?: 0) - (y.getOrNull(i) ?: 0)
            if (resta != 0) return resta > 0
        }
        return false
    }

    /** Descarga la que se ha encontrado y se la da a Android, que comprueba que lleve la misma firma: si no, no la instala. */
    fun instalar(contexto: Context, alFallar: () -> Unit) {
        val esta = nueva ?: return
        if (paso != Paso.QUIETO) return
        poner(Paso.BAJANDO)
        fondo.execute {
            val instalador = contexto.packageManager.packageInstaller
            var id = -1
            runCatching {
                id = instalador.createSession(PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL))
                instalador.openSession(id).use { sesion ->
                    sesion.openWrite("apk", 0, esta.tamano).use { salida -> abrir(esta.direccion).inputStream.use { bajar(it, salida, esta.tamano) }; sesion.fsync(salida) }
                    pantalla.post { poner(Paso.INSTALANDO) }
                    val aviso = PendingIntent.getBroadcast(contexto, id, Intent(contexto, AlInstalar::class.java), if (Build.VERSION.SDK_INT >= 31) PendingIntent.FLAG_MUTABLE else 0)
                    sesion.commit(aviso.intentSender)
                }
            }.onFailure {
                Log.e("SCD", "No se ha podido instalar", it)
                if (id >= 0) runCatching { instalador.abandonSession(id) } // no deja la descarga a medias ocupando sitio
                pantalla.post { poner(Paso.QUIETO); alFallar() }
            }
        }
    }

    private fun bajar(entrada: InputStream, salida: OutputStream, tamano: Long) {
        val trozo = ByteArray(1 shl 16)
        var van = 0L
        var dicho = 0
        while (true) {
            val leidos = entrada.read(trozo)
            if (leidos < 0) break
            salida.write(trozo, 0, leidos)
            van += leidos
            val cuanto = (van * 100 / tamano).toInt()
            if (cuanto != dicho) { dicho = cuanto; pantalla.post { if (paso == Paso.BAJANDO) poner(Paso.BAJANDO, cuanto) } }
        }
        check(van == tamano) { "Descarga cortada: $van de $tamano" }
    }

    /** Lo que ha contestado Android: si dices que no o falla, el botón vuelve a servir. */
    fun alTerminar(contexto: Context, resultado: Int, detalle: String?) {
        Log.i("SCD", "Instalación: $resultado $detalle")
        poner(Paso.QUIETO)
        if (resultado != PackageInstaller.STATUS_SUCCESS && resultado != PackageInstaller.STATUS_FAILURE_ABORTED) Toast.makeText(contexto, Idioma.envolver(contexto).getString(R.string.no_instalada), Toast.LENGTH_LONG).show()
    }
}

/** Android contesta aquí: primero, para enseñar su ventana de «¿Quieres actualizar?»; luego, con lo que ha pasado. */
class AlInstalar : BroadcastReceiver() {
    @Suppress("DEPRECATION")
    override fun onReceive(context: Context, intent: Intent) {
        val resultado = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE)
        if (resultado != PackageInstaller.STATUS_PENDING_USER_ACTION) return Actualizador.alTerminar(context, resultado, intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE))
        intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT)?.let { context.startActivity(it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }
}
