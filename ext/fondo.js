"use strict";
// Parte de la extensión que siempre está en marcha: carga el script, hace sus peticiones y habla con la app.

const DIRECCION = "https://raw.githubusercontent.com/Cutorline14/SoundCloud-Debloated/main/soundcloud-debloated.user.js";
const CABECERA = /^\/\/ ==UserScript==[\s\S]*?^\/\/ @name\s+SoundCloud Debloated\s*$[\s\S]*?^\/\/ ==\/UserScript==/m;
// El script solo puede pedir cosas a estas dos direcciones
const PERMITIDAS = ["https://www.youtube.com", "https://sponsor.ajay.app"];

const app = browser.runtime.connectNative("browser");
const avisar = (tipo, datos) => app.postMessage({ tipo, ...datos });
let pagina = null; // la página principal de SoundCloud
let registrado = null, enUso = "0"; // el script que se mete ahora en la página

/* ---------- El script ---------- */
const versionDe = (texto) => texto?.match(/^\/\/ @version\s+([\d.]+)/m)?.[1] || "0";
const masNueva = (a, b) => a.localeCompare(b, "en", { numeric: true }) > 0;
const leer = async (archivo) => (await fetch(browser.runtime.getURL(archivo))).text();

// El aleatorio de la app va al final del script, dentro de él: necesita sus funciones
const conBaraja = (guion, baraja) => { const fin = guion.lastIndexOf("})();"); return arreglar(guion.slice(0, fin)) + baraja + guion.slice(fin); };
// El script toma por clave privada cualquier dirección que acabe en /s-…, y rompe las canciones que se llaman así. Y solo conoce
// el botón de compartir en inglés y en español: se le dicen los demás idiomas de SoundCloud. En polaco se llama igual que el de repostear, que va detrás del de copiar.
// Los botones de su panel de opciones, en el idioma elegido; el resto del panel lo cambia panel.js
const arreglar = (guion) => guion.replace('.pathname.replace(/\\/s-[^/]+$/, "")', "['pathname'].replace(/^.*$/, quitarClave)").replace('[aria-label="Compartir"]', '[aria-label="Compartir"], [aria-label="Teilen"], [aria-label="Partager"], [aria-label="Condividi"], [aria-label="Delen"], [aria-label="Udostępnij"]:not([aria-label="Kopiuj link"] ~ *), [aria-label="Compartilhar"], [aria-label="Dela"]').replace(/boton\(("Restaurar valores iniciales"|"Cerrar"),/g, "boton(textoDelPanel($1),");

async function preparar() {
  const [propio, entorno, panel, inicio, toques, cancion, baraja, aspecto, aspectoCancion, { descargado }] = await Promise.all(
    [...["guion.user.js", "entorno.js", "panel.js", "inicio.js", "toques.js", "cancion.js", "baraja.js", "movil.css", "cancion.css"].map(leer), browser.storage.local.get("descargado")]);
  // El descargado solo se usa si es más nuevo que el que trae la app
  const usar = masNueva(versionDe(descargado), versionDe(propio)) ? descargado : propio;
  const codigo = `(() => {\nconst ASPECTO = ${JSON.stringify(aspecto)}, ASPECTO_CANCION = ${JSON.stringify(aspectoCancion)}, VERSION = ${JSON.stringify(versionDe(usar))};\n${entorno}\n${panel}\n${inicio}\n${toques}\n${cancion}\n${conBaraja(usar, baraja)}\n})();`;
  await registrado?.unregister();
  registrado = await browser.contentScripts.register({
    matches: ["https://soundcloud.com/*"], allFrames: true, runAt: "document_start",
    js: [{ code: `globalThis.codigoDelGuion = ${JSON.stringify(codigo)};` }, { file: "/puente.js" }]
  });
  enUso = versionDe(usar);
  avisar("listo", { version: enUso });
}

// Se mira al abrir la app y cada seis horas mientras siga abierta
async function empezar() {
  await preparar();
  buscarNuevo();
  setInterval(buscarNuevo, 6 * 3600000);
}

// La versión nueva se guarda. La app dice cuándo estrenarla: con la música parada y sin nadie mirando
async function buscarNuevo() {
  try {
    const { descargado, descartada } = await browser.storage.local.get(["descargado", "descartada"]);
    const actual = masNueva(versionDe(descargado), enUso) ? versionDe(descargado) : enUso;
    const respuesta = await fetch(DIRECCION, { cache: "no-cache", credentials: "omit" });
    const texto = await respuesta.text(), version = versionDe(texto);
    if (!respuesta.ok || respuesta.url !== DIRECCION || !CABECERA.test(texto) || !texto.trimEnd().endsWith("})();")) return;
    if (!masNueva(version, actual) || version === descartada) return;
    await browser.storage.local.set({ descargado: texto });
    avisar("guion-nuevo", { version });
  } catch { /* sin conexión: se sigue con el que hay */ }
}

// Un script descargado que no arranca se tira y se vuelve al de la app
async function descartar(version) {
  const { descargado } = await browser.storage.local.get("descargado");
  if (versionDe(descargado) !== version) return avisar("guion-fallo", { version, recargar: false });
  await browser.storage.local.remove("descargado");
  await browser.storage.local.set({ descartada: version });
  avisar("guion-fallo", { version, recargar: true });
}

/* ---------- Peticiones del script ---------- */
async function pedir({ url, timeout = 15000, navegador }) {
  if (!PERMITIDAS.includes(new URL(url).origin)) throw new Error("Dirección no permitida");
  // Se pide como la página, que va en versión de ordenador: el buscador de YouTube para móviles es otro y el script no lo lee
  const traer = () => fetch(url, { signal: AbortSignal.timeout(timeout), headers: { "User-Agent": navegador } });
  let respuesta = await traer().catch(() => traer()); // un corte de la conexión no es un fallo de la canción
  // En Europa YouTube pregunta antes por las cookies: se contesta «Rechazar todo» y se repite
  if (new URL(respuesta.url).hostname === "consent.youtube.com") {
    await browser.cookies.set({ url: "https://www.youtube.com/", domain: ".youtube.com", name: "SOCS", value: "CAI", secure: true, expirationDate: Date.now() / 1000 + 180 * 86400 });
    respuesta = await traer();
  }
  let responseText = await respuesta.text();
  // Alguna vez YouTube contesta sin la lista de vídeos, sobre todo al empezar: se vuelve a pedir
  for (const espera of [500, 1500]) {
    if (!url.includes("/results?") || responseText.includes('"videoRenderer"')) break;
    await new Promise((sigue) => setTimeout(sigue, espera));
    respuesta = await traer();
    responseText = await respuesta.text();
  }
  avisar("registro", { texto: `${respuesta.status} ${respuesta.url.slice(0, 90)} · ${responseText.length} letras · ${responseText.split('"videoRenderer"').length - 1} vídeos` });
  return { status: respuesta.status, responseText };
}

browser.runtime.onMessage.addListener((mensaje) => {
  if (mensaje.tipo === "pedir") return pedir(mensaje).catch((error) => { avisar("registro", { texto: String(error) }); return { error: String(error) }; });
  if (mensaje.tipo === "aviso") avisar("aviso", { texto: mensaje.texto });
  if (mensaje.tipo === "registro") avisar("registro", { texto: mensaje.texto });
  if (mensaje.tipo === "guion-fallo") descartar(mensaje.version);
});

/* ---------- Entre la página y la app ---------- */
browser.runtime.onConnect.addListener((puerto) => {
  pagina = puerto;
  puerto.onMessage.addListener((estado) => avisar("estado", { estado }));
  puerto.onDisconnect.addListener(() => { if (pagina === puerto) pagina = null; });
});
app.onMessage.addListener((mensaje) => {
  if (mensaje.orden === "estrenar") preparar();
  else if (mensaje.orden === "buscar-guion") buscarNuevo().then(() => avisar("guion-revisado", { version: enUso }));
  else pagina?.postMessage(mensaje);
});

empezar().catch((error) => avisar("error", { error: String(error) }));
