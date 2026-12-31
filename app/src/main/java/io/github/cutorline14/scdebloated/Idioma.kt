package io.github.cutorline14.scdebloated

import android.content.Context
import android.content.res.Configuration
import java.util.Locale

/** El idioma de la app, que va a la par con el de SoundCloud. Hasta que eliges uno, la app usa el del móvil. */
object Idioma {
    /** Todos los de SoundCloud, con su código y el nombre que les da. */
    val TODOS = listOf("de" to "Deutsch", "en" to "English", "es" to "Español", "fr" to "Français", "it" to "Italiano", "nl" to "Nederlands", "pl" to "Polski", "pt_BR" to "Português (Brasil)", "sv" to "Svenska")

    private fun guardado(contexto: Context) = contexto.getSharedPreferences("aspecto", Context.MODE_PRIVATE)
    fun elegido(contexto: Context): String = guardado(contexto).getString("idioma", "")!!
    fun actual(contexto: Context): String = elegido(contexto).ifEmpty { val delMovil = Locale.getDefault().language; TODOS.map { it.first }.find { it.startsWith(delMovil) } ?: "en" }
    fun nombre(contexto: Context): String = TODOS.toMap().getValue(actual(contexto))
    /** El mismo, como lo entiende Android: SoundCloud escribe pt_BR y Android, pt-BR. */
    fun local(cual: String): Locale = Locale.forLanguageTag(cual.replace('_', '-'))
    /** El mismo, para el navegador que lleva dentro, que quiere siempre el país. */
    fun delMotor(contexto: Context) = local(actual(contexto)).let { if (it.country.isNotEmpty()) it.toLanguageTag() else mapOf("en" to "en-US", "es" to "es-ES", "sv" to "sv-SE")[it.language] ?: it.language }
    fun elegir(contexto: Context, cual: String) = guardado(contexto).edit().putString("idioma", cual).apply()

    /** Hace que los textos de una pantalla o de un servicio salgan en el idioma elegido. */
    fun envolver(base: Context): Context {
        val cual = elegido(base).ifEmpty { return base }
        return base.createConfigurationContext(Configuration(base.resources.configuration).apply { setLocale(local(cual)) })
    }
}
