// Lo que en el ordenador pone Violentmonkey. Va delante del script y en su mismo entorno: el de la página.
document.documentElement.dataset.slVersion = VERSION; // para saber cuál ha fallado, si no arranca
const unsafeWindow = window, GM_info = { injectInto: "page", script: { version: VERSION } };
const EN_LA_PRINCIPAL = window.top === window.self;
const GUARDADO = "sl-app-";

const oyentes = new Map(), ordenes = new Map();
const leerValor = (texto, siNo) => { try { return JSON.parse(texto) ?? siNo; } catch { return siNo; } };
const cambiarFuera = (clave, valor) => { for (const f of oyentes.get(clave) || []) f(clave, undefined, valor, true); };

const GM_getValue = (clave, siNo) => leerValor(localStorage.getItem(GUARDADO + clave), siNo);
const GM_setValue = (clave, valor) => localStorage.setItem(GUARDADO + clave, JSON.stringify(valor));
const GM_addValueChangeListener = (clave, f) => oyentes.set(clave, [...(oyentes.get(clave) || []), f]);
const GM_registerMenuCommand = (nombre, f) => ordenes.set(nombre, f);
const GM_addStyle = (css) => {
  const estilo = document.createElement("style");
  estilo.textContent = css;
  (document.head || document.documentElement).append(estilo);
  return estilo;
};
// Los marcos se enteran de lo que se cambia en el panel de la página principal
window.addEventListener("storage", ({ key, newValue }) => {
  if (key === PINTURA) return pintar();
  if (key?.startsWith(GUARDADO) && newValue) cambiarFuera(key.slice(GUARDADO.length), leerValor(newValue, {}));
});

// Las privadas llevan una clave detrás: /artista/cancion/s-Ab1… Solo cuenta ahí: hay canciones que se llaman así, como «Sí que sí» (/artista/s-que-s)
const quitarClave = (ruta) => ruta.replace(/^((?:\/n)?\/[^/]+\/(?:sets\/[^/]+|(?!sets\/)[^/]+))\/s-[^/]+$/, "$1");

const idiomaWeb = () => (document.cookie.match(/(?:^|; )sclocale=(\w+)/)?.[1] || navigator.language).slice(0, 2);
// Las opciones del script llevan su propio botón de idioma. Al cambiar el de SoundCloud se pone en el mismo; si luego lo cambias a mano, se respeta
if (EN_LA_PRINCIPAL && localStorage.getItem(GUARDADO + "idioma-script") !== idiomaWeb()) {
  GM_setValue("ajustes", { ...GM_getValue("ajustes", {}), idioma: idiomaWeb() });
  localStorage.setItem(GUARDADO + "idioma-script", idiomaWeb());
}

const COMUN = { // lo que unos archivos les prestan a otros
  // Si la última vez había una cuenta. Al abrir se sabe ya, sin esperar a que SoundCloud arranque. Lo apunta puente.js
  conCuenta: () => localStorage.getItem(GUARDADO + "cuenta") === "si"
};

