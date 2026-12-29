package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.graphics.Bitmap
import android.graphics.Outline
import android.graphics.Typeface
import android.icu.text.RelativeDateTimeFormatter
import android.icu.text.RelativeDateTimeFormatter.Direction
import android.icu.text.RelativeDateTimeFormatter.RelativeUnit
import android.icu.util.ULocale
import android.os.SystemClock
import android.text.Editable
import android.text.InputFilter
import android.text.InputType
import android.text.TextWatcher
import android.util.LruCache
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.view.inputmethod.InputMethodManager
import android.widget.BaseAdapter
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.TextView
import android.widget.Toast
import org.json.JSONObject
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/** Un comentario. [segundo] es -1 si no va con ningún momento de la canción. [mio]: lo has escrito tú y puedes borrarlo. */
class Comentario(datos: JSONObject) {
    val id: String = datos.optString("id")
    val nombre: String = datos.optString("nombre")
    val perfil: String = datos.optString("perfil") // la dirección de quien lo escribe
    val foto: String = datos.optString("foto")
    val texto: String = datos.optString("texto")
    val segundo = datos.optInt("segundo", -1)
    val fecha = datos.optLong("fecha")
    val mio = datos.optBoolean("mio")
    var gusta = datos.optBoolean("gusta")
    var gustan = datos.optInt("gustan")
    var original = false // con la traducción puesta, has pedido ver el suyo
}

/** Los de una canción. [lista] es nula si no se han podido traer. */
class DeCancion(val cancion: String, val total: Int, val lista: List<Comentario>?) {
    companion object {
        /** Lo que manda la web. */
        fun leer(datos: JSONObject): DeCancion {
            val lista = datos.optJSONArray("lista")
            return DeCancion(datos.optString("cancion"), datos.optInt("total"), lista?.let {
                List(it.length()) { i -> Comentario(it.getJSONObject(i)) }
            })
        }
    }
}

/**
 * Los comentarios de lo que suena: una hoja que sube dentro del reproductor. Tocar el minuto de uno lleva a ese momento.
 * y tocar la foto o el nombre, al perfil de quien lo escribe. Se escriben aquí mismo, en el minuto por el que va la canción, y se pueden traducir o ver al ritmo de la canción.
 */
@SuppressLint("ViewConstructor", "ClickableViewAccessibility")
class Comentarios(private val pantalla: Activity, private val alVerPerfil: (String) -> Unit) : FrameLayout(pantalla) {
    private var datos: DeCancion? = null
    private var cancion = ""
    private var duracion = 0
    private var tiempo = 0
    private var conSesion = false
    val abierta get() = visibility == VISIBLE

    /* Lo que se ve en la lista */
    private var enOrden = listOf<Comentario>()
    private var siguiendo = false // por minuto, a la vez que la canción
    private var ahora = -1 // el segundo de los que tocan ahora
    private var tocada = 0L // si acabas de mover la lista, no se mueve sola
    private val traduciendo get() = Traductor.encendido(pantalla)
    private val idioma = Idioma.actual(pantalla)

    private val titulo = letras(17f, Paleta.texto).apply { typeface = Typeface.DEFAULT_BOLD }
    private val progreso = letras(12f, Paleta.suave).apply { gravity = Gravity.END }
    private val porMinuto = ficha(R.string.seguir_cancion) { siguiendo = !siguiendo; ordenar() }
    private val traducir = ficha(R.string.traducir) { Traductor.encender(pantalla, !traduciendo); pintarFichas(); pedirTraduccion() }
    private val aviso = letras(15f, Paleta.suave).apply { gravity = Gravity.CENTER; setPadding(dp(24), 0, dp(24), dp(40)) }
    private val filas = Filas()
    private val lista = ListView(pantalla).apply {
        adapter = filas
        divider = null
        selector = Dibujo.redondo(0, 0)
        isVerticalScrollBarEnabled = false
        setOnTouchListener { _, _ -> tocada = SystemClock.elapsedRealtime(); false }
    }
    private val papel = object : LinearLayout(pantalla) {
        // Tres cuartas partes de la pantalla, para que se siga viendo la portada
        override fun onMeasure(ancho: Int, alto: Int) = super.onMeasure(ancho, MeasureSpec.makeMeasureSpec(MeasureSpec.getSize(alto) * 3 / 4, MeasureSpec.EXACTLY))
    }

