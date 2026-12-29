package io.github.cutorline14.scdebloated

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Canvas
import android.graphics.Outline
import android.graphics.Typeface
import android.os.SystemClock
import android.text.TextUtils
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.ViewOutlineProvider
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView
import androidx.recyclerview.widget.DiffUtil
import androidx.recyclerview.widget.ItemTouchHelper
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import org.json.JSONArray
import org.json.JSONObject

/** Una canción de las que vienen. */
class EnCola(datos: JSONObject) {
    val url: String = datos.optString("url")
    val titulo: String = datos.optString("titulo")
    val artista: String = datos.optString("artista")
    val foto: String = datos.optString("foto")

    companion object {
        fun leer(lista: JSONArray) = List(lista.length()) { EnCola(lista.getJSONObject(it)) }
    }
}

/**
 * «A continuación», como en la app de SoundCloud: arriba la que suena y debajo todas las que vienen, en su orden.
 * Tocar una la pone; de los seis puntos se arrastra, y deslizándola a la izquierda se quita.
 * El orden lo lleva la web (baraja.js): aquí se enseña y se le cuentan los cambios.
 */
@SuppressLint("ViewConstructor", "ClickableViewAccessibility")
class Cola(private val pantalla: Activity, alPedirMenu: () -> Unit) : LinearLayout(pantalla) {
    private var canciones = mutableListOf<EnCola>()
    private var llegadas: List<EnCola>? = null // lo último que ha contado la web
    private var moviendo = false
    private var quietaHasta = 0L // recién movida una, la web aún cuenta el orden de antes
    val abierta get() = visibility == VISIBLE

    private val aleatorio = boton(R.drawable.i_aleatorio, R.string.aleatorio) { Motor.orden("aleatorio") }
    private val repetir = boton(R.drawable.i_repetir, R.string.repetir) { Motor.orden("repetir") }
    private val actual = Fila(R.drawable.i_mas, R.string.mas).apply {
        asa.rotation = 90f
        asa.setOnClickListener { alPedirMenu() }
        setOnClickListener { Motor.alternarPlay() }
    }
    private val aviso = letras(15f, Paleta.suave).apply { gravity = Gravity.CENTER; setText(R.string.nada_mas); setPadding(dp(24), dp(40), dp(24), 0) }
    private val filas = Filas()
    private val lista = RecyclerView(pantalla).apply {
        layoutManager = LinearLayoutManager(pantalla)
        adapter = filas
        clipToPadding = false
        setPadding(0, 0, 0, dp(24))
    }

