package io.github.cutorline14.scdebloated

import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import org.json.JSONObject

/** Tus me gusta y tus playlists, para elegir desde el coche. Se le piden a la web y se recuerdan un rato. */
object Listas {
    const val LIKES = "/you/likes"
    const val PLAYLISTS = "playlists"
    private const val VALEN = 10 * 60_000L
    private const val PACIENCIA = 30_000L

    class Ficha(val ruta: String, val titulo: String, val detalle: String, val foto: String)
    private class Guardada(val fichas: List<Ficha>, val cuando: Long)
    private class Espera(val seRinde: Runnable) { val quienes = mutableListOf<(List<Ficha>?) -> Unit>() }

    private val guardadas = mutableMapOf<String, Guardada>()
    private val esperas = mutableMapOf<String, Espera>()
    private val reloj = Handler(Looper.getMainLooper())

    /** Da la lista, o nada si no se ha podido traer. Con [fresca] se vuelve a pedir aunque se acabe de ver. */
    fun pedir(cual: String, fresca: Boolean, alTener: (List<Ficha>?) -> Unit) {
        val guardada = guardadas[cual]
        if (!fresca && guardada != null && SystemClock.elapsedRealtime() - guardada.cuando < VALEN) return alTener(guardada.fichas)
        esperas[cual]?.let { it.quienes += alTener; return }
        val espera = Espera { contestar(cual, guardada?.fichas) }
        espera.quienes += alTener
        esperas[cual] = espera
        reloj.postDelayed(espera.seRinde, PACIENCIA)
        Motor.pedirLista(cual)
    }

    /** Al cerrar la sesión: eran de esa cuenta. */
    fun olvidar() = guardadas.clear()

    fun llegar(mensaje: JSONObject) {
        val cual = mensaje.getString("cual")
        val fichas = mensaje.optJSONArray("lista")?.let { lista ->
            List(lista.length()) { i -> lista.getJSONObject(i).run { Ficha(getString("ruta"), getString("titulo"), getString("detalle"), getString("foto")) } }
        }
        if (fichas != null) guardadas[cual] = Guardada(fichas, SystemClock.elapsedRealtime())
        contestar(cual, fichas ?: guardadas[cual]?.fichas)
    }

    private fun contestar(cual: String, fichas: List<Ficha>?) {
        val espera = esperas.remove(cual) ?: return
        reloj.removeCallbacks(espera.seRinde)
        espera.quienes.forEach { it(fichas) }
    }
}
