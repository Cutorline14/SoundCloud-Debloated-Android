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
  if (key?.startsWith(GUARDADO) && newValue) cambiarFuera(key.slice(GUARDADO.length), leerValor(newValue, {}));
});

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
  document.addEventListener("DOMContentLoaded", () => document.head.append(hoja));

  // YouTube no permite sonar con la app fuera de la pantalla: se apaga esa parte del script y SoundCloud sigue
  // con la próxima canción normal. Al volver, se enciende si la tenías encendida.
  document.addEventListener("sl-app-orden", ({ detail }) => {
    const guardados = GM_getValue("ajustes", {});
    if (detail === "fondo") {
      const sonaba = !!document.querySelector(".playControls.sl-con-yt .playControls__play.sl-yt.playing");
      if (document.querySelector(".playControls.sl-con-yt")) document.querySelector("#sl-youtube iframe")?.contentWindow
        .postMessage(JSON.stringify({ event: "command", func: "pauseVideo", args: [] }), "https://www.youtube.com");
      cambiarFuera("ajustes", { ...guardados, youtube: false });
      if (sonaba) seguirConNormal();
    } else if (detail === "frente") cambiarFuera("ajustes", { youtube: true, ...guardados });
    else if (detail.startsWith("saltar:")) saltarA(+detail.slice(7));
    else if (detail === "opciones") ordenes.get("Abrir opciones")?.();
  });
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

// Cuando el script ha quitado YouTube, SoundCloud tiene en pausa la siguiente normal: se le da al play.
function seguirConNormal(veces = 20) {
  setTimeout(() => {
    if (document.querySelector(".playControls.sl-con-yt")) return veces && seguirConNormal(veces - 1);
    const play = document.querySelector(".playControls__play");
    if (play && !play.classList.contains("playing")) play.click();
  }, 250);
}
