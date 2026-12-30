package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.GridLayout
import android.widget.ImageButton
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.SeekBar
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import kotlin.concurrent.thread

/** Los ajustes de la app: el color, el script, uBlock Origin y las versiones. */
@SuppressLint("ViewConstructor")
class Ajustes(private val pantalla: Activity, private val alPintar: () -> Unit, private val alPedirCarpeta: () -> Unit, private val alSalir: () -> Unit) : LinearLayout(pantalla) {
    private val contenido = LinearLayout(pantalla).apply { orientation = VERTICAL; setPadding(dp(16), 0, dp(16), dp(24)) }

    private val rollo = ScrollView(pantalla).apply { addView(contenido); isVerticalScrollBarEnabled = false }
    /** Por dónde vas, para seguir ahí al cambiar de color. */
    val posicion get() = rollo.scrollY

    init {
        orientation = VERTICAL
        visibility = GONE
        isClickable = true
        setBackgroundColor(Paleta.fondo)
        addView(LinearLayout(pantalla).apply {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(8), dp(8), dp(16), dp(8))
            addView(ImageButton(pantalla).apply {
                setImageResource(R.drawable.i_cerrar)
                contentDescription = pantalla.getString(R.string.cerrar)
                setBackgroundColor(0)
                setColorFilter(Paleta.texto)
                setOnClickListener { cerrar() }
            }, LayoutParams(dp(48), dp(48)))
            addView(texto(pantalla.getString(R.string.opciones), 24f, Paleta.texto, true).apply { setPadding(dp(8), 0, 0, 0) })
        })
        addView(rollo, LayoutParams(MATCH_PARENT, 0, 1f))
        var antes = Actualizador.nueva
        Actualizador.alCambiar = {
            if (visibility == VISIBLE && antes?.version != Actualizador.nueva?.version) { rellenar(); rollo.post { rollo.smoothScrollTo(0, 0) } } else pintarBoton()
            antes = Actualizador.nueva
        }
    }

    fun abrir(animado: Boolean = true, desde: Int = 0) {
        rellenar()
        visibility = VISIBLE
        rollo.post { rollo.scrollTo(0, desde) }
        if (animado) { alpha = 0f; animate().alpha(1f).setDuration(150).start() }
    }

    fun cerrar() { animate().alpha(0f).setDuration(120).withEndAction { visibility = GONE; alpha = 1f }.start() }

    private fun rellenar() {
        contenido.removeAllViews()
        if (Actualizador.nueva != null) version()

        titulo(R.string.color)
        contenido.addView(tarjeta().apply {
            addView(muestras())
            if (Paleta.elegida == Paleta.PROPIA) addView(mezclador())
            addView(texto(pantalla.getString(R.string.color_onda), 13f, Paleta.suave).apply { setPadding(dp(8), dp(12), 0, dp(6)) })
            addView(dosOpciones(R.string.naranja, R.string.del_tema, Paleta.ondaNaranja) { Paleta.ondaNaranja = it; rellenar() })
        })

        titulo(R.string.local)
        contenido.addView(tarjeta().apply {
            addView(interruptor(R.string.en_el_movil, R.string.que_local, Local.encendida) { si ->
                Local.encendida = si
                if (si) Local.mirar()
                alPintar()
                if (si && Local.carpeta.isEmpty()) alPedirCarpeta()
            })
            if (Local.encendida) addView(entrada(pantalla.getString(R.string.carpeta), Local.carpeta, R.string.que_carpeta) { alPedirCarpeta() })
        })

        titulo(R.string.idioma)
        contenido.addView(tarjeta().apply { addView(idiomas()) })

        titulo(R.string.traduccion)
        contenido.addView(tarjeta().apply {
            addView(interruptor(R.string.traducir_comentarios, R.string.que_traducir, Traductor.encendido(pantalla)) { si -> val y = posicion; Traductor.encender(pantalla, si); rellenar(); rollo.post { rollo.scrollTo(0, y) } })
            addView(entrada(pantalla.getString(R.string.traducir_a), Traductor.nombre(pantalla, Traductor.idioma(pantalla)), R.string.que_traducir_a) { elegirIdioma() })
            addView(entrada(pantalla.getString(R.string.ia), pantalla.getString(if (Gemini.clave(pantalla).isEmpty()) R.string.sin_clave else R.string.puesta), R.string.que_ia) { pedirClave() })
        })

        titulo(R.string.extensiones)
        contenido.addView(tarjeta().apply {
            addView(entrada("SoundCloud Debloated", Motor.versionGuion + if (Motor.guionNuevo.isEmpty()) "" else " → ${Motor.guionNuevo}", R.string.que_guion) { cerrar(); Motor.orden("opciones") })
            addView(entrada("uBlock Origin", Motor.ublock?.metaData?.version ?: pantalla.getString(R.string.instalando), R.string.que_ublock) { cerrar(); Motor.abrirUblock() })
        })

        val perfil = Motor.estado.optString("perfil")
        if (perfil.isNotEmpty()) {
            titulo(R.string.cuenta)
            contenido.addView(tarjeta().apply {
                addView(entrada(pantalla.getString(R.string.perfil), "", R.string.que_perfil) { cerrar(); Motor.ir(perfil) })
                addView(entrada(pantalla.getString(R.string.ajustes_cuenta), "", R.string.que_cuenta) { cerrar(); Motor.ir("/settings") })
                addView(entrada(pantalla.getString(R.string.salir), "", R.string.que_salir) { preguntarSalir() })
            })
        }

        if (Actualizador.nueva == null) version()
    }

    /** La versión y su botón. Si hay una nueva, va arriba del todo. */
    private fun version() {
        titulo(R.string.versiones)
        contenido.addView(tarjeta().apply {
            addView(entrada(pantalla.getString(R.string.app), Actualizador.instalada(pantalla), R.string.que_actualizar) { actualizarLoDemas() })
            addView(botonActualizar, LayoutParams(MATCH_PARENT, dp(48)).apply { setMargins(dp(8), dp(4), dp(8), dp(8)) })
        })
        pintarBoton()
    }
    private val botonActualizar get() = texto("", 16f, Paleta.sobreAcento, true).apply {
        gravity = Gravity.CENTER
        background = Dibujo.pulsable(Paleta.acento, dp(24))
        setOnClickListener { actualizarApp() }
        boton = this
    }
    private var boton: TextView? = null

    private fun pintarBoton() {
        boton?.text = when (Actualizador.paso) {
            Actualizador.Paso.BUSCANDO -> pantalla.getString(R.string.buscando)
            Actualizador.Paso.BAJANDO -> pantalla.getString(R.string.bajando, Actualizador.porcentaje)
            Actualizador.Paso.INSTALANDO -> pantalla.getString(R.string.instalando_app)
            Actualizador.Paso.QUIETO -> Actualizador.nueva?.let { pantalla.getString(R.string.actualizar_a, it.version) } ?: pantalla.getString(R.string.actualizar)
        }
    }

    private fun preguntarSalir() = AlertDialog.Builder(pantalla, android.R.style.Theme_DeviceDefault_Dialog_Alert)
        .setMessage(R.string.seguro_salir)
        .setPositiveButton(R.string.salir) { _, _ -> cerrar(); alSalir() }
        .setNegativeButton(R.string.cancelar, null)
        .show()

    /** A qué idioma se traducen los comentarios. No cambia el de la app. */
    private fun elegirIdioma() {
        val todos = listOf("" to pantalla.getString(R.string.el_de_la_app, Traductor.nombre(pantalla, Idioma.actual(pantalla)))) + Traductor.idiomas(pantalla)
        AlertDialog.Builder(pantalla, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle(R.string.traducir_a)
            .setSingleChoiceItems(todos.map { it.second }.toTypedArray(), todos.indexOfFirst { it.first == Traductor.elegido(pantalla) }) { ventana, cual ->
                val y = posicion
                Traductor.elegir(pantalla, todos[cual].first)
                ventana.dismiss()
                rellenar()
                rollo.post { rollo.scrollTo(0, y) }
            }
            .setNegativeButton(R.string.cancelar, null)
            .show()
    }

    /** Tu clave de Gemini. Al guardarla se prueba con una frase, para saber ya si vale. */
    private fun pedirClave() {
        val puesta = Gemini.clave(pantalla)
        val campo = EditText(pantalla).apply { setText(puesta); setHint(R.string.pega_clave); setSingleLine(); inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD }
        AlertDialog.Builder(pantalla, android.R.style.Theme_DeviceDefault_Dialog_Alert)
            .setTitle(R.string.ia)
            .setMessage(R.string.como_ia)
            .setView(FrameLayout(pantalla).apply { setPadding(dp(20), 0, dp(20), 0); addView(campo) })
            .setPositiveButton(R.string.guardar) { _, _ -> guardarClave(campo.text.toString().trim()) }
            .setNeutralButton(R.string.conseguir_clave) { _, _ -> runCatching { pantalla.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(Gemini.PEDIR_CLAVE))) } }
            .setNegativeButton(R.string.cancelar, null)
            .show()
    }

    private fun guardarClave(clave: String) {
        Gemini.guardar(pantalla, clave)
        val y = posicion
        rellenar()
        rollo.post { rollo.scrollTo(0, y) }
        if (clave.isEmpty()) return
        val decir = { que: String -> pantalla.runOnUiThread { Toast.makeText(pantalla, que, Toast.LENGTH_LONG).show() } }
        decir(pantalla.getString(R.string.probando_clave))
        thread {
            val prueba = "yo this drop goes crazy fr fr, absolute banger"
            decir(runCatching { pantalla.getString(R.string.clave_bien, Gemini.traducir(clave, listOf(prueba), Idioma.actual(pantalla)).values.first()) }
                .getOrElse { Motor.probar("Gemini: $it"); pantalla.getString((it as? Gemini.Fallo)?.aviso ?: R.string.ia_no_contesta) })
        }
    }

    private fun decir(que: Int) = Toast.makeText(pantalla, que, Toast.LENGTH_LONG).show()

    /** Un solo toque: busca, descarga e instala. Android pregunta antes de ponerla. */
    private fun actualizarApp() {
        if (Actualizador.nueva != null) return Actualizador.instalar(pantalla) { decir(R.string.no_instalada) }
        Actualizador.buscar(pantalla) { mirado ->
            if (Actualizador.nueva != null) actualizarApp() else decir(if (mirado) R.string.al_dia else R.string.app_sin_mirar)
        }
    }

    /** uBlock Origin y el script, que se ponen solos. */
    private fun actualizarLoDemas() {
        decir(R.string.buscando)
        Motor.buscarActualizaciones { if (visibility == VISIBLE) rellenar(); decir(R.string.al_dia) }
    }

    /* ---------- Colores ---------- */
    private fun muestras() = GridLayout(pantalla).apply {
        columnCount = 4
        for (opcion in Paleta.opciones(pantalla)) addView(LinearLayout(pantalla).apply {
            orientation = VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(0, dp(10), 0, dp(10))
            addView(View(pantalla).apply {
                background = GradientDrawable().apply {
                    shape = GradientDrawable.OVAL
                    if (opcion.id == Paleta.PROPIA) { // un arcoíris: es la que se elige a mano
                        gradientType = GradientDrawable.SWEEP_GRADIENT
                        colors = IntArray(7) { Color.HSVToColor(floatArrayOf(it * 60f, .6f, 1f)) }
                    } else setColor(opcion.acento)
                    if (opcion.id == Paleta.elegida) setStroke(dp(4), Paleta.texto)
                }
            }, LayoutParams(dp(52), dp(52)))
            addView(texto(pantalla.getString(opcion.nombre), 12f, if (opcion.id == Paleta.elegida) Paleta.texto else Paleta.suave).apply { gravity = Gravity.CENTER; setPadding(0, dp(6), 0, 0) }, LayoutParams(MATCH_PARENT, WRAP_CONTENT))
            contentDescription = pantalla.getString(opcion.nombre)
            setOnClickListener { cambiar(opcion.id) }
        }, GridLayout.LayoutParams(GridLayout.spec(GridLayout.UNDEFINED), GridLayout.spec(GridLayout.UNDEFINED, 1f)).apply { width = 0 })
    }

    fun alCambiarCarpeta() { if (visibility == VISIBLE) rellenar() }

    /** Dos botones juntos, de los que siempre hay uno puesto. */
    private fun dosOpciones(una: Int, otra: Int, primera: Boolean, alElegir: (Boolean) -> Unit) = LinearLayout(pantalla).apply {
        for ((nombre, esta) in listOf(una to true, otra to false)) {
            val puesta = esta == primera
            addView(texto(pantalla.getString(nombre), 15f, if (puesta) Paleta.sobreAcento else Paleta.texto, puesta).apply {
                gravity = Gravity.CENTER
                background = Dibujo.pulsable(if (puesta) Paleta.acento else 0, dp(22))
                setOnClickListener { val y = rollo.scrollY; alElegir(esta); rollo.post { rollo.scrollTo(0, y) } }
            }, LayoutParams(0, dp(44), 1f))
        }
    }

    private fun interruptor(nombre: Int, detalle: Int, puesto: Boolean, alCambiar: (Boolean) -> Unit) = entrada(pantalla.getString(nombre), "", detalle) { alCambiar(!puesto) }.apply {
        addView(Switch(pantalla).apply {
            isChecked = puesto
            isClickable = false // se toca la fila entera
            thumbTintList = android.content.res.ColorStateList.valueOf(if (puesto) Paleta.acento else Paleta.suave)
            trackTintList = android.content.res.ColorStateList.valueOf(Paleta.suave)
        })
    }

    /** El idioma de SoundCloud y de la app, a la vez. La web se vuelve a cargar con él. */
    private fun idiomas() = LinearLayout(pantalla).apply {
        for ((id, nombre) in Idioma.TODOS) {
            val puesto = id == Idioma.actual(pantalla)
            addView(texto(nombre, 15f, if (puesto) Paleta.sobreAcento else Paleta.texto, puesto).apply {
                gravity = Gravity.CENTER
                background = Dibujo.pulsable(if (puesto) Paleta.acento else 0, dp(22))
                setOnClickListener {
                    Idioma.elegir(pantalla, id)
                    Paleta.reabrirAjustes = true
                    Motor.hablar(id)
                    pantalla.recreate()
                }
            }, LayoutParams(0, dp(44), 1f))
        }
    }

    /** Dos barras: el color y lo vivo que es. */
    private fun mezclador() = LinearLayout(pantalla).apply {
        orientation = VERTICAL
        val hsv = FloatArray(3).also { Color.colorToHSV(Paleta.propio(), it) }
        val barra = { nombre: Int, maximo: Int, valor: Int, colores: IntArray, alMover: (Int) -> Unit ->
            addView(texto(pantalla.getString(nombre), 13f, Paleta.suave).apply { setPadding(dp(8), dp(10), 0, dp(4)) })
            addView(SeekBar(pantalla).apply {
                max = maximo
                progress = valor
                progressDrawable = GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, colores).apply { cornerRadius = dp(8).toFloat(); setSize(0, dp(14)) }
                thumbTintList = android.content.res.ColorStateList.valueOf(Paleta.texto)
                setPadding(dp(14), dp(8), dp(14), dp(8))
                setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                    override fun onProgressChanged(bar: SeekBar, valor: Int, tuyo: Boolean) = alMover(valor)
                    override fun onStartTrackingTouch(bar: SeekBar) {}
                    override fun onStopTrackingTouch(bar: SeekBar) = cambiar(Paleta.PROPIA, Color.HSVToColor(hsv))
                })
            }, LayoutParams(MATCH_PARENT, WRAP_CONTENT))
        }
        barra(R.string.tono, 359, hsv[0].toInt(), IntArray(7) { Color.HSVToColor(floatArrayOf(it * 60f, .7f, 1f)) }) { hsv[0] = it.toFloat() }
        barra(R.string.viveza, 100, (hsv[1] * 100).toInt(), intArrayOf(Color.WHITE, Color.HSVToColor(floatArrayOf(hsv[0], 1f, 1f)))) { hsv[1] = it / 100f; hsv[2] = 1f }
    }

    private fun cambiar(id: String, color: Int = Paleta.propio()) {
        Paleta.elegir(pantalla, id, color)
        Motor.pintarWeb()
        alPintar()
    }

    /* ---------- Piezas ---------- */
    private fun titulo(nombre: Int) = contenido.addView(texto(pantalla.getString(nombre), 14f, Paleta.acento, true).apply { setPadding(dp(12), dp(20), 0, dp(8)) })

    private fun tarjeta() = LinearLayout(pantalla).apply {
        orientation = VERTICAL
        setPadding(dp(8), dp(8), dp(8), dp(8))
        background = GradientDrawable().apply { setColor(Paleta.tarjeta); cornerRadius = dp(24).toFloat() }
    }

    private fun entrada(nombre: String, version: String, detalle: Int, alPulsar: () -> Unit) = LinearLayout(pantalla).apply {
        gravity = Gravity.CENTER_VERTICAL
        setPadding(dp(12), dp(12), dp(12), dp(12))
        background = Dibujo.pulsable(0, dp(18))
        addView(LinearLayout(pantalla).apply {
            orientation = VERTICAL
            addView(texto(nombre, 16f, Paleta.texto, true))
            addView(texto(pantalla.getString(detalle), 13f, Paleta.suave).apply { maxLines = 3 })
        }, LayoutParams(0, WRAP_CONTENT, 1f))
        addView(texto(version, 13f, Paleta.suave).apply { setPadding(dp(12), 0, 0, 0) })
        setOnClickListener { alPulsar() }
    }

    private fun texto(letras: String, tamano: Float, color: Int, fuerte: Boolean = false) = TextView(pantalla).apply {
        text = letras
        textSize = tamano
        setTextColor(color)
        if (fuerte) typeface = android.graphics.Typeface.DEFAULT_BOLD
    }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()
}
