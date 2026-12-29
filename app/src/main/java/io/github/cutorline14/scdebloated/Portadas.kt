package io.github.cutorline14.scdebloated

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.util.LruCache
import android.widget.ImageView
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

    /* ---------- Las pequeñas de las listas ---------- */
    private val pequenas = LruCache<String, Bitmap>(200)
    private val esperan = mutableMapOf<String, MutableSet<ImageView>>() // dirección → quién la quiere: la misma puede salir en varias filas
    private val descargas = Executors.newFixedThreadPool(3)
    private val alaVista = Handler(Looper.getMainLooper())

    /** La pone en [vista], ahora o cuando llegue, salvo que para entonces ya enseñe otra. Se llama desde la pantalla. */
    fun ponerEn(vista: ImageView, direccion: String) {
        if (vista.tag == direccion && vista.drawable != null) return
        vista.tag = direccion
        vista.setImageBitmap(pequenas[direccion])
        if (pequenas[direccion] != null || !sirve(direccion)) return
        esperan[direccion]?.let { it += vista; return }
        esperan[direccion] = mutableSetOf(vista)
        val contexto = vista.context.applicationContext
        descargas.execute {
            val foto = cargar(contexto, direccion, 200)?.let { if (it.width > 240) Bitmap.createScaledBitmap(it, 200, 200 * it.height / it.width, true) else it }
            alaVista.post {
                if (foto != null) pequenas.put(direccion, foto)
                for (v in esperan.remove(direccion).orEmpty()) if (v.tag == direccion) v.setImageBitmap(foto)
            }
        }
    }

    /* ---------- Tu foto de SoundCloud, para las canciones del móvil que no traen ---------- */
    private fun memoria(contexto: Context) = File(contexto.filesDir, "perfil.jpg") // guardada, para que salga también sin conexión
    private fun ajustes(contexto: Context) = contexto.getSharedPreferences("local", Context.MODE_PRIVATE)

    private fun tuFoto(contexto: Context) = memoria(contexto).takeIf { it.exists() }?.readBytes()

    fun olvidarFoto(contexto: Context) {
        memoria(contexto).delete()
        ajustes(contexto).edit().remove("foto").apply()
        bajando = ""
    }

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
