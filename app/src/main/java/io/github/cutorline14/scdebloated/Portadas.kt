package io.github.cutorline14.scdebloated

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadataRetriever
import android.net.Uri
import java.net.URL

/** Las portadas, vengan de SoundCloud o de dentro de un archivo del móvil. Se llama siempre fuera de la pantalla. */
object Portadas {
    const val DEL_MOVIL = "local:"

    fun sirve(direccion: String) = direccion.startsWith("https://") || direccion.startsWith(DEL_MOVIL)

    fun cargar(contexto: Context, direccion: String, lado: Int = 800): Bitmap? = runCatching {
        if (direccion.startsWith("https://")) URL(direccion).openStream().use(BitmapFactory::decodeStream)
        else dentroDe(contexto, Uri.parse(direccion.removePrefix(DEL_MOVIL)))?.let { reducida(it, lado) }
    }.getOrNull()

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