    /* Escribir uno */
    private var fijado = -1 // el segundo en el que empezaste a escribir; -1 si aún no
    private var enviando = false
    private val minutoNuevo = letras(14f, Paleta.gusta).apply {
        typeface = Typeface.DEFAULT_BOLD
        gravity = Gravity.CENTER
        setPadding(dp(12), 0, dp(4), 0)
        setOnClickListener { if (fijado >= 0) fijado = tiempo; pintarMinuto() } // tocarlo lo pone al minuto de ahora
    }
    private val campo = EditText(pantalla).apply {
        setTextColor(Paleta.texto)
        setHintTextColor(Paleta.suave)
        textSize = 15f
        background = null
        maxLines = 4
        filters = arrayOf(InputFilter.LengthFilter(1000))
        inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES or InputType.TYPE_TEXT_FLAG_MULTI_LINE
        setPadding(dp(8), dp(12), dp(8), dp(12))
        setOnFocusChangeListener { _, dentro -> fijado = if (dentro) tiempo else if (text.isEmpty()) -1 else fijado; pintarMinuto() }
        addTextChangedListener(object : TextWatcher {
            override fun afterTextChanged(texto: Editable) = pintarEnviar()
            override fun beforeTextChanged(texto: CharSequence, a: Int, b: Int, c: Int) {}
            override fun onTextChanged(texto: CharSequence, a: Int, b: Int, c: Int) {}
        })
    }
    private val enviar = ImageButton(pantalla).apply {
        setImageResource(R.drawable.i_enviar)
        contentDescription = pantalla.getString(R.string.publicar)
        setOnClickListener { publicar() }
    }

    init {
        visibility = GONE
        setBackgroundColor(0x80000000.toInt())
        setOnClickListener { cerrar() }
        val cabecera = LinearLayout(pantalla).apply {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(20), dp(10), dp(8), 0)
            addView(titulo, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
            addView(ImageButton(pantalla).apply {
                setImageResource(R.drawable.i_bajar)
                setColorFilter(Paleta.texto)
                contentDescription = pantalla.getString(R.string.cerrar)
                background = Dibujo.pulsable(0, dp(22))
                setOnClickListener { cerrar() }
            }, LinearLayout.LayoutParams(dp(44), dp(44)))
        }
        // La cabecera también se arrastra hacia abajo para cerrar
        Deslizar(cabecera, object : Paso { override fun mover(dx: Float) {}; override fun volver() {}; override fun cambiar(sentido: Int) {} }, marcar = false, alBajar = { cuanto, soltado ->
            if (!soltado) papel.translationY = cuanto
            else if (cuanto > dp(90)) cerrar()
            else papel.animate().translationY(0f).setDuration(150).start()
        })
        papel.apply {
            orientation = LinearLayout.VERTICAL
            isClickable = true
            background = Dibujo.redondo(Paleta.fondo, dp(26))
            addView(cabecera)
            addView(LinearLayout(pantalla).apply {
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(16), dp(2), dp(20), dp(8))
                for (f in listOf(porMinuto, traducir)) addView(f, LinearLayout.LayoutParams(WRAP_CONTENT, dp(34)).apply { marginEnd = dp(8) })
                addView(progreso, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
            })
            addView(FrameLayout(pantalla).apply {
                addView(lista, LayoutParams(MATCH_PARENT, MATCH_PARENT))
                addView(aviso, LayoutParams(MATCH_PARENT, WRAP_CONTENT, Gravity.CENTER))
            }, LinearLayout.LayoutParams(MATCH_PARENT, 0, 1f))
            addView(LinearLayout(pantalla).apply {
                gravity = Gravity.BOTTOM
                background = Dibujo.redondo(Paleta.tarjeta, dp(24))
                setPadding(0, dp(1), dp(5), dp(1))
                addView(minutoNuevo, LinearLayout.LayoutParams(WRAP_CONTENT, dp(46)))
                addView(campo, LinearLayout.LayoutParams(0, WRAP_CONTENT, 1f))
                addView(enviar, LinearLayout.LayoutParams(dp(38), dp(38)).apply { bottomMargin = dp(4) })
            }, LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { setMargins(dp(12), dp(8), dp(12), dp(10)) })
        }
        addView(papel, LayoutParams(MATCH_PARENT, MATCH_PARENT, Gravity.BOTTOM))
        pintarFichas()
        pintarEnviar()
    }

    fun bordes(izquierda: Int, derecha: Int, abajo: Int) { setPadding(izquierda, 0, derecha, 0); papel.setPadding(0, 0, 0, abajo) }

    fun abrir() {
        visibility = VISIBLE
        alpha = 0f
        animate().alpha(1f).setDuration(150).start()
        papel.translationY = dp(400).toFloat()
        papel.animate().translationY(0f).setDuration(220).start()
        Motor.orden("comentarios") // por si hay alguno nuevo
        pedirTraduccion()
    }