/* La paleta elegida en la app. Se guarda para pintar la página desde el primer momento */
const PINTURA = GUARDADO + "pintura";
// El pie con lo legal también sale en los marcos, sin nombre propio: se conoce por el enlace a las condiciones
const PIE = ':is(footer, ul, nav):has(a[href*="/terms-of-use"]):not(:has(h1, h2, img)) { display: none !important; }';
const pintura = GM_addStyle("");
function pintar() {
  const { acento, fondo, tarjeta, sobre } = leerValor(localStorage.getItem(PINTURA), {});
  pintura.textContent = PIE + (acento ? `
    body.theme-dark {
      --special-color: rgb(${acento}); --special-rgb: ${acento}; --font-special-color: rgb(${acento});
      --surface-color: rgb(${fondo}); --surface-rgb: ${fondo}; --background-surface-color: rgb(${fondo});
      --highlight-color: rgb(${tarjeta}); --highlight-rgb: ${tarjeta}; --background-highlight-color: rgb(${tarjeta});
      --button-secondary-background-color: rgb(${tarjeta}); --button-secondary-selected-background-color: rgb(${tarjeta});
      --button-secondary-selected-font-color: rgb(${acento}); --button-tertiary-selected-font-color: rgb(${acento});
      --button-special-background-color: rgb(${acento}); --button-special-font-color: rgb(${sobre});
      --button-primary-background-color: rgb(${acento}); --button-primary-font-color: rgb(${sobre}); --button-primary-active-background-color: rgb(${acento});
      background-color: rgb(${fondo}) !important;
    }
    :root { --sl-acento: ${acento}; --sl-sobre: ${sobre}; --sl-fondo: ${fondo}; }
    /* Los marcos (Inicio, la página de una canción) usan otros nombres para lo mismo */
    :root.mui-theme-dark, .mui-theme-dark { --mui-palette-background-default: rgb(${fondo}) !important; --mui-palette-background-paper: rgb(${fondo}) !important; }
    html, html body, .header { background-color: rgb(${fondo}) !important; }
    .sc-button-play:not(.playControls *) svg path { fill: rgb(${sobre}); }
    .soundTitle__playButton .sc-button-play, .playableTile__playButton .sc-button-play { background-color: rgb(${acento}) !important; border-radius: 50%; }
    #sl-panel { --fondo: rgb(${tarjeta}) !important; --acento: rgb(${acento}) !important; }` : "");
}
pintar();

/* Peticiones: las hace la extensión, que solo admite YouTube y SponsorBlock */
const pendientes = new Map();
let ultimaPeticion = 0;
const GM_xmlhttpRequest = ({ url, timeout, onload, onerror }) => {
  const id = ++ultimaPeticion;
  pendientes.set(id, { onload, onerror });
  document.dispatchEvent(new CustomEvent("sl-app-pide", { detail: JSON.stringify({ id, url, timeout }) }));
};
document.addEventListener("sl-app-responde", ({ detail }) => {
  const { id, ...respuesta } = JSON.parse(detail), peticion = pendientes.get(id);
  pendientes.delete(id);
  if (respuesta.error) peticion?.onerror?.(respuesta);
  else peticion?.onload?.(respuesta);
});

if (EN_LA_PRINCIPAL) {
  // La hoja va siempre la última, para que mande sobre la del script
  const hoja = GM_addStyle(ASPECTO);
  document.addEventListener("DOMContentLoaded", () => document.head.append(hoja, pintura));

  document.addEventListener("sl-app-orden", ({ detail }) => {
    if (detail === "fondo") alSalir();
    else if (detail === "frente") alVolver();
    else if (detail === "tocada") vigilada.tuya = true;
    else if (detail.startsWith("colores:")) { localStorage.setItem(PINTURA, detail.slice(8)); pintar(); }
    else if (detail.startsWith("saltar:")) saltarA(+detail.slice(7));
    else if (detail === "opciones") { [...ordenes.values()].at(-1)?.(); contarYa(); } // su única entrada de menú, que se llama distinto en cada idioma
  });
  // En cuanto se abre o se cierra el panel del script, la app lo sabe: al cerrarlo vuelve a sus opciones
  const contarYa = () => document.dispatchEvent(new CustomEvent("sl-app-ya"));
  let conPanel = false;
  new MutationObserver(() => { const hay = !!document.querySelector("#sl-panel"); if (hay !== conPanel) { conPanel = hay; contarYa(); } }).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(vigilarYoutube, 1000);
  setInterval(cargarListas, 600);
  cuidarVuelta();
}

