package io.github.cutorline14.scdebloated

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import android.os.ParcelFileDescriptor
import java.io.File
import java.io.FileNotFoundException
import java.net.URL

/** Le da al coche los dibujos de sus botones y las portadas, que solo los acepta como dirección de la app. No enseña nada más. */
class Fichas : ContentProvider() {
    override fun onCreate() = true
    override fun getType(uri: Uri) = "image/png"

    override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor {
        uri.getQueryParameter("de")?.let { return ParcelFileDescriptor.open(portada(it), ParcelFileDescriptor.MODE_READ_ONLY) }
        val icono = ICONOS[uri.lastPathSegment] ?: throw FileNotFoundException(uri.toString())
        Paleta.cargar(context!!)
        return openPipeHelper(uri, "image/png", null, Dibujo.ficha(context!!, icono)) { salida, _, _, _, imagen ->
            // Si el coche deja de escuchar a medias, no pasa nada
            runCatching { ParcelFileDescriptor.AutoCloseOutputStream(salida.dup()).use { imagen!!.compress(Bitmap.CompressFormat.PNG, 100, it) } }
        }
    }

    /** Se baja una vez. Solo se admiten imágenes de SoundCloud. */
    private fun portada(direccion: String): File {
        if (!esDeSoundCloud(direccion)) throw FileNotFoundException(direccion)
        val guardada = File(File(context!!.cacheDir, "coche").apply { mkdirs() }, "%08x".format(direccion.hashCode()))
        if (!guardada.exists()) runCatching {
            val aMedias = File.createTempFile("baja", null, guardada.parentFile)
            URL(direccion).openStream().use { entra -> aMedias.outputStream().use(entra::copyTo) }
            aMedias.renameTo(guardada)
        }.onFailure { throw FileNotFoundException(it.toString()) }
        return guardada
    }

    override fun query(uri: Uri, projection: Array<String>?, selection: String?, selectionArgs: Array<String>?, sortOrder: String?) = null
    override fun insert(uri: Uri, values: ContentValues?) = null
    override fun update(uri: Uri, values: ContentValues?, selection: String?, selectionArgs: Array<String>?) = 0
    override fun delete(uri: Uri, selection: String?, selectionArgs: Array<String>?) = 0

    companion object {
        private val ICONOS = mapOf("seguir" to R.drawable.i_play, "likes" to R.drawable.i_likes, "playlists" to R.drawable.i_listas, "refrescar" to R.drawable.i_refrescar)
        private fun esDeSoundCloud(direccion: String) = Uri.parse(direccion).run { scheme == "https" && host.orEmpty().endsWith(".sndcdn.com") }

        fun foto(contexto: Context, direccion: String): Uri? = if (!esDeSoundCloud(direccion)) null else
            Uri.parse("content://${contexto.packageName}.fichas/portada").buildUpon().appendQueryParameter("de", direccion).build()

        /** Lleva los colores en la dirección: si los cambias, el coche sabe que tiene que pedirla otra vez. */
        fun direccion(contexto: Context, cual: String): Uri = Uri.parse("content://${contexto.packageName}.fichas/%08x%08x/$cual".format(Paleta.tarjeta, Paleta.acento))
    }
}