    fun cerrar() {
        soltarTeclado()
        papel.animate().translationY(papel.height.toFloat()).setDuration(180).start()
        animate().alpha(0f).setDuration(180).withEndAction { visibility = GONE }.start()
    }

    private fun soltarTeclado() {
        campo.clearFocus()
        pantalla.getSystemService(InputMethodManager::class.java).hideSoftInputFromWindow(windowToken, 0)
    }

    /** [nuevos] es nulo mientras se traen los de una canción recién puesta. */
    fun poner(nuevos: DeCancion?, estado: JSONObject) {
        duracion = estado.optInt("duracion")
        tiempo = estado.optInt("tiempo")
        conSesion = estado.optString("sesion") == "si"
        if (estado.optString("cancion") != cancion) {
            cancion = estado.optString("cancion")
            // Lo que estabas escribiendo no se pierde, pero el minuto ya sería de otra canción
            if (fijado >= 0) fijado = tiempo
            ahora = -1
        }
        pintarMinuto()
        seguir()
        if (nuevos === datos && titulo.text.isNotEmpty()) return
        datos = nuevos
        titulo.text = pantalla.getString(R.string.comentarios) + if (nuevos != null && nuevos.total > 0) "  ·  ${nuevos.total}" else ""
        aviso.setText(if (nuevos == null) R.string.trayendo_comentarios else if (nuevos.lista == null) R.string.no_se_pudo else R.string.sin_comentarios)
        aviso.visibility = if (nuevos?.lista.isNullOrEmpty()) VISIBLE else GONE
        ordenar()
        if (abierta) pedirTraduccion()
    }

    /* ---------- Al ritmo de la canción ---------- */
    private fun ordenar() {
        val todos = datos?.lista.orEmpty()
        enOrden = if (siguiendo) todos.sortedBy { if (it.segundo < 0) Int.MAX_VALUE else it.segundo } else todos
        ahora = -1
        tocada = 0
        pintarFichas()
        filas.notifyDataSetChanged()
        if (siguiendo) seguir() else lista.setSelection(0)
    }

    /** Resalta los del momento por el que va la canción y los sube arriba, salvo que estés moviendo la lista tú. */
    private fun seguir() {
        if (!siguiendo) return
        val nuevo = enOrden.lastOrNull { it.segundo in 0..tiempo }?.segundo ?: -1
        if (nuevo == ahora) return
        ahora = nuevo
        filas.notifyDataSetChanged()
        val primero = enOrden.indexOfFirst { it.segundo == nuevo }
        if (abierta && primero >= 0 && SystemClock.elapsedRealtime() - tocada > 4000) lista.smoothScrollToPositionFromTop(primero, dp(6), 350)
    }

    /* ---------- Traducir ---------- */
    private fun pedirTraduccion() {
        progreso.text = ""
        filas.notifyDataSetChanged()
        val textos = datos?.lista?.map { it.texto }.orEmpty()
        if (traduciendo && textos.isNotEmpty()) Traductor.traducir(textos, idioma) { que ->
            if (que == 0) progreso.text = "" else progreso.setText(que)
            filas.notifyDataSetChanged()
        }
    }

    private fun pintarFichas() {
        for ((f, si) in listOf(porMinuto to siguiendo, traducir to traduciendo)) {
            f.background = Dibujo.pulsable(if (si) Paleta.acento else Paleta.tarjeta, dp(17))
            f.setTextColor(if (si) Paleta.sobreAcento else Paleta.texto)
        }
    }

    private fun ficha(nombre: Int, alPulsar: () -> Unit) = letras(13f, Paleta.texto).apply {
        setText(nombre)
        gravity = Gravity.CENTER
        setPadding(dp(14), 0, dp(14), 0)
        setOnClickListener { alPulsar() }
    }

    /* ---------- Escribir ---------- */
    private fun reloj(segundo: Int) = "%d:%02d".format(segundo / 60, segundo % 60)

    private fun pintarMinuto() {
        val cual = reloj(if (fijado >= 0) fijado else tiempo)
        if (minutoNuevo.text.toString() == cual) return
        minutoNuevo.text = cual
        campo.hint = pantalla.getString(R.string.comentar_en, cual)
    }

    private fun pintarEnviar() {
        val puede = !enviando && campo.text.isNotBlank()
        enviar.isEnabled = puede
        enviar.background = Dibujo.pulsable(if (puede) Paleta.acento else 0, dp(19))
        enviar.setColorFilter(if (puede) Paleta.sobreAcento else Paleta.suave)
    }