/* ---------- Volver atrás ---------- */
// SoundCloud vuelve a pintar la página desde arriba y luego baja hasta donde ibas. Mientras lo hace no se enseña, y
// aparece ya en su sitio.
function cuidarVuelta() {
  const alturas = new Map(); // dirección → por dónde ibas
  let turno = 0, volviendo = false;
  window.addEventListener("scroll", () => { if (!volviendo) alturas.set(location.href, scrollY); }, { passive: true });
  window.addEventListener("popstate", () => {
    const meta = alturas.get(location.href) || 0, este = ++turno, limite = performance.now() + 2500;
    volviendo = meta > 40;
    document.documentElement.toggleAttribute("data-sl-volviendo", volviendo);
    if (!volviendo) return;
    let quieta = 0;
    const colocar = () => {
      if (este !== turno) return;
      const fin = document.documentElement.scrollHeight - innerHeight, donde = Math.min(meta, fin); // si faltan filas, al final del todo: así llegan más
      if (Math.abs(scrollY - donde) > 2) { scrollTo(0, donde); quieta = 0; }
      else quieta = fin >= meta - 2 ? quieta + 1 : 0;
      if (quieta < 5 && performance.now() < limite) return void requestAnimationFrame(colocar);
      ensenar();
    };
    const ensenar = () => {
      if (este !== turno) return;
      turno++;
      volviendo = false;
      document.documentElement.removeAttribute("data-sl-volviendo");
    };
    requestAnimationFrame(colocar);
    setTimeout(ensenar, 2600); // aunque el móvil vaya tan justo que no dé para mover la página
  });
}

/* ---------- YouTube segundo plano ---------- */
const conYoutube = () =>
  !!document.querySelector(".playControls.sl-con-yt");

function alSalir() {
  // No pausar YouTube al minimizar la aplicación.
}

function alVolver() {
  // No forzar pausas ni reanudaciones al volver.
}

/* ---------- Canciones de YouTube que no arrancan ---------- */
const avisarApp = (tipo) => document.dispatchEvent(new CustomEvent("sl-app-avisa", { detail: tipo }));
const vigilada = { nombre: "", desde: 0, tuya: false }; // tuya: has tocado pausa, así que no se insiste
let saltadas = 0;
const intentos = { nombre: "", van: 0 };

// Vuelve a empezar con la misma canción: búsqueda y reproductor nuevos, como si la pusieras otra vez
function reintentar() {
  const ficha = document.querySelector(".playControls__soundBadge.sl-yt"), titulo = ficha?.querySelector(".playbackSoundBadge__titleLink");
  const cerrar = document.querySelector("#sl-youtube .sl-cabecera button");
  if (!titulo || !cerrar) return false;
  const autor = ficha.querySelector(".playbackSoundBadge__lightLink"), portada = ficha.querySelector(".playbackSoundBadge__avatar span");
  const pista = {
    titulo: titulo.title, url: titulo.getAttribute("href"), artista: autor?.title || "", urlArtista: autor?.getAttribute("href") || "",
    portada: portada?.style.backgroundImage || "", go: true, apagada: true, duracion: 0
  };
  document.documentElement.setAttribute("data-sl-reintento", ""); // mientras, la app sigue enseñando esta canción
  cerrar.click();
  setTimeout(() => window.postMessage(JSON.stringify({ sl: "saltar", pista, parte: 0 }), location.origin), 300);
  setTimeout(() => document.documentElement.removeAttribute("data-sl-reintento"), 700);
  return true;
}

