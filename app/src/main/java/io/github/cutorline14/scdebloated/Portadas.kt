package io.github.cutorline14.scdebloated

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Handler
import android.os.Looper
import java.io.File
import java.net.URL
import java.util.concurrent.Executors

/** Las portadas, vengan de SoundCloud o de dentro de un archivo del móvil. Se llama siempre fuera de la pantalla. */
object Portadas {
    const val DEL_MOVIL = "local:"

    fun sirve(direccion: String) = direccion.startsWith("https://") || direccion.startsWith(DEL_MOVIL)

    fun cargar(contexto: Context, direccion: String, lado: Int = 800): Bitmap? = runCatching {
        if (direccion.startsWith("https://")) URL(direccion).openStream().use(BitmapFactory::decodeStream)
        else {
            val suya = runCatching { dentroDe(contexto, Uri.parse(direccion.removePrefix(DEL_MOVIL))) }.getOrNull()
            (suya ?: tuFoto(contexto))?.let { reducida(it, lado) }
        }
    }.getOrNull()

    /* ---------- Tu foto de SoundCloud, para las canciones del móvil que no traen ---------- */
    private fun memoria(contexto: Context) = File(contexto.filesDir, "perfil.jpg") // guardada, para que salga también sin conexión
    private fun ajustes(contexto: Context) = contexto.getSharedPreferences("local", Context.MODE_PRIVATE)

    private fun tuFoto(contexto: Context) = memoria(contexto).takeIf { it.exists() }?.readBytes()

    /** Se llama con cada dato de la web: solo hace algo si has cambiado de foto. */
    fun apuntarFoto(contexto: Context, direccion: String, alCambiar: () -> Unit) {
        if (!direccion.startsWith("https://") || direccion == ajustes(contexto).getString("foto", "") || direccion == bajando) return
        bajando = direccion
        fondo.execute {
            runCatching {
                memoria(contexto).writeBytes(URL(direccion).openStream().use { it.readBytes() })
                ajustes(contexto).edit().putString("foto", direccion).apply()
                Handler(Looper.getMainLooper()).post(alCambiar)
            }
        }
    }
    private var bajando = ""
    private val fondo = Executors.newSingleThreadExecutor()

    private fun dentroDe(contexto: Context, archivo: Uri): ByteArray? {
        val lector = MediaMetadataRetriever()
        return try { lector.setDataSource(contexto, archivo); lector.embeddedPicture } finally { lector.release() }
    }

    // Algunas traen fotos enormes: se abren ya reducidas
    private fun reducida(datos: ByteArray, lado: Int): Bitmap? {
        val medidas = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(datos, 0, datos.size, medidas)
        var entre = 1
        while (minOf(medidas.outWidth, medidas.outHeight) / (entre * 2) >= lado) entre *= 2
        return BitmapFactory.decodeByteArray(datos, 0, datos.size, BitmapFactory.Options().apply { inSampleSize = entre })
    }
}