    init {
        orientation = VERTICAL
        visibility = GONE
        isClickable = true
        setBackgroundColor(Paleta.fondo)
        addView(LinearLayout(pantalla).apply {
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(16), dp(12), dp(8), dp(12))
            addView(boton(R.drawable.i_cerrar, R.string.cerrar) { cerrar() }.apply { background = Dibujo.pulsable(Paleta.tarjeta, dp(21)) }, LayoutParams(dp(42), dp(42)))
            addView(letras(20f, Paleta.texto).apply { setText(R.string.cola); typeface = Typeface.DEFAULT_BOLD; setPadding(dp(20), 0, 0, 0) }, LayoutParams(0, WRAP_CONTENT, 1f))
            for (b in listOf(aleatorio, repetir)) addView(b, LayoutParams(dp(48), dp(48)))
        })
        addView(actual)
        addView(FrameLayout(pantalla).apply {
            addView(lista, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
            addView(aviso, FrameLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT))
        }, LayoutParams(MATCH_PARENT, 0, 1f))
    }

    fun abrir() {
        Motor.alLlegarCola = { llegadas = it; ponerLlegadas() }
        Motor.orden("cola-mirar", "si")
        lista.scrollToPosition(0)
        visibility = VISIBLE
        alpha = 0f
        translationY = dp(80).toFloat()
        animate().alpha(1f).translationY(0f).setDuration(200).start()
    }

    fun cerrar() {
        if (!abierta) return
        Motor.alLlegarCola = null
        Motor.orden("cola-mirar", "no")
        animate().alpha(0f).translationY(dp(80).toFloat()).setDuration(150).withEndAction { visibility = GONE }.start()
    }

    /** La de arriba y los dos botones. */
    fun alCambiar(estado: JSONObject) {
        val suena = estado.optBoolean("suena")
        actual.poner(estado.optString("titulo"), pantalla.getString(if (suena) R.string.sonando else R.string.en_pausa), estado.optString("portada"))
        actual.marcar(if (suena) R.drawable.i_play else R.drawable.i_pausa)
        aleatorio.setColorFilter(if (estado.optBoolean("aleatorio")) Paleta.acento else Paleta.texto)
        val repite = estado.optString("repetir")
        repetir.setImageResource(if (repite == "una") R.drawable.i_repetir_una else R.drawable.i_repetir)
        repetir.setColorFilter(if (repite.isEmpty()) Paleta.texto else Paleta.acento)
    }

    private fun ponerLlegadas() {
        val nuevas = llegadas ?: return
        val falta = quietaHasta - SystemClock.elapsedRealtime()
        if (moviendo) return // al soltarla se mira otra vez
        if (falta > 0) { removeCallbacks(reponer); postDelayed(reponer, falta); return }
        val antes = canciones
        val cambios = DiffUtil.calculateDiff(object : DiffUtil.Callback() {
            override fun getOldListSize() = antes.size
            override fun getNewListSize() = nuevas.size
            override fun areItemsTheSame(vieja: Int, nueva: Int) = antes[vieja].url == nuevas[nueva].url
            override fun areContentsTheSame(vieja: Int, nueva: Int) = antes[vieja].titulo == nuevas[nueva].titulo && antes[vieja].foto == nuevas[nueva].foto
        })
        val arriba = !lista.canScrollVertically(-1)
        canciones = nuevas.toMutableList()
        cambios.dispatchUpdatesTo(filas)
        if (arriba) lista.scrollToPosition(0)
        aviso.visibility = if (nuevas.isEmpty()) VISIBLE else GONE
    }
    private val reponer = Runnable { ponerLlegadas() }

    /** Se ve ya como lo has dejado; la web tarda un momento en contarlo igual. */
    private fun mandar(orden: String, datos: String) {
        quietaHasta = SystemClock.elapsedRealtime() + 1200
        Motor.orden(orden, datos)
        postDelayed(reponer, 1300)
    }

    /* ---------- Arrastrar y quitar ---------- */
    private val dedo = ItemTouchHelper(object : ItemTouchHelper.SimpleCallback(ItemTouchHelper.UP or ItemTouchHelper.DOWN, ItemTouchHelper.LEFT) {
        private var movida = false

        override fun onMove(donde: RecyclerView, una: RecyclerView.ViewHolder, otra: RecyclerView.ViewHolder): Boolean {
            val (de, a) = una.bindingAdapterPosition to otra.bindingAdapterPosition
            if (de < 0 || a < 0) return false
            canciones.add(a, canciones.removeAt(de))
            filas.notifyItemMoved(de, a)
            movida = true
            return true
        }

        override fun getSwipeThreshold(una: RecyclerView.ViewHolder) = .3f // con un tercio de la fila basta

        override fun onSwiped(una: RecyclerView.ViewHolder, sentido: Int) {
            val cual = una.bindingAdapterPosition
            if (cual < 0) return
            val quitada = canciones.removeAt(cual)
            filas.notifyItemRemoved(cual)
            mandar("cola-quitar", quitada.url)
        }

        override fun onSelectedChanged(una: RecyclerView.ViewHolder?, como: Int) {
            super.onSelectedChanged(una, como)
            if (como == ItemTouchHelper.ACTION_STATE_IDLE) return
            moviendo = true
            una?.itemView?.setBackgroundColor(Paleta.tarjeta)
        }

        override fun clearView(donde: RecyclerView, una: RecyclerView.ViewHolder) {
            super.clearView(donde, una)
            una.itemView.background = Dibujo.pulsable(0, 0)
            moviendo = false
            val cual = una.bindingAdapterPosition
            if (movida && cual >= 0) mandar("cola-mover", canciones[cual].url + if (cual > 0) " " + canciones[cual - 1].url else "")
            else post(reponer)
            movida = false
        }

        override fun onChildDraw(lienzo: Canvas, donde: RecyclerView, una: RecyclerView.ViewHolder, dx: Float, dy: Float, como: Int, tuya: Boolean) {
            super.onChildDraw(lienzo, donde, una, dx, dy, como, tuya)
            if (como == ItemTouchHelper.ACTION_STATE_SWIPE) una.itemView.alpha = 1f + dx / donde.width
        }
    }).apply { attachToRecyclerView(lista) }

    private inner class Filas : RecyclerView.Adapter<Hueco>() {
        override fun getItemCount() = canciones.size
        override fun onCreateViewHolder(donde: ViewGroup, tipo: Int): Hueco {
            val fila = Fila(R.drawable.i_asas, R.string.mover).apply { layoutParams = RecyclerView.LayoutParams(MATCH_PARENT, WRAP_CONTENT) }
            val hueco = Hueco(fila)
            fila.asa.setOnTouchListener { _, toque -> if (toque.actionMasked == MotionEvent.ACTION_DOWN) dedo.startDrag(hueco); false }
            fila.setOnClickListener { canciones.getOrNull(hueco.bindingAdapterPosition)?.let { mandar("cola-poner", it.url) } }
            return hueco
        }
        override fun onBindViewHolder(hueco: Hueco, cual: Int) = canciones[cual].let { hueco.fila.poner(it.titulo, it.artista, it.foto) }
    }

    private class Hueco(val fila: Fila) : RecyclerView.ViewHolder(fila)

    /* ---------- Piezas ---------- */
    private inner class Fila(dibujo: Int, nombre: Int) : LinearLayout(pantalla) {
        private val foto = ImageView(pantalla).apply {
            scaleType = ImageView.ScaleType.CENTER_CROP
            setBackgroundColor(Paleta.tarjeta)
            clipToOutline = true
            outlineProvider = object : ViewOutlineProvider() { override fun getOutline(vista: View, borde: Outline) = borde.setRoundRect(0, 0, vista.width, vista.height, dp(6).toFloat()) }
        }
        private val titulo = letras(16f, Paleta.texto).apply { typeface = Typeface.DEFAULT_BOLD }
        private val debajo = letras(14f, Paleta.suave)
        private val marca = ImageView(pantalla).apply { visibility = GONE; setColorFilter(Paleta.acento) }
        val asa = boton(dibujo, nombre) {}

        init {
            gravity = Gravity.CENTER_VERTICAL
            background = Dibujo.pulsable(0, 0)
            setPadding(dp(16), dp(8), dp(4), dp(8))
            addView(foto, LayoutParams(dp(48), dp(48)))
            addView(LinearLayout(pantalla).apply {
                orientation = VERTICAL
                addView(titulo)
                addView(LinearLayout(pantalla).apply {
                    gravity = Gravity.CENTER_VERTICAL
                    addView(marca, LayoutParams(dp(16), dp(16)).apply { marginEnd = dp(6) })
                    addView(debajo)
                })
            }, LayoutParams(0, WRAP_CONTENT, 1f).apply { marginStart = dp(12); marginEnd = dp(8) })
            addView(asa, LayoutParams(dp(48), dp(48)))
        }

        fun poner(nombre: String, detalle: String, direccion: String) {
            alpha = 1f
            titulo.text = nombre
            debajo.text = detalle
            Portadas.ponerEn(foto, direccion)
        }

        fun marcar(dibujo: Int) { marca.setImageResource(dibujo); marca.visibility = VISIBLE }
    }

    private fun boton(dibujo: Int, nombre: Int, alPulsar: () -> Unit) = ImageButton(pantalla).apply {
        setImageResource(dibujo)
        contentDescription = pantalla.getString(nombre)
        background = Dibujo.pulsable(0, dp(24))
        setColorFilter(Paleta.texto)
        setOnClickListener { alPulsar() }
    }

    private fun letras(tamano: Float, color: Int) = TextView(pantalla).apply { textSize = tamano; setTextColor(color); maxLines = 1; ellipsize = TextUtils.TruncateAt.END }

    private fun dp(medida: Int) = (medida * resources.displayMetrics.density).toInt()
}