    private fun publicar() {
        if (sinSesion() || enviando || campo.text.isBlank()) return
        val segundo = (if (fijado >= 0) fijado else tiempo).coerceIn(0, maxOf(duracion - 1, 0))
        enviando = true
        pintarEnviar()
        mandar("comentar") { put("texto", campo.text.toString().trim()).put("segundo", segundo) }
        postDelayed(rendirse, 20_000) // si la web no contesta, se puede volver a intentar
    }
    private val rendirse = Runnable { if (enviando) alHacer("comentar", false) }

    private fun mandar(que: String, llenar: JSONObject.() -> JSONObject) = Motor.orden(que, JSONObject().put("cancion", cancion).llenar().toString())

    private fun sinSesion(): Boolean { if (!conSesion) decir(R.string.falta_sesion); return !conSesion }

    /** La web cuenta si lo que has pedido ha salido bien. */
    fun alHacer(que: String, bien: Boolean) {
        if (que == "comentar") {
            removeCallbacks(rendirse)
            enviando = false
            if (bien) { campo.setText(""); fijado = -1; soltarTeclado(); pintarMinuto() }
            pintarEnviar()
        }
        if (!bien) decir(R.string.no_se_pudo) else if (que == "comentar") decir(R.string.publicado) else if (que == "comentario-borrar") decir(R.string.borrado)
    }

    private fun decir(que: Int) = Toast.makeText(pantalla, que, Toast.LENGTH_SHORT).show()

    private fun alternarGusta(c: Comentario) {
        if (sinSesion()) return
        c.gusta = !c.gusta
        c.gustan = (c.gustan + if (c.gusta) 1 else -1).coerceAtLeast(0)
        filas.notifyDataSetChanged()
        mandar("comentario-gusta") { put("id", c.id).put("si", c.gusta) }
    }

    private fun borrar(c: Comentario) = AlertDialog.Builder(pantalla, android.R.style.Theme_DeviceDefault_Dialog_Alert)
        .setMessage(R.string.borrar_comentario)
        .setPositiveButton(R.string.borrar) { _, _ -> mandar("comentario-borrar") { put("id", c.id) } }
        .setNegativeButton(R.string.cancelar, null)
        .show()

    /* ---------- La lista ---------- */
    private inner class Filas : BaseAdapter() {
        override fun getCount() = enOrden.size
        override fun getItem(cual: Int) = enOrden[cual]
        override fun getItemId(cual: Int) = cual.toLong()
        override fun isEnabled(cual: Int) = false
        override fun getView(cual: Int, vieja: View?, donde: ViewGroup) = (vieja as? Fila ?: Fila()).apply { poner(getItem(cual)) }
    }

    private inner class Fila : LinearLayout(pantalla) {
        private val foto = ImageView(pantalla).apply {
            scaleType = ImageView.ScaleType.CENTER_CROP
            setBackgroundColor(Paleta.tarjeta)
            clipToOutline = true
            outlineProvider = object : ViewOutlineProvider() { override fun getOutline(view: View, outline: Outline) = outline.setOval(0, 0, view.width, view.height) }
        }
        private val nombre = letras(13f, Paleta.suave).apply { maxLines = 1; ellipsize = android.text.TextUtils.TruncateAt.END; setPadding(0, dp(4), dp(8), dp(4)); background = Dibujo.pulsable(0, dp(10)) }
        private val minuto = letras(13f, Paleta.gusta).apply { typeface = Typeface.DEFAULT_BOLD; setPadding(dp(8), dp(4), dp(8), dp(4)); background = Dibujo.pulsable(0, dp(10)) }
        private val texto = letras(15f, Paleta.texto)
        private val fecha = letras(12f, Paleta.suave)
        private val borrar = letras(12f, Paleta.texto).apply { setText(R.string.borrar); setPadding(dp(10), dp(6), dp(10), dp(6)); background = Dibujo.pulsable(0, dp(10)) }
        private var suyo: Comentario? = null
        private val gusta = Corazon(pantalla, Paleta.suave) { suyo?.let(::alternarGusta) }.apply { scaleType = ImageView.ScaleType.CENTER_INSIDE; setPadding(dp(9), dp(9), dp(9), dp(9)) }
        private val gustan = letras(11f, Paleta.suave).apply { gravity = Gravity.CENTER }

        init {
            setPadding(dp(20), dp(9), dp(8), dp(9))
            addView(foto, LayoutParams(dp(36), dp(36)).apply { topMargin = dp(3) })
            addView(LinearLayout(pantalla).apply {
                orientation = VERTICAL
                addView(LinearLayout(pantalla).apply {
                    gravity = Gravity.CENTER_VERTICAL
                    // El nombre ocupa solo lo suyo: el hueco de al lado no lleva a ningún sitio
                    addView(FrameLayout(pantalla).apply { addView(nombre, FrameLayout.LayoutParams(WRAP_CONTENT, WRAP_CONTENT)) }, LayoutParams(0, WRAP_CONTENT, 1f))
                    addView(minuto)
                })
                addView(texto)
                addView(LinearLayout(pantalla).apply {
                    gravity = Gravity.CENTER_VERTICAL
                    addView(fecha)
                    addView(borrar)
                }, LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(2) })
            }, LayoutParams(0, WRAP_CONTENT, 1f).apply { marginStart = dp(12) })
            addView(LinearLayout(pantalla).apply {
                orientation = VERTICAL
                addView(gusta, LayoutParams(dp(40), dp(38)))
                addView(gustan, LayoutParams(dp(40), WRAP_CONTENT))
            }, LayoutParams(WRAP_CONTENT, WRAP_CONTENT).apply { topMargin = dp(8) })
        }

