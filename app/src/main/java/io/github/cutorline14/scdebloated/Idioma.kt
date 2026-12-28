package io.github.cutorline14.scdebloated

import android.content.Context
import android.content.res.Configuration
import java.util.Locale

/** El idioma de la app, que va a la par con el de SoundCloud. Hasta que eliges uno, la app usa el del móvil. */
object Idioma {
    /** Los que habla la app, con el nombre que les da SoundCloud. */
    val TODOS = listOf("es" to "Español", "en" to "English")

    private fun guardado(contexto: Context) = contexto.getSharedPreferences("aspecto", Context.MODE_PRIVATE)
    fun elegido(contexto: Context): String = guardado(contexto).getString("idioma", "")!!
    fun actual(contexto: Context): String = elegido(contexto).ifEmpty { if (Locale.getDefault().language == "es") "es" else "en" }
    fun elegir(contexto: Context, cual: String) = guardado(contexto).edit().putString("idioma", cual).apply()

    /** Hace que los textos de una pantalla o de un servicio salgan en el idioma elegido. */
    fun envolver(base: Context): Context {
        val cual = elegido(base).ifEmpty { return base }
        return base.createConfigurationContext(Configuration(base.resources.configuration).apply { setLocale(Locale.forLanguageTag(cual)) })
    }
}
