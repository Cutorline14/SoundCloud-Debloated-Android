package io.github.cutorline14.scdebloated

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import android.os.ParcelFileDescriptor
import java.io.FileNotFoundException

/** Le da al coche los dibujos de sus botones, que solo los acepta como dirección. No enseña nada más de la app. */
class Fichas : ContentProvider() {
    override fun onCreate() = true
    override fun getType(uri: Uri) = "image/png"

    override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor {
        val icono = ICONOS[uri.lastPathSegment] ?: throw FileNotFoundException(uri.toString())
        Paleta.cargar(context!!)
        return openPipeHelper(uri, "image/png", null, Dibujo.ficha(context!!, icono)) { salida, _, _, _, imagen ->
            // Si el coche deja de escuchar a medias, no pasa nada
            runCatching { ParcelFileDescriptor.AutoCloseOutputStream(salida.dup()).use { imagen!!.compress(Bitmap.CompressFormat.PNG, 100, it) } }
        }
    }

    override fun query(uri: Uri, projection: Array<String>?, selection: String?, selectionArgs: Array<String>?, sortOrder: String?) = null
    override fun insert(uri: Uri, values: ContentValues?) = null
    override fun update(uri: Uri, values: ContentValues?, selection: String?, selectionArgs: Array<String>?) = 0
    override fun delete(uri: Uri, selection: String?, selectionArgs: Array<String>?) = 0

    companion object {
        private val ICONOS = mapOf("seguir" to R.drawable.i_play, "likes" to R.drawable.i_likes)

        /** Lleva los colores en la dirección: si los cambias, el coche sabe que tiene que pedirla otra vez. */
        fun direccion(contexto: Context, cual: String): Uri = Uri.parse("content://${contexto.packageName}.fichas/%08x%08x/$cual".format(Paleta.tarjeta, Paleta.acento))
    }
}