        fun poner(c: Comentario) {
            nombre.text = c.nombre
            for (quien in listOf(nombre, foto)) {
                quien.setOnClickListener { soltarTeclado(); alVerPerfil(c.perfil) }
                quien.isClickable = c.perfil.isNotEmpty()
            }
            suyo = c
            background = if (siguiendo && c.segundo >= 0 && c.segundo == ahora) Dibujo.redondo(Paleta.tarjeta, dp(16)) else null
            // Tocar uno traducido enseña el original, y al revés
            val traducido = if (traduciendo) Traductor.hecha(c.texto, idioma)?.takeIf { it != c.texto } else null
            texto.text = if (traducido == null || c.original) c.texto else traducido
            if (traducido == null) { texto.setOnClickListener(null); texto.isClickable = false }
            else texto.setOnClickListener { c.original = !c.original; filas.notifyDataSetChanged() }
            fecha.text = listOfNotNull(hace(c.fecha).ifEmpty { null }, traducido?.let { pantalla.getString(if (c.original) R.string.original else R.string.traducido) }).joinToString("  ·  ")
            borrar.visibility = if (c.mio) VISIBLE else GONE
            borrar.setOnClickListener { borrar(c) }
            gusta.poner(if (c.gusta) "si" else "no", c.id)
            gustan.text = if (c.gustan > 0) "${c.gustan}" else ""
            minuto.visibility = if (c.segundo < 0) GONE else VISIBLE
            minuto.text = reloj(c.segundo)
            minuto.setOnClickListener { if (duracion > 0) Motor.orden("saltar", parte = (c.segundo / duracion.toFloat()).coerceIn(0f, 1f)) }
            foto.tag = c.foto
            foto.setImageBitmap(fotos[c.foto])
            if (fotos[c.foto] == null && Portadas.sirve(c.foto) && pedidas.add(c.foto)) descargas.execute {
                val nueva = Portadas.cargar(pantalla, c.foto)
                // Al llegar se repasan todas las filas: la misma persona puede salir en varias
                pantalla.runOnUiThread { pedidas.remove(c.foto); if (nueva != null) { fotos.put(c.foto, nueva); if (isAttachedToWindow && foto.tag == c.foto) foto.setImageBitmap(nueva) else filas.notifyDataSetChanged() } }
            }
        }
    }

    /** "hace 3 días", en el idioma de la app. */
    private fun hace(cuando: Long): String {
        if (cuando <= 0) return ""
        val minutos = ((System.currentTimeMillis() - cuando) / 60_000).coerceAtLeast(1)
        val (cuantos, unidad) = when {
            minutos < 60 -> minutos to RelativeUnit.MINUTES
            minutos < 1440 -> minutos / 60 to RelativeUnit.HOURS
            minutos < 43_200 -> minutos / 1440 to RelativeUnit.DAYS
            minutos < 525_600 -> minutos / 43_200 to RelativeUnit.MONTHS
            else -> minutos / 525_600 to RelativeUnit.YEARS
        }
        return RelativeDateTimeFormatter.getInstance(ULocale.forLocale(resources.configuration.locales[0])).format(cuantos.toDouble(), Direction.LAST, unidad)
    }

    private fun letras(tamano: Float, color: Int) = TextView(pantalla).apply { textSize = tamano; setTextColor(color) }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()

    private companion object {
        val fotos = LruCache<String, Bitmap>(120)
        val pedidas = mutableSetOf<String>()
        val descargas: ExecutorService = Executors.newFixedThreadPool(3)
    }
}