function vigilarYoutube() {
  if (document.documentElement.hasAttribute("data-sl-reintento")) return;
  if (!conYoutube() || !navigator.onLine) return void (vigilada.nombre = "");
  const nombre = document.querySelector(".sl-yt .playbackSoundBadge__titleLink")?.title || "?";
  if (nombre !== vigilada.nombre) Object.assign(vigilada, { nombre, desde: Date.now(), tuya: false });
  // El texto se escribe dos veces y el de los lectores de pantalla se queda con el de la canción anterior: vale el que se ve
  const reloj = document.querySelector(".playControls__timeline.sl-yt .playbackTimeline__timePassed")?.lastElementChild?.textContent || "";
  if (/[1-9]/.test(reloj)) return void (saltadas = intentos.van = 0); // ya avanza
  const lleva = Date.now() - vigilada.desde, fallo = !!document.querySelector("#sl-youtube.sl-fallo");
  if (vigilada.tuya || (saltadas >= 4 && lleva > 3000)) return; // si fallan muchas seguidas, el problema es otro
  // Primero se insiste; si no hay manera, se empieza de cero otras dos veces; solo entonces se avisa y se pasa a la siguiente
  if (fallo ? lleva > 1200 : lleva > 14000) {
    if (intentos.nombre !== nombre) Object.assign(intentos, { nombre, van: 0 });
    if (intentos.van < 2) {
      intentos.van++;
      vigilada.desde = Date.now();
      if (reintentar()) return;
    }
    saltadas++;
    vigilada.desde = Date.now();
    avisarApp("sin-video");
    document.querySelector(".playControls__next.sl-yt")?.click();
  } else if (!fallo && lleva > 4000 && Math.floor(lleva / 1000) % 4 === 0) {
    document.querySelector("#sl-youtube iframe")?.contentWindow
      .postMessage(JSON.stringify({ event: "command", func: "playVideo", args: [], id: "sl", channel: "widget" }), "https://www.youtube.com");
  }
}

/* ---------- Listas enteras ---------- */
// SoundCloud solo carga el principio de cada lista (15 canciones de una playlist de 310) y el resto al bajar.
// Las Go+ que no están cargadas no existen para el script y se las salta. Para que las cargue, se le hace creer
// que la última fila ya está a la vista: la pantalla no se mueve.
const TOPE = 500; // lo mismo que guarda el script
const cargas = new WeakMap(); // lista → { cuantas, quietas }

function cargarListas() {
  if (document.hidden) return;
  for (const lista of document.querySelectorAll("#content :is(.trackList, .systemPlaylistTrackList, .badgeList).lazyLoadingList")) {
    const ultima = lista.querySelector("ul")?.lastElementChild, cuantas = lista.querySelectorAll(".trackItem, .playableTile").length;
    if (!ultima || !lista.getClientRects().length || cuantas >= TOPE) continue;
    const carga = cargas.get(lista) || { cuantas: 0, quietas: 0 };
    carga.quietas = cuantas > carga.cuantas ? 0 : carga.quietas + 1;
    carga.cuantas = cuantas;
    cargas.set(lista, carga);
    if (carga.quietas > 12) continue; // ya está entera
    const partes = [ultima, ...lista.querySelectorAll("li:last-child")];
    for (const parte of partes) parte.getBoundingClientRect = () => new DOMRect(0, 200, innerWidth, 60);
    window.dispatchEvent(new Event("scroll"));
    setTimeout(() => { for (const parte of partes) delete parte.getBoundingClientRect; }, 400);
  }
}

// Lleva la canción a un punto, de 0 a 1. En YouTube lo hace el script; en SoundCloud se pulsa en su propia barra.
function saltarA(parte) {
  const barra = document.querySelector(".playControls");
  if (barra?.classList.contains("sl-con-yt")) {
    const url = barra.querySelector(".sl-yt .playbackSoundBadge__titleLink")?.getAttribute("href");
    return void (url && window.postMessage(JSON.stringify({ sl: "saltar", pista: { url }, parte }), location.origin));
  }
  const linea = barra?.querySelector(".playbackTimeline__progressWrapper");
  if (!linea) return;
  const { left, top, width, height } = linea.getBoundingClientRect();
  const donde = { bubbles: true, cancelable: true, view: window, button: 0, clientX: left + width * parte, clientY: top + height / 2 };
  linea.dispatchEvent(new MouseEvent("mousedown", { ...donde, buttons: 1 }));
  document.dispatchEvent(new MouseEvent("mouseup", donde));
}
