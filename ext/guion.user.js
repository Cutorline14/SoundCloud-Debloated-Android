// ==UserScript==
// @name         SoundCloud Debloated
// @namespace    soundcloud-limpio
// @version      1.1.5
// @description  Oculta lo que sobra en SoundCloud: promociones, herramientas de artista, enlaces legales y más. Tú eliges qué.
// @author       Cutor
// @icon         data:image/webp;base64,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
// @homepageURL  https://github.com/Cutorline14/SoundCloud-Debloated
// @supportURL   https://github.com/Cutorline14/SoundCloud-Debloated/issues
// @updateURL    https://raw.githubusercontent.com/Cutorline14/SoundCloud-Debloated/main/soundcloud-debloated.user.js
// @downloadURL  https://raw.githubusercontent.com/Cutorline14/SoundCloud-Debloated/main/soundcloud-debloated.user.js
// @match        https://soundcloud.com/*
// @run-at       document-start
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addValueChangeListener
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @connect      www.youtube.com
// @connect      sponsor.ajay.app
// ==/UserScript==

(function () {
"use strict";

/* ========== Opciones ========== */
// Cada opción: [identificador, texto del panel, encendida de inicio]
const GRUPOS = {
  "General": [
    ["promos", "Ocultar promociones (Go+, Artist Pro, ofertas)", true],
    ["legal", "Enlaces legales solo al final de Inicio", true],
    ["cookies", "Rechazar todas las cookies sin que salga el aviso", true],
    ["movil", "Ocultar anuncio de la app para móviles", true],
    ["inicio-rapido", "Inicio al instante: enseña lo último mientras carga", true],
    ["rapido", "Sin animaciones: todo aparece al momento", true]
  ],
  "Cabecera": [
    ["feed", "Ocultar Feed", true],
    ["estudio", "Artist Studio dentro del menú de tu icono", true],
    ["boton-likes", "Botón Likes a la derecha de Upload", true],
    ["logo", "El logo lleva siempre a Inicio", true],
    ["subir", "Ocultar Upload (subir)", false]
  ],
  "Inicio, columna derecha": [
    ["saludo", "Saludo con tu nombre", true],
    ["herramientas", "Quitar estadísticas y herramientas de artista", true],
    ["cuota", "Ocultar contador de subidas gratis", true],
    ["seguir", "Ocultar artistas sugeridos", true],
    ["nuevas", "Ocultar New tracks (pistas nuevas)", false],
    ["gustados", "Ocultar tus Me gusta", false],
    ["historial", "Ocultar historial de reproducción", false]
  ],
  "Biblioteca": [
    ["biblioteca", "Library abre directamente en Likes", true],
    ["pestanas", "Solo Likes, Playlists e History", true],
    ["cuadros", "Likes siempre en cuadrados, sin título ni View", true],
    ["sin-corazon", "Likes sin el corazón junto a cada título", true],
    ["lupa", "Lupa en vez de la palabra Filter", true]
  ],
  "Canción y reproductor": [
    ["youtube", "Canciones Go+ bloqueadas: ponerlas con YouTube", true],
    ["portada-fija", "YouTube: mejor la versión con solo la portada (más ligera)", true],
    ["intro", "YouTube: saltar la introducción de los videoclips", true],
    ["ocultar-youtube", "YouTube: ocultar el reproductor flotante", true],
    ["compartir", "Share dentro de los 3 puntos", true],
    ["subir-portada", "Playlist: ocultar el botón de subir o cambiar la imagen", true],
    ["siguiente", "Listas: Next up en vez de Share, y Share en los 3 puntos", true],
    ["orden-menu", "3 puntos: Copy Link, Add to Playlist, Next up, Repost, Share, Station y Report", true],
    ["avisos-oscuros", "Avisos en oscuro («Added to Your Library»)", true],
    ["en-blanco", "Si la canción sale en blanco o se queda a medias, volver a cargarla", true],
    ["pagina-sigue", "Si tienes abierta la canción que suena, al pasar a otra abrirla también en grande", true],
    ["reintentar", "Si SoundCloud no puede poner una canción, volver a intentarlo al momento", true],
    ["una-sola", "Si pones una canción, pausar la que suene en otra pestaña", true],
    ["rueda-volumen", "Rueda del ratón sobre el volumen para subirlo o bajarlo", true]
  ]
};

const OPCIONES = Object.values(GRUPOS).flat();
const VALORES_INICIALES = { encendida: true };
for (const [id, , encendida] of OPCIONES) VALORES_INICIALES[id] = encendida;

/* ========== Qué se oculta ========== */
// Si SoundCloud cambia algo y reaparece, se corrige aquí.
const OCULTAR = {
  "promos": `
    .l-product-banners,
    .header__upsellWrapper,
    .playlistConsumerSubUpsell,
    .headerMenu li:has(> .profileMenu__premium, > .moreMenu__proUpsell, > a[href*="artists.soundcloud.com/benefits"])`,
  "legal": `
    .l-footer:not(.l-sidebar-right .l-footer),
    [data-sl-marco] ul:has(> li > a[href="https://soundcloud.com/terms-of-use"]),
    .moreMenu li:has(> a:is(
      [href*="/company/"], [href="/terms-of-use"], [href="/pages/copyright"], [href="/imprint"],
      [href="/download"], [href="/pages/membership"], [href*="/jobs"],
      [href*="developers.soundcloud.com"], [href*="store.soundcloud.com"]
    ))`,
  // El aviso y su fondo oscuro. La ventana de ajustes de cookies, si la abres tú, sí se ve.
  "cookies": `
    #onetrust-banner-sdk,
    #onetrust-consent-sdk:not(:has(> #onetrust-pc-sdk:not(.ot-hide))) > .onetrust-pc-dark-filter`,
  "movil": `.sidebarModule.mobileApps`,
  "feed": `.header__navMenu li:has(> a[data-menu-name="stream"])`,
  "estudio": `.header__forArtistsButton`,
  "subir": `.header :is(.header__soundInput, .header__upload)`,
  // En Inicio van con las estadísticas; en tu perfil, en un recuadro propio.
  "herramientas": `
    .homeCreditTracker,
    .sidebarModule:has(iframe[src*="/embeds/credit-tracker"])`,
  "cuota": `.streamSidebar :is(.quotaMeterWrapper, .sc-font:has(> .quotaMeterWrapper))`,
  "seguir": `.streamSidebar .whoToFollowModule`,
  "nuevas": `.streamSidebar .artistShortcutsModule`,
  "gustados": `.streamSidebar .likesModule`,
  "historial": `.streamSidebar .historyModule`,
  "pestanas": `
    .collectionNav li:has(a:is([href="/you/library"], [href="/you/albums"], [href="/you/stations"], [href="/you/following"]))`,
  "cuadros": `
    .collectionSection__top:has(.listDisplayToggle) > .collectionSection__subHeading,
    .collectionSection__action:has(> .listDisplayToggle)`,
  // Solo el corazón: el candado de las canciones privadas va detrás y se queda.
  "sin-corazon": `
    .collectionSection[data-sl-likes] .playableTile__mainHeadingLike,
    .collectionSection[data-sl-likes] .playableTile__mainHeadingIcon:not(.playableTile__mainHeadingIcon + .playableTile__mainHeadingIcon)`
};

const CSS_OCULTAR = Object.entries(OCULTAR)
  .map(([id, partes]) => `html[data-sl~="${id}"] :is(${partes}) { display: none !important; }`)
  .join("\n");

/* ========== Aspecto ========== */
const CSS_ASPECTO = `
/* Ocultar únicamente el reproductor flotante de YouTube. Si la canción no se puede poner sí sale, con el aviso */
html[data-sl~="ocultar-youtube"] #sl-youtube:not(.sl-fallo) {
    display: none !important;
}
/* Sin huecos ni rayas sueltas donde había enlaces */
html[data-sl~="legal"] .moreMenu .headerMenu__list { padding: 0 !important; border: 0 !important; }

/* El pie de la columna derecha se vuelve invisible pero guarda su hueco: sin él, el final
   de la columna queda detrás del reproductor y no se puede bajar más */
html[data-sl~="legal"] .l-sidebar-right .l-footer {
  visibility: hidden !important; box-sizing: border-box; height: 80px; margin: 0; padding: 0; border: 0; overflow: hidden;
}

/* Portadas y ventanas aparecen de golpe, sin fundido */
html[data-sl~="rapido"] :is([class*="g-opacity-transition"], [class*="g-all-transitions"], .sc-artwork, .image__full) {
  transition-duration: .01ms !important; transition-delay: 0s !important;
}

/* Lupa en el buscador de la biblioteca */
html[data-sl~="lupa"] .collectionSection__filterText .textfield__input {
  padding-left: 38px !important;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23999' stroke-width='2' stroke-linecap='round'%3E%3Ccircle cx='10.5' cy='10.5' r='6.5'/%3E%3Cpath d='M15.5 15.5 21 21'/%3E%3C/svg%3E") !important;
  background-repeat: no-repeat !important; background-position: 10px center !important; background-size: 20px !important;
}
html[data-sl~="lupa"] .collectionSection__filterText .textfield__input::placeholder { color: transparent !important; }

/* «Upload image» y «Replace image» salen encima de la foto de la canción, pero cambian la de la playlist:
   de ese recuadro solo se deja la imagen. La portada se sigue cambiando desde el lápiz */
html[data-sl~="subir-portada"] .fullHero:not(.sl-hero) .fullHero__artwork { visibility: hidden; }
html[data-sl~="subir-portada"] .fullHero:not(.sl-hero) .fullHero__artwork :is(.image, .image__full, [class*="tierIndicator"]) { visibility: visible; }
html[data-sl~="subir-portada"] .fullHero:not(.sl-hero) .fullHero__artwork .image > :not(.image__full, [class*="tierIndicator"]) { visibility: hidden; }

/* La barra de volumen no se cierra mientras el ratón está encima */
html[data-sl~="rueda-volumen"] .playControls .volume:hover .volume__sliderWrapper {
  height: 152px; overflow: visible; border: 1px solid rgba(var(--primary-rgb), .15); border-radius: 4px; background-color: var(--surface-color);
}
html[data-sl~="rueda-volumen"] .playControls .volume:hover .volume__sliderWrapper > * { opacity: 1; }

/* Botón Likes de la cabecera, igual que Home y Library */
.header .sl-likes { box-sizing: border-box; height: 46px; border-radius: 0 !important; outline: 0 !important; box-shadow: none !important; }
.header .sl-likes.selected { padding-bottom: 11px; border-bottom: 2px solid var(--primary-color); }
.header__soundInput:has(+ .sl-likes) .header__link { margin-right: 8px; }

/* Saludo y pie de Inicio */
.sl-saludo { padding: 8px 16px 20px; font-size: 16px; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; }
.sl-pie { margin-right: -16px; padding: 40px 16px 24px; text-align: center; font-size: 12px; line-height: 2; }
.sl-pie .footer__localeSelector { margin-top: 4px; }

/* Copia de Inicio mientras carga: por debajo de la cabecera y del reproductor */
#sl-copia { position: absolute; z-index: 900; overflow: hidden; transition: opacity .4s ease; font-family: var(--font-main), system-ui, sans-serif; }
#sl-copia.sl-fuera { opacity: 0; pointer-events: none; }
#sl-copia > * { position: absolute; box-sizing: border-box; overflow: hidden; text-overflow: ellipsis; text-decoration: none; }

/* Next up en el sitio de Share */
html[data-sl~="siguiente"] :is(.trackItem, .sound:not(.playlist)) .sc-button-share { display: none !important; }
/* Avisos como «Added to Your Library»: SoundCloud los pone blancos en el tema oscuro */
html[data-sl~="avisos-oscuros"].mui-theme-dark { --mui-palette-SnackbarContent-bg: #303030; --mui-palette-SnackbarContent-color: #fafafa; }
html[data-sl~="avisos-oscuros"].mui-theme-dark :is(.MuiSnackbarContent-root, .MuiSnackbar-root > .MuiPaper-root) { background: #303030 !important; color: #fafafa !important; }
/* Menú de los 3 puntos, siempre en el mismo orden. Lo que no esté en la lista queda entre Share y Station */
html[data-sl~="orden-menu"] .moreActions__group {
  > * { order: 6; }
  > .sc-button-copylink { order: 1; }
  > .sc-button-addtoset { order: 2; }
  > .addToNextUp { order: 3; }
  > .sc-button-repost { order: 4; }
  > :is(.sc-button-share, .sl-share) { order: 5; }
  > .sc-button-startstation { order: 7; }
  > .sc-button-report { order: 8; }
}
html:not([data-sl~="siguiente"]) .sl-next-up, .moreActions .sl-fuera-menu { display: none !important; }
/* Al volver a poner filas de arriba, el navegador movería la lista por su cuenta y taparía la primera */
.queue__scrollableInner { overflow-anchor: none; }
.sl-next-up svg { display: block; width: 16px; height: 16px; fill: currentColor; }
.sl-next-up.sl-hecho { color: var(--special-color) !important; }
.sl-menu-oculto .dropdownMenu { visibility: hidden !important; }

/* YouTube para las canciones Go+ */
.playControls.sl-con-yt :is(.playControls__prev, .playControls__next, .playControls__play, .playControls__timeline, .playControls__soundBadge):not(.sl-yt) { display: none !important; }
/* «This track can't be played right now»: sobra si la canción ya está sonando con YouTube */
.sl-suena-yt .gritter-item-wrapper.error { display: none !important; }
.playControls.sl-con-yt .playControls__queue { right: var(--sl-hueco, 8px); }
html[data-sl~="ocultar-youtube"] .playControls.sl-con-yt .playControls__queue { right: 8px; }
.playControls__play.sl-yt { display: flex; align-items: center; justify-content: center; }
.playControls__play.sl-yt svg { width: 16px; height: 16px; fill: var(--surface-color, #121212); }
#sl-youtube { position: fixed; z-index: 1002; bottom: 56px; width: 200px; border-radius: 8px;
  contain: layout style; background: #303030; color: #fff; font: 600 12px/28px var(--font-main), system-ui, sans-serif; }
#sl-youtube .sl-cabecera { display: flex; justify-content: space-between; padding: 0 10px; }
#sl-youtube button { padding: 0; border: 0; background: none; color: inherit; font: 400 20px/28px system-ui, sans-serif; cursor: pointer; }
#sl-youtube .sl-hueco { position: relative; width: 200px; height: 200px; border-radius: 8px; background: #000; }
#sl-youtube iframe { display: block; width: 200px; height: 200px; border: 0; }
/* Esquinas redondeadas pintadas encima: recortar un vídeo en marcha hace trabajar el doble a Firefox */
#sl-youtube .sl-hueco::after { --punta: transparent 7.5px, var(--surface-color, #121212) 8px; content: ""; position: absolute; z-index: 2; inset: 0; pointer-events: none;
  background: radial-gradient(circle at 8px 8px, var(--punta)) 0 0, radial-gradient(circle at 0 8px, var(--punta)) 100% 0, radial-gradient(circle at 8px 0, var(--punta)) 0 100%, radial-gradient(circle at 0 0, var(--punta)) 100% 100%;
  background-size: 8px 8px; background-repeat: no-repeat; }
#sl-youtube p { margin: 0; padding: 4px 10px 12px; font-weight: 400; line-height: 1.5; }
#sl-youtube a { color: #ff7a3d; }
/* Mientras suena solo se ve el vídeo: no se puede pulsar, y la × sale al acercar el ratón */
#sl-youtube.sl-limpio iframe { pointer-events: none; }
/* El que está vacío y parado, esperando a la próxima Go+ */
#sl-reserva { position: fixed; z-index: -1; right: 0; bottom: 0; width: 200px; height: 200px; overflow: hidden; visibility: hidden; pointer-events: none; }
#sl-youtube.sl-limpio:not(:hover, :focus-within) { background: none; }
#sl-youtube.sl-limpio:not(:hover, :focus-within) .sl-cabecera { opacity: 0; }
/* La portada tapa el vídeo mientras carga y hasta que YouTube quita su título y sus botones */
#sl-youtube .sl-tapa { position: absolute; z-index: 1; inset: 0; border-radius: 8px; background: #1d1d1d center / cover no-repeat; display: none; pointer-events: none; }
#sl-youtube.sl-tapada .sl-tapa { display: block; }

/* Canciones de YouTube dentro de Next up */
#sl-cola { position: absolute; z-index: 1; top: 0; left: 0; right: 0; }
#sl-cola .sl-fila { position: absolute; top: 0; left: 0; right: 0; height: 56px; background: var(--surface-color); touch-action: none; }
#sl-cola .sl-fila.sl-colocada { transition: transform .3s; }
#sl-cola .sl-fila.sl-arrastra { opacity: .4; }
#sl-cola .sl-icono-yt { flex: none; width: 16px; height: 16px; margin-left: 12px; background: url("https://www.youtube.com/favicon.ico") center / 16px no-repeat; }
#sl-cola .queueItemView__duration:empty, #sl-cola .m-active .queueItemView__actions { width: 12px; }
#sl-raya { pointer-events: none; z-index: 2 !important; }
.sl-con-yt .queue__itemWrapper .queueItemView.m-active:not(:hover) { background: none; }
.sl-con-yt .queue__itemWrapper .queueItemView.m-active:not(:hover) .queueItemView__playButton { display: none; }

/* Panel de opciones */
#sl-panel { --fondo: #fff; --texto: #1c1c1c; --suave: #666; --linea: #e3e3e3; --acento: #d94800;
  width: 360px; max-height: 80vh; margin: auto; padding: 0; border: 1px solid var(--linea); border-radius: 12px;
  background: var(--fondo); color: var(--texto); font: 14px/1.4 "Segoe UI", system-ui, sans-serif; overflow: hidden; }
.theme-dark #sl-panel { --fondo: #1d1f20; --texto: #eee; --suave: #a5a5a5; --linea: #35383a; --acento: #ff7a3d; }
#sl-panel::backdrop { background: rgba(0, 0, 0, .5); }
#sl-panel label { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 0; padding: 7px 16px; color: inherit; font: inherit; cursor: pointer; }
#sl-panel input { width: 18px; height: 18px; margin: 0; flex: none; accent-color: var(--acento); }
#sl-panel .sl-principal { font-size: 16px; font-weight: 600; padding: 14px 16px; border-bottom: 1px solid var(--linea); }
#sl-panel .sl-lista { max-height: calc(80vh - 110px); overflow-y: auto; padding-bottom: 8px; }
#sl-panel .sl-lista.sl-apagada { opacity: .45; }
#sl-panel h2 { margin: 14px 16px 4px; font-size: 12px; font-weight: 600; color: var(--suave); }
#sl-panel footer { display: flex; justify-content: space-between; border-top: 1px solid var(--linea); padding: 12px 16px; }
#sl-panel button { font: inherit; background: none; border: 0; padding: 0; color: var(--acento); cursor: pointer; }
`;

/* ========== Ayudas ========== */
// La página de la canción va en un marco aparte: el script funciona también ahí dentro.
const EN_MARCO = window.top !== window.self;
const RAIZ = document.documentElement;
const RUTA_LIKES = "/you/likes";

const uno = (selector, dentro = document) => dentro.querySelector(selector);
const todos = (selector, dentro = document) => [...dentro.querySelectorAll(selector)];

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto;
  return el;
}

// Repite una comprobación cada poco hasta que devuelve true o se agota.
function esperar(comprobar, veces = 30, cada = 50) {
  if (comprobar()) return;
  let n = 0;
  const reloj = setInterval(() => { if (comprobar() || ++n >= veces) clearInterval(reloj); }, cada);
}

// Al pulsar, hace solo lo indicado y no lo que haría SoundCloud.
function alClic(el, accion) {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    accion();
  });
}

/* ========== Ajustes ========== */
let ajustes = { ...VALORES_INICIALES, ...GM_getValue("ajustes", {}) };

const activa = (id) => ajustes.encendida && ajustes[id];

function marcarOpciones() {
  if (EN_MARCO) RAIZ.setAttribute("data-sl-marco", "");
  RAIZ.setAttribute("data-sl", OPCIONES.map(([id]) => id).filter(activa).join(" "));
}

function aplicar(nuevos) {
  ajustes = { ...ajustes, ...nuevos };
  marcarOpciones();
  mantener();
}

function guardar(cambios) {
  aplicar(cambios);
  GM_setValue("ajustes", ajustes);
}

/* ========== Cookies ========== */
// El aviso no llega a verse (lo oculta el CSS) y aquí se pulsa por detrás su propio «Reject all».
// SoundCloud guarda la respuesta y no vuelve a preguntar. Si ya habías contestado, no hay aviso y no se toca nada.
let cookiesVistas = false;

function rechazarCookies() {
  if (cookiesVistas || !activa("cookies")) return;
  const boton = document.getElementById("onetrust-reject-all-handler");
  if (!boton) return;
  cookiesVistas = true;
  const respuesta = () => document.cookie.match(/OptanonAlertBoxClosed=([^;]*)/)?.[1], antes = respuesta();
  esperar(() => {
    if (respuesta() !== antes) return true;
    boton.click();
    return false;
  }, 40, 250);
}

/* ========== Cabecera ========== */
function ponerLikes() {
  const actual = uno(".sl-likes");
  const subir = activa("boton-likes") && uno(".header__right > .header__soundInput");
  if (!subir) return actual?.remove();
  const boton = actual || crear("a", "header__link sl-likes");
  if (!actual) boton.href = RUTA_LIKES;
  const texto = enEspanol() ? "Me gusta" : "Likes";
  if (boton.textContent !== texto) boton.textContent = texto;
  boton.classList.toggle("selected", location.pathname === RUTA_LIKES);
  if (subir.nextElementSibling !== boton) subir.after(boton);
}

// Artist Studio en el menú de tu icono, justo debajo de Playlists.
function completarPerfil() {
  const lista = uno(".profileMenu .headerMenu__list");
  if (!lista) return false;
  const original = uno(".header__forArtistsButton");
  if (!activa("estudio") || !original || uno(".sl-estudio", lista)) return true;
  // El nombre y la dirección se copian del botón original, en el idioma que tengas.
  const enlace = crear("a", "headerMenu__link sl-estudio");
  enlace.href = original.getAttribute("href") || "/artists";
  enlace.append(iconoEstudio(), original.textContent.trim() || "Artist Studio");
  const fila = crear("li");
  fila.append(enlace);
  (uno('a[href="/you/sets"]', lista)?.closest("li") || lista.firstElementChild).after(fila);
  return true;
}

function iconoEstudio() {
  const nuevo = (nombre, atributos) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", nombre);
    for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
    return el;
  };
  const svg = nuevo("svg", { viewBox: "0 0 16 16", width: 16, height: 16, fill: "none", stroke: "currentColor", "stroke-width": 1.8 });
  svg.append(nuevo("path", { d: "M3 14V8M8 14V2M13 14V5" }));
  const caja = crear("div", "profileMenu__icon");
  caja.append(svg);
  return caja;
}

/* ========== Inicio ========== */
let nombre = null;

// SoundCloud deja tu nombre escrito en la página al cargarla.
function miNombre() {
  for (const { textContent } of nombre ? [] : document.scripts) {
    const datos = textContent.match(/^\s*window\.__sc_hydration\s*=\s*(\[.*\]);?\s*$/s);
    if (!datos) continue;
    try {
      nombre = JSON.parse(datos[1]).find((x) => x.hydratable === "meUser")?.data.username;
    } catch { /* se usa el nombre de tu enlace */ }
  }
  return nombre || uno(".header__userNavUsernameButton")?.getAttribute("href").replace(/\//g, "");
}

function ponerSaludo(enInicio) {
  const actual = uno(".sl-saludo");
  const columna = enInicio && activa("saludo") && uno(".l-sidebar-right .streamSidebar");
  if (!columna) return actual?.remove();
  if (actual && columna.contains(actual)) return;
  const quien = miNombre();
  if (quien) columna.prepend(crear("div", "sl-saludo sc-text-primary", "Hey " + quien));
}

// Copia el pie original debajo del bloque izquierdo, para no chocar con la columna derecha.
function ponerPie(enInicio) {
  const actual = uno(".sl-pie");
  const original = enInicio && activa("legal") && uno(".l-sidebar-right .l-footer");
  if (!original) return actual?.remove();
  const izquierda = !actual && uno(".l-fluid-fixed > .l-main");
  if (!izquierda) return;
  const pie = crear("div", "sl-pie sc-text-secondary");
  for (const n of original.childNodes) pie.append(n.cloneNode(true));
  // Idioma y cookies abren su ventana desde el enlace original, que sigue oculto en su sitio.
  for (const selector of [".localeSelector", ".cookie-manager"]) {
    const copia = uno(selector, pie);
    if (copia) alClic(copia, () => uno(".l-footer " + selector)?.click());
  }
  izquierda.append(pie);
}

/* ========== Inicio al instante ========== */
// SoundCloud rehace Inicio desde cero cada vez que entras. Mientras tanto se enseña encima
// una copia de cómo quedó la última vez (portadas y textos, con sus enlaces). Cuando lo de
// verdad está listo, la copia se funde. Se guarda solo en este navegador.
const CLAVE_COPIA = "sl-inicio";
const MAX_ALTO = 2400;       // hasta dónde se copia, en píxeles
const MAX_PIEZAS = 1200;
const MAX_ESPERA = 12000;    // si tarda más, se quita la copia igualmente
let visita = null;           // la entrada actual a Inicio

const sinSesion = () => !!uno(".header__loginMenu");

function vigilarInicio(enInicio) {
  if (!enInicio || !activa("inicio-rapido")) {
    if (visita) visita.copia?.remove();
    if (visita && !activa("inicio-rapido")) localStorage.removeItem(CLAVE_COPIA);
    visita = null;
    return;
  }
  if (!document.body) return;
  if (!visita) {
    const datos = leerCopia();
    visita = { desde: Date.now(), listaDesde: 0, minimo: datos?.minimo || 4, copia: datos && portadasVisibles() < 4 ? pintarCopia(datos) : null };
    visita.reloj = setInterval(revisarInicio, 150, visita);
  }
}

function revisarInicio(esta) {
  if (visita !== esta) return clearInterval(esta.reloj);
  const ahora = Date.now();
  if (!esta.listaDesde && (portadasVisibles() >= esta.minimo || ahora - esta.desde > MAX_ESPERA)) esta.listaDesde = ahora;
  if (esta.copia && !esta.copia.isConnected) colocarCopia(esta.copia);
  if (esta.copia && esta.listaDesde && ahora - esta.listaDesde > 300) {
    const copia = esta.copia;
    esta.copia = null;
    copia.classList.add("sl-fuera");
    setTimeout(() => copia.remove(), 450);
  }
  // Se guarda cuando ya está asentado y arriba del todo, una vez por visita.
  if (esta.listaDesde && ahora - esta.listaDesde > 4000 && window.scrollY === 0) {
    clearInterval(esta.reloj);
    if (sinSesion()) localStorage.removeItem(CLAVE_COPIA);
    else guardarCopia();
  }
}

// El bloque del centro de Inicio. El perfil usa el mismo molde, pero no lleva .streamSidebar.
const bloqueInicio = () => uno(".l-sidebar-right .streamSidebar") && uno(".l-fluid-fixed > .l-main");

// Cuenta las portadas ya dibujadas en la primera pantalla, también dentro de los marcos.
function portadasVisibles(raiz = bloqueInicio(), arriba = 0) {
  if (!raiz) return 0;
  let n = 0;
  for (const el of todos('img, [style*="background-image"], iframe', raiz)) {
    const caja = el.getBoundingClientRect();
    if (caja.width < 40 || caja.height < 40 || caja.top + arriba > innerHeight) continue;
    if (el.localName === "iframe") n += portadasVisibles(dentroDe(el), arriba + caja.top);
    else if (el.localName === "img" ? el.complete : el.style.opacity !== "0") n++;
  }
  return n;
}

function dentroDe(marco) {
  try { return marco.contentDocument?.body; } catch { return null; }
}

/* ---------- Guardar la copia ---------- */
function guardarCopia() {
  const zona = bloqueInicio()?.parentElement;
  if (!zona || portadasVisibles() < 4) return;
  const { left, top, width, height } = zona.getBoundingClientRect();
  const piezas = [];
  const alto = Math.min(height, MAX_ALTO);
  copiar(zona, -left, -top, { x: 0, y: 0, x2: width, y2: alto }, "", piezas);
  const copia = {
    ventana: innerWidth, desvio: left - RAIZ.clientWidth / 2, top: top + scrollY, width, height: alto,
    fondo: getComputedStyle(document.body).backgroundColor, minimo: Math.max(4, Math.ceil(portadasVisibles() * 0.6)), piezas
  };
  try {
    localStorage.setItem(CLAVE_COPIA, JSON.stringify(copia));
  } catch { /* sin sitio para guardar: Inicio carga como siempre */ }
}

const cruce = (a, b) => ({ x: Math.max(a.x, b.x), y: Math.max(a.y, b.y), x2: Math.min(a.x2, b.x2), y2: Math.min(a.y2, b.y2) });
const seVe = (c) => c.x2 - c.x > 2 && c.y2 - c.y > 2;

// Si una portada asoma solo en parte, guarda qué trozo se ve.
const encaje = (entera, caja) => entera.x < caja.x || entera.y < caja.y || entera.x2 > caja.x2 || entera.y2 > caja.y2
  ? `${entera.x - caja.x}px ${entera.y - caja.y}px / ${entera.x2 - entera.x}px ${entera.y2 - entera.y}px` : undefined;

// Apunta lo que se ve: textos, imágenes y fondos, cada uno con su sitio.
function copiar(nodo, dx, dy, limite, enlace, piezas) {
  if (piezas.length >= MAX_PIEZAS) return;
  const sitio = (r) => ({ x: r.left + dx, y: r.top + dy, x2: r.right + dx, y2: r.bottom + dy });
  const apuntar = (caja, mas) => piezas.push({
    x: Math.round(caja.x), y: Math.round(caja.y), w: Math.ceil(caja.x2 - caja.x), h: Math.ceil(caja.y2 - caja.y), a: enlace || undefined, ...mas
  });

  if (nodo.nodeType === Node.TEXT_NODE) {
    const texto = nodo.data.replace(/\s+/g, " ").trim();
    if (!texto) return;
    const rango = nodo.ownerDocument.createRange();
    rango.selectNodeContents(nodo);
    const caja = cruce(sitio(rango.getBoundingClientRect()), limite);
    if (!seVe(caja)) return;
    const s = getComputedStyle(nodo.parentElement);
    apuntar(caja, { t: texto, c: s.color, f: s.fontSize, g: s.fontWeight, l: s.lineHeight, m: s.textTransform, v: rango.getClientRects().length > 1 ? 1 : undefined });
    return;
  }
  if (nodo.nodeType !== Node.ELEMENT_NODE || nodo.matches("script, style, svg, input")) return;

  const s = getComputedStyle(nodo);
  if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0") return;
  const r = nodo.getBoundingClientRect();
  const caja = cruce(sitio(r), limite);
  // Dirección corta (/artista/cancion): es la que SoundCloud abre sin recargar.
  if (nodo.localName === "a") enlace = nodo.href.replace(location.origin + "/", "/");

  if (seVe(caja)) {
    const url = nodo.localName === "img" ? nodo.currentSrc : s.backgroundImage.match(/url\("(https:[^"]+)"\)/)?.[1];
    const color = s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor;
    const degradado = !url && s.backgroundImage.includes("gradient") && s.backgroundImage;
    const borde = parseFloat(s.borderTopWidth) && parseFloat(s.borderLeftWidth) && s.borderTopStyle !== "none" && `${s.borderTopWidth} solid ${s.borderTopColor}`;
    const ajeno = nodo.localName === "iframe" && !dentroDe(nodo);
    if (url || color || degradado || borde || ajeno) {
      apuntar(caja, {
        i: url || undefined, z: url && encaje(sitio(r), caja), b: degradado || color || (ajeno ? "rgba(128, 128, 128, .15)" : undefined),
        o: borde || undefined, r: s.borderTopLeftRadius !== "0px" ? s.borderTopLeftRadius : undefined
      });
    }
  }
  if (nodo.localName === "iframe") {
    const dentro = dentroDe(nodo);
    if (dentro && seVe(caja)) copiar(dentro, dx + r.left, dy + r.top, caja, enlace, piezas);
    return;
  }
  const recorta = s.overflowX !== "visible" ? caja : limite;
  for (const hijo of nodo.childNodes) copiar(hijo, dx, dy, recorta, enlace, piezas);
}

/* ---------- Enseñar la copia ---------- */
function leerCopia() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_COPIA));
    // Con otro tamaño de ventana o de zoom no encajaría.
    return datos?.ventana === innerWidth ? datos : null;
  } catch { return null; }
}

// Dentro de #app, para que sus enlaces abran sin recargar la página ni cortar la música.
const colocarCopia = (capa) => (uno("#app") || document.body).append(capa);

function pintarCopia(datos) {
  const capa = crear("div");
  capa.id = "sl-copia";
  capa.setAttribute("aria-hidden", "true");
  Object.assign(capa.style, {
    left: `calc(50% + ${datos.desvio}px)`, top: datos.top + "px", width: datos.width + "px", height: datos.height + "px", backgroundColor: datos.fondo
  });
  for (const p of datos.piezas) {
    const el = crear(p.a ? "a" : "div", "", p.t);
    if (p.a) { el.href = p.a; el.tabIndex = -1; }
    const estilo = { left: p.x + "px", top: p.y + "px", width: p.w + "px", height: p.h + "px" };
    if (p.b) estilo.background = p.b;
    if (p.i) estilo.background = `url("${p.i}") ${p.z || "center / cover"} no-repeat`;
    if (p.r) estilo.borderRadius = p.r;
    if (p.o) estilo.border = p.o;
    if (p.t) Object.assign(estilo, { color: p.c, fontSize: p.f, fontWeight: p.g, lineHeight: p.v ? p.l : p.h + "px", textTransform: p.m, whiteSpace: p.v ? "normal" : "nowrap" });
    Object.assign(el.style, estilo);
    capa.append(el);
  }
  colocarCopia(capa);
  return capa;
}

/* ========== Biblioteca ========== */
// La marca va en la propia lista: al abrir una canción, la dirección cambia antes de que la lista desaparezca.
function marcarLikes() {
  if (location.pathname !== RUTA_LIKES) return;
  for (const lista of todos(".l-collection .collectionSection:not([data-sl-likes])")) lista.setAttribute("data-sl-likes", "");
}

/* ========== Canción: Share en los 3 puntos ========== */
const COMPARTIR = 'button:is([aria-label="Share"], [aria-label="Compartir"])';

// Se oculta el propio botón, sin quitarlo: la opción de los 3 puntos lo sigue usando.
function ocultarCompartir() {
  for (const boton of todos(".MuiStack-root > " + COMPARTIR)) {
    const ultimo = boton.parentElement.lastElementChild;
    const sobra = activa("compartir") && ultimo !== boton && ultimo.matches("button");
    if (sobra && boton.style.display !== "none") {
      boton.style.setProperty("display", "none", "important");
      boton.dataset.slOculto = "1";
    } else if (!sobra && boton.dataset.slOculto) {
      boton.style.removeProperty("display");
      delete boton.dataset.slOculto;
    }
  }
}

function alAbrirMas(boton) {
  const original = uno(":scope > " + COMPARTIR, boton.parentElement);
  if (!original || original === boton || boton.nextElementSibling) return;
  esperar(() => {
    const lista = todos('.MuiMenu-list[role="menu"]').pop();
    if (!lista) return false;
    if (uno(".sl-compartir", lista)) return true;
    const opciones = todos('[role="menuitem"]', lista);
    if (!opciones.length) return false;
    const emisora = opciones.find((o) => /station/.test(o.getAttribute("href")) || /station|emisora/i.test(o.textContent));
    const vecina = emisora || opciones[0];
    vecina.before(opcionCompartir(vecina, original, lista));
    return true;
  });
}

// Se copia una opción del propio menú para que tenga el mismo aspecto.
function opcionCompartir(modelo, original, lista) {
  const opcion = modelo.cloneNode(true);
  for (const a of ["href", "target", "id"]) opcion.removeAttribute(a);
  opcion.classList.add("sl-compartir");
  opcion.classList.remove("Mui-focusVisible");
  opcion.tabIndex = -1;

  const viejo = uno("svg", opcion);
  const dibujo = uno("svg", original)?.cloneNode(true);
  if (viejo && dibujo) {
    dibujo.setAttribute("class", viejo.getAttribute("class") || "");
    viejo.replaceWith(dibujo);
  }

  const textos = [];
  const recorrido = document.createTreeWalker(opcion, NodeFilter.SHOW_TEXT);
  while (recorrido.nextNode()) if (recorrido.currentNode.data.trim()) textos.push(recorrido.currentNode);
  textos.forEach((n, i) => { n.data = i ? "" : original.getAttribute("aria-label"); });

  alClic(opcion, () => {
    uno(".MuiBackdrop-root", lista.closest(".MuiModal-root") || document)?.click(); // cierra el menú
    setTimeout(() => original.click(), 250);
  });
  return opcion;
}

/* ========== Canción en blanco ========== */
// SoundCloud enseña las canciones en un marco que reutiliza. A veces el marco se queda
// vacío, a la espera de una orden que no llega: aquí se le manda a la canción.
// Otras veces sale a medias: con trozos grises que esperan datos y no terminan de llegar.
// Solo recarga el marco, nunca la página (la música no se corta), y lo intenta dos veces como mucho.
const ESPERA_BLANCO = 4000, ESPERA_A_MEDIAS = 6000;
let vigilado = {};

function vigilarBlanco() {
  const marco = !document.hidden && activa("en-blanco") && uno("iframe.webiIframe:not(.sc-hidden)");
  if (!marco) return void (vigilado = {});
  const ruta = location.pathname;
  if (vigilado.ruta !== ruta) vigilado = { ruta, desde: Date.now(), intentos: 0, bien: false };
  if (vigilado.bien) return vigilarMedias(marco);
  if (vigilado.intentos >= 2) return;

  const espera = Date.now() - vigilado.desde;
  let texto = "", rutaMarco = "";
  try {
    const dentro = marco.contentDocument;
    texto = (uno("#main", dentro) || dentro.body).innerText.trim();
    rutaMarco = dentro.location.pathname;
  } catch { /* aún no hay nada dentro */ }
  if (texto.length > 20) return void (vigilado.bien = rutaMarco === "/n" + ruta || espera > ESPERA_BLANCO);
  if (espera < ESPERA_BLANCO * (vigilado.intentos + 1)) return;

  vigilado.intentos++;
  recargarMarco(marco);
}

// La página ya se ve, pero ¿siguen en gris los mismos trozos desde hace rato?
function vigilarMedias(marco) {
  const recargas = vigilado.recargas || 0;
  if (recargas >= 2) return;
  let grises = 0, escribiendo = false;
  try {
    const dentro = marco.contentDocument, arriba = marco.getBoundingClientRect().top;
    // Solo cuenta lo que tienes en pantalla: SoundCloud no carga lo de más abajo hasta que llegas.
    grises = todos('[class*="MuiSkeleton"], [role="progressbar"]:not([aria-valuenow])', dentro).filter((el) => {
      const { top, bottom, width } = el.getBoundingClientRect();
      return width && arriba + bottom > 0 && arriba + top < innerHeight;
    }).length;
    escribiendo = !!dentro.activeElement?.matches("input, textarea") && !!dentro.activeElement.value;
  } catch { /* se está cargando */ }
  if (!grises || grises !== vigilado.grises) return void Object.assign(vigilado, { grises, grisDesde: Date.now() });
  if (escribiendo || Date.now() - vigilado.grisDesde < ESPERA_A_MEDIAS * (recargas + 1)) return;
  Object.assign(vigilado, { recargas: recargas + 1, grises: 0, bien: false });
  recargarMarco(marco);
}

function recargarMarco(marco) {
  vigilado.desde = Date.now();
  const destino = new URL(marco.src, location.href);
  destino.pathname = "/n" + location.pathname;
  for (const [k, v] of new URLSearchParams(location.search)) destino.searchParams.set(k, v);
  recargado = marco;
  marco.contentWindow.location.replace(destino.href);
}

// SoundCloud solo le cuenta a la página qué suena y por dónde va cuando algo cambia. Recién recargada no sabe nada
// y su barra se queda en 0:00: en cuanto avisa de que está lista («ready»), se le repite con sus mismos mensajes.
let recargado = null; // el marco que se acaba de recargar

function alEstarLista({ origin, source, data }) {
  if (!recargado || origin !== location.origin || data?.kind !== "ready" || source !== recargado.contentWindow) return;
  const marco = recargado;
  recargado = null;
  contarQueSuena(marco);
}

async function contarQueSuena(marco) {
  const url = cancionDeSoundCloud();
  if (yt || !url) return; // las de YouTube las cuenta contarAPagina
  // Si es la canción abierta se pide con su dirección completa, por si es privada y lleva clave.
  const datos = await pedirDatos(url === soloRuta(location.href) ? location.pathname : url);
  if (yt || !marco.isConnected || cancionDeSoundCloud() !== url) return;
  const enviar = (mensaje) => marco.contentWindow?.postMessage(mensaje, location.origin);
  if (datos) enviar({ kind: "set-current-track", source: null, track: {
    urn: datos.urn || "soundcloud:tracks:" + datos.id, fullDuration: datos.full_duration || datos.duration || 0,
    permalinkUrl: datos.permalink_url || "", title: datos.title || "", artworkUrl: datos.artwork_url || null,
    user: { username: datos.user?.username || "", permalinkUrl: datos.user?.permalink_url || "" }
  } });
  // El reloj de la barra va en segundos; el del audio es más fino, si coincide con él.
  const [segundos] = tiempoDeSoundCloud(), suena = suenaSoundCloud(), volumen = uno(".playControls .volume");
  const fino = audio && Math.abs(audio.currentTime - segundos) < 2 ? audio.currentTime : segundos;
  enviar({ kind: "sync-playback-state", playbackState: {
    isPlayable: true, isLoading: false, isPlaying: suena, isActuallyPlaying: suena, playbackPosition: Math.round(fino * 1000),
    isMuted: !!volumen?.classList.contains("muted"), volume: parseFloat(uno(".volume__sliderWrapper", volumen || document)?.getAttribute("aria-valuenow")) || 0, lastUpdate: Date.now()
  } });
}

/* ========== Canciones Go+ con YouTube ========== */
// Si una canción Go+ no se puede abrir, se busca en YouTube y se pone con su reproductor oficial,
// a la vista encima de la barra. La barra de SoundCloud lo maneja: play, avanzar, volumen, siguiente...
const YOUTUBE = "https://www.youtube.com";
const ICONO_YOUTUBE = YOUTUBE + "/favicon.ico";
const PISTA = ":is(.sound, .playableTile, .soundBadge, .trackItem, .compactTrackList__item)";
const INSIGNIA = '[class*="tierIndicator__go"]';
const CON_GO = "[data-sl-go]"; // la marca que pone encenderGo
const BOTON_GO = ".sc-button-play[data-sl-go-play]";
const ICONO_PLAY = "M4 2.5v11l9-5.5z", ICONO_PAUSA = "M4 2.5h3v11H4zM9 2.5h3v11H9z"; // de 16 px
const ICONO_PAUSA_24 = "M10 4.5c0-.276-.252-.5-.563-.5H5.563C5.252 4 5 4.224 5 4.5v15c0 .276.252.5.563.5h3.875c.31 0 .562-.224.562-.5v-15ZM19 4.5c0-.276-.252-.5-.563-.5h-3.875c-.31 0-.562.224-.562.5v15c0 .276.252.5.563.5h3.874c.311 0 .563-.224.563-.5v-15Z";
const ICONO_PLAY_24 = "M20.346 11.58a.5.5 0 0 1 0 .84L7.77 20.506a.5.5 0 0 1-.77-.42V3.914a.5.5 0 0 1 .77-.42l12.576 8.084Z";
// La de la página de la canción es más ancha, más alta y con las esquinas suaves
const barraPausa = (x) => `M${x + .5} 4.25h3.75a.5.5 0 0 1 .5.5v14.5a.5.5 0 0 1-.5.5H${x + .5}a.5.5 0 0 1-.5-.5V4.75a.5.5 0 0 1 .5-.5z`;
const ICONO_PAUSA_PAGINA = barraPausa(5.75) + barraPausa(13.5);
const TAPADO = 4500; // lo que tarda YouTube en quitar su título y sus botones
const CLAVE_BUSQUEDAS = "sl-busquedas";
const encontrados = new Map(); // búsquedas ya hechas
try { for (const [k, v] of JSON.parse(localStorage.getItem(CLAVE_BUSQUEDAS)) || []) encontrados.set(k, v); } catch { /* no hay */ }
for (const vieja of ["fija", "video"]) localStorage.removeItem("sl-busquedas-" + vieja); // de versiones anteriores
// Canciones Go+ de Next up que no siguen el orden de la lista: las que añades y las que cambias de sitio.
// «tras» es la canción de SoundCloud detrás de la que van; vacío, justo después de la que suena.
const cola = [];
let yt = null;                 // lo que suena ahora con YouTube

// Mientras suena YouTube, SoundCloud carga la siguiente en silencio: ni se oye ni hay que cortarla de golpe.
// En cada canción nueva SoundCloud vuelve a decir si va con sonido o no. Aquí se apunta lo que pide y se
// cumple cuando acaba YouTube; mientras, el audio sigue callado de verdad.
let audio = null, enSilencio = false, callar = () => {};
if (!EN_MARCO) {
  const medios = HTMLMediaElement.prototype, { play } = medios;
  const mudo = Object.getOwnPropertyDescriptor(medios, "muted"), pedido = new WeakMap();
  const loPedido = (el) => pedido.has(el) ? pedido.get(el) : mudo.get.call(el);
  callar = () => { if (audio) mudo.set.call(audio, enSilencio || loPedido(audio)); };
  Object.defineProperty(medios, "muted", {
    ...mudo,
    get() { return loPedido(this); },
    set(si) {
      pedido.set(this, !!si);
      mudo.set.call(this, enSilencio || !!si);
    }
  });
  medios.play = function () {
    if (!pedido.has(this)) pedido.set(this, mudo.get.call(this));
    audio = this;
    callar();
    return play.apply(this, arguments);
  };
}
function silenciar(si) {
  enSilencio = si;
  callar();
}

const CSS_GO = `
/* En los cuadrados, el play sale al pasar el ratón */
html[data-sl~="youtube"] ${CON_GO}:hover :is(.playableTile__playButton, .soundBadge__playButton) { opacity: 1 !important; visibility: visible !important; }

/* Sin gris, y con el icono de YouTube en vez de GO+ */
html[data-sl~="youtube"] ${CON_GO} :is(.trackItem__content, .trackItem__image, .trackItem__numberWrapper, .trackItem__playCount, .waveform__scene) { opacity: 1 !important; }
html[data-sl~="youtube"] ${CON_GO} :is(.waveform__disabledMessageContainer, .commentForm) { display: none !important; }
/* Las filas pequeñas de la derecha (Likes e historial en Inicio, perfiles) */
html[data-sl~="youtube"] .soundBadge${CON_GO} {
  .soundTitle__title { color: var(--primary-color) !important; }
  :is(.soundTitle__username, .sc-ministats) { color: var(--secondary-color) !important; }
}
html:not([data-sl~="youtube"]) .sl-play-propio { display: none; }
/* SoundCloud dibuja la onda de las Go+ al 20 % de fuerza y las demás al 75 % (100 % al pasar por encima): se sube lo justo */
html[data-sl~="youtube"] ${CON_GO} .waveform { cursor: pointer; }
html[data-sl~="youtube"] ${CON_GO} .waveform.m-disabled .waveform__scene > canvas:first-child { filter: url("#sl-onda-75"); }
html[data-sl~="youtube"] ${CON_GO} .waveform.m-disabled:hover .waveform__scene > canvas:first-child { filter: url("#sl-onda-100"); }
/* Lo mismo en la tarjeta de un álbum que es entero de Go+ */
html[data-sl~="youtube"] .sound:has([data-sl-go-lista]) {
  .waveform__scene { opacity: 1 !important; }
  .waveform__disabledMessageContainer { display: none !important; }
  .waveform { cursor: pointer; }
  .waveform.m-disabled .waveform__scene > canvas:first-child { filter: url("#sl-onda-75"); }
  .waveform.m-disabled:hover .waveform__scene > canvas:first-child { filter: url("#sl-onda-100"); }
}
#sl-filtros { position: absolute; width: 0; height: 0; }
/* En la que suena, la onda que avanza va en su lugar */
.waveform.sl-con-onda > .waveform__layer { visibility: hidden; }
/* «YouTube» a la derecha, delante de la fecha, en las tarjetas de búsqueda y de los perfiles */
.sl-de-youtube { display: inline-flex; align-items: center; gap: 4px; margin-right: 10px; color: var(--primary-color, #fff); font: 600 12px/16px var(--font-main), system-ui, sans-serif; vertical-align: middle; }
.sl-de-youtube::before { content: ""; width: 16px; height: 16px; background: url("${ICONO_YOUTUBE}") center / 16px no-repeat; }
html:not([data-sl~="youtube"]) .sl-de-youtube { display: none; }
/* En las portadas cuadradas (Likes, Inicio…), solo el logo, en la esquina derecha a la altura del artista */
html[data-sl~="youtube"] .playableTile${CON_GO} .playableTile__usernameHeadingContainer { position: relative; padding-right: 24px; }
html[data-sl~="youtube"] .playableTile${CON_GO} .playableTile__usernameHeadingContainer::after { content: ""; position: absolute; top: 0; right: 0; width: 16px; height: 100%; background: url("${ICONO_YOUTUBE}") center / 16px no-repeat; }
html[data-sl~="youtube"] :is(${INSIGNIA}, [data-sl-insignia]) { width: 20px !important; min-width: 0 !important; height: 16px !important; padding: 0 !important; background: url("${ICONO_YOUTUBE}") center / 16px no-repeat !important; }
html[data-sl~="youtube"] :is(${INSIGNIA}, [data-sl-insignia]) > * { visibility: hidden !important; }
html[data-sl~="youtube"] :is(.playableTile, .soundBadge) ${INSIGNIA}, html[data-sl~="youtube"] [data-sl-insignia] { width: 24px !important; height: 22px !important; }

/* Mientras suena YouTube, SoundCloud prepara en silencio la siguiente normal: que en las listas no parezca que suena */
.sl-suena-yt :is(.playableTile, .soundBadge).m-playing :is(.playableTile__artwork, .soundBadge__artwork):not(:hover) :is(.playableTile__playButton, .soundBadge__playButton) { opacity: 0 !important; visibility: hidden !important; transition: none; }
.sl-suena-yt :is(.playableTile, .soundBadge, .sound, .trackItem) .sc-button-pause svg path { d: path("${ICONO_PLAY_24}"); }
/* También su círculo de carga, que gira y usa un dibujo de 38 px en vez de 24: quieto y a su tamaño. Donde toque pausa, lo cambian las otras reglas */
.sl-suena-yt :where(.sl-hero, .playableTile, .soundBadge, .sound, .trackItem) .sc-icons-loading-spinner path { d: path("${ICONO_PLAY_24}"); animation: none; transform-origin: 0 0; transform: scale(1.58333); }
/* Con !important: SoundCloud carga su estilo después y, si empatan, ganaría el suyo */
.sl-suena-yt .trackItem.active:not([data-sl-suena]) {
  .trackItem__trackTitle { color: var(--primary-color) !important; }
  :is(.trackItem__content, .trackItem__username, .trackItem__number, .trackItem__separator) { color: var(--secondary-color) !important; }
  &:not(:hover) :is(.trackItem__play, .trackItem__actions) { display: none !important; }
  &:not(:hover) .trackItem__playCount { display: block !important; }
  &:not(:hover) .trackItem__additional { right: auto !important; }
}
/* La de YouTube que suena enseña sus botones siempre, como las de SoundCloud, en vez de las reproducciones */
.trackItem[data-sl-suena] {
  .trackItem__actions { display: block !important; }
  :is(.trackItem__playCount, .trackItem__privateIcon, .trackItem__relativeUploadTime, .trackItem__tierIndicator) { display: none !important; }
}
/* SoundCloud pone en gris la flecha de siguiente cuando se acaba su cola, y también le toca a la copia */
.playControls__control.sl-yt:is(.playControls__next, .playControls__prev) { opacity: 1 !important; cursor: pointer !important; }
/* La que suena, marcada en su lista como las demás */
[data-sl-suena] :is(.trackItem__trackTitle, .trackItem__username, .trackItem__number, .trackItem__separator, .playableTile__mainHeading, .soundTitle__title) { color: var(--special-color) !important; }
[data-sl-suena] :is(.trackItem__play, .playableTile__playButton, .soundBadge__playButton) { display: block !important; opacity: 1 !important; visibility: visible !important; }
:is([data-sl-suena="si"] .sc-button-play, .sound:has([data-sl-suena="si"]) [data-sl-go-lista]) svg path { d: path("${ICONO_PAUSA_24}"); }

/* Página de la canción: fuera los avisos de Go+ y se puede pulsar la onda */
html[data-sl~="youtube"] :is([data-sl-anuncio], [data-sl-banner], [data-sl-aviso], [data-sl-sin-comentar], [data-sl-invitacion]) { display: none !important; }
html[data-sl~="youtube"] [data-sl-onda] { pointer-events: auto !important; cursor: pointer !important; touch-action: none; }
/* El play grande, con los colores que lleva en las canciones normales */
html[data-sl~="youtube"] :is([data-sl-play], main a[aria-label*="Go+"]) { color: var(--mui-palette-contrast-contrastText) !important; background-color: transparent !important; outline-color: var(--mui-palette-contrast-main) !important; }
html[data-sl~="youtube"] :is([data-sl-play], main a[aria-label*="Go+"]):hover { background-color: var(--mui-palette-contrast-hoverFill) !important; }
/* Comentarios desactivados */
[data-sl-apagado] .MuiInputBase-root { background-color: var(--mui-palette-contrast-dark) !important; outline-color: var(--mui-palette-contrast-dark) !important; }
[data-sl-apagado] .MuiInputBase-root > :not(input, fieldset) { display: none !important; }
[data-sl-apagado] input { text-align: center; }
[data-sl-apagado] input::placeholder { color: var(--mui-palette-contrast-light) !important; font-weight: bold; text-align: center; }

/* Cabecera de la playlist: portada y onda de la que suena con YouTube */
.fullHero.sl-hero .fullHero__waveform { visibility: visible !important; }
.fullHero.sl-hero :is(.waveformWrapper__waveform, .fullHero__tracksSummary) { visibility: hidden !important; }
.fullHero.sl-hero .fullHero__artwork .image { position: relative; }
/* De la portada de SoundCloud no se ve nada: ni la suya, ni «Replace image», que es de la playlist */
.fullHero.sl-hero .fullHero__artwork { visibility: hidden !important; }
#sl-hero-portada { visibility: visible; position: absolute; z-index: 1; inset: 0; border-radius: inherit; background: center / cover; cursor: pointer; }
#sl-foto { max-width: 544px; outline: 0; margin: auto; padding: 16px; border: 0; border-radius: 4px; background: var(--surface-color, #121212); color: var(--primary-color, #fff); font: 600 20px/1.4 var(--font-main), system-ui, sans-serif; cursor: pointer; }
#sl-foto::backdrop { background: rgba(var(--primary-rgb, 255, 255, 255), .4); }
#sl-foto img { display: block; width: 512px; max-width: 100%; aspect-ratio: 1; margin-top: 16px; border-radius: 8px; object-fit: cover; }
#sl-hero-fondo { position: absolute; inset: 0; }
.sl-onda { position: absolute; z-index: 1; inset: 0; cursor: pointer; touch-action: none; }
.sl-onda canvas { display: block; transition: opacity .15s; }
[data-sl-suena="pausa"] .sl-onda:not(:hover) canvas { opacity: .75; }
/* Los tiempos, con las medidas de SoundCloud */
.sl-onda span { position: absolute; top: calc(70% - 15px); left: 0; padding: 0 2px; background: #000; color: #ff6500; font: 10px/14px Inter, sans-serif; pointer-events: none; }
.sl-onda span + span { left: auto; right: 0; color: #fff; }
.sl-hero[data-sl-hero="si"] .soundTitle__playButton .sc-button-play svg path { d: path("${ICONO_PAUSA_24}"); }
`;

/* ---------- La canción y su lista ---------- */
const enlaceDe = (caja) => uno(".soundTitle__title, .audibleTile__audibleHeading, .trackItem__trackTitle", caja)
  || uno("a.compactTrackList__item, .compactTrackList__item a", caja) || uno("a", caja);
// En las playlists algunas direcciones acaban en una clave (/artista/cancion/s-Ab1…) que la barra no lleva: se quita,
// o parecerían dos canciones distintas.
const soloRuta = (url) => url ? new URL(url, location.origin).pathname.replace(/\/s-[^/]+$/, "") : "";
const rutaDe = (caja) => soloRuta(enlaceDe(caja)?.getAttribute("href"));

// La portada de una canción. Si aún no se ha cargado se deja vacía y se pide luego: nunca vale una foto
// de perfil, como la tuya de la caja de comentar.
const sinFotos = (portada = "") => /\/avatars-/.test(portada) ? "" : portada;
const portadaDe = (caja) => todos('[style*="background-image"]', caja)
  .filter((el) => !el.closest(".commentForm, .userAvatar, .sc-avatar")).map((el) => sinFotos(el.style.backgroundImage)).find(Boolean) || "";

function datosPista(caja) {
  const enlace = enlaceDe(caja), boton = uno(".sc-button-play", caja);
  const autor = uno("a.soundTitle__username, .playableTile__usernameHeading, .audibleTile__usernameHeading, .trackItem__username, .compactTrackList__user", caja);
  const limpio = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const duracion = limpio(uno(".sound__waveform", caja)).match(/(\d+:)?\d+:\d\d/)?.[0];
  const deGo = !!boton?.hasAttribute("data-sl-go-play");
  const apagada = deGo || !!boton?.classList.contains("sc-button-disabled");
  return {
    titulo: limpio(enlace), artista: limpio(autor), url: soloRuta(enlace?.getAttribute("href")),
    urlArtista: soloRuta(autor?.closest("a")?.getAttribute("href")),
    portada: portadaDe(caja),
    duracion: enSegundos(duracion), go: deGo || (apagada && !!uno(INSIGNIA, caja)), apagada
  };
}

// La lista de la que sale lo que suena. Se guarda con sus datos, no con la página: así da igual
// bajar, salir y volver a entrar, o abrir SoundCloud al día siguiente.
let lista = { ruta: "", pistas: [], sitio: null };
try {
  const { ruta, pistas } = JSON.parse(localStorage.getItem("sl-lista"));
  for (const pista of pistas) Object.assign(pista, { portada: sinFotos(pista.portada), url: soloRuta(pista.url) }); // las guardadas con versiones anteriores
  if (pistas) Object.assign(lista, { ruta, pistas });
} catch { /* no hay */ }

const lugarDe = (url) => lista.pistas.findIndex((p) => p.url === url);

function guardarLista(sitio) {
  encenderGo();
  // En las listas pequeñas de los perfiles cada canción lleva dos cajas, una dentro de otra: cuenta la de dentro.
  const nuevas = todos(PISTA, sitio).filter((c) => sitioDe(c) === sitio && !(c.matches(".compactTrackList__item") && uno(".trackItem", c))).map(datosPista)
    .filter((p) => p.url && (p.go || !p.apagada || lugarDe(p.url) >= 0)); // una normal que falla un rato sigue en la lista
  // Al volver a entrar solo hay cargadas las primeras: si es la misma lista, se queda la larga y se ponen al día esas.
  if (!nuevas.length) return;
  // Al abrir una canción la dirección cambia antes de que la lista desaparezca: sigue siendo la de antes.
  const ruta = sitio === lista.sitio ? lista.ruta : location.pathname;
  const misma = ruta === lista.ruta && nuevas.every((p, i) => p.url === lista.pistas[i]?.url);
  if (misma) nuevas.forEach((p, i) => Object.assign(lista.pistas[i], p, { portada: p.portada || lista.pistas[i].portada }));
  else lista.pistas = nuevas.slice(0, 500);
  lista.ruta = ruta;
  if (!misma) try { localStorage.setItem("sl-lista", JSON.stringify({ ruta: lista.ruta, pistas: lista.pistas })); } catch { /* sin espacio */ }
  lista.sitio = sitio;
}

const sitioDe = (caja) => caja.parentElement.closest("ul, ol") || caja.parentElement;

const enSegundos = (t) => (t || "").split(":").reduce((s, n) => s * 60 + (+n || 0), 0);
const enReloj = (s) => {
  const [h, m, r] = [Math.floor(s / 3600), Math.floor(s / 60) % 60, Math.floor(s) % 60];
  return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(r).padStart(2, "0");
};

/* ---------- No saltarse las Go+ ---------- */
// SoundCloud se salta las Go+. Cuando cambia de canción se mira si había alguna en medio y se pone;
// al acabar, sigue con la que SoundCloud ya tenía preparada.
let ultimaCancion = ""; // la que tiene puesta SoundCloud
let ancla = ""; // por dónde va la lista: no cambia si en medio suena algo añadido a Next up
const resueltas = new Set(); // canciones cuyas Go+ de detrás has ordenado o quitado: manda tu orden

// Con el modo aleatorio, SoundCloud desordena las normales. Las Go+ se reparten al azar detrás de ellas:
// así salen mezcladas y ninguna se repite. Si la lista crece al bajar, se reparten solo las nuevas.
const BARAJAR = ".shuffleControl.m-shuffling";
const alAzar = (cuantas) => Math.floor(Math.random() * cuantas);
let reparto = null; // { pistas: la lista repartida, grupos: canción normal → las Go+ que van detrás }

function repartir() {
  if (reparto?.pistas === lista.pistas) return reparto.grupos;
  const normales = lista.pistas.filter((p) => !p.go), grupos = reparto?.grupos || new Map();
  // Lo repartido con otra lista ya no vale. En el grupo sin canción normal va la Go+ que has elegido tú
  // (si no, volvería a salir más tarde) y, si la lista es entera de Go+, todas.
  for (const [base, grupo] of grupos) {
    if ((base ? lugarDe(base) < 0 : normales.length && grupo.length > 1) || grupo.some((p) => lugarDe(p.url) < 0)) grupos.delete(base);
  }
  const puestas = new Set([...grupos.values()].flat().map((p) => p.url));
  for (const pista of lista.pistas) {
    if (!pista.go || puestas.has(pista.url)) continue;
    puestas.add(pista.url);
    const base = normales.length && pista.url !== ancla ? normales[alAzar(normales.length)].url : "";
    if (!grupos.has(base)) grupos.set(base, []);
    // La que suena va la primera de su grupo, y las demás siempre después de ella.
    const grupo = grupos.get(base), desde = grupo.findIndex((p) => p.url === ancla) + 1;
    grupo.splice(pista.url === ancla ? 0 : desde + alAzar(grupo.length - desde + 1), 0, pista);
  }
  reparto = { pistas: lista.pistas, grupos };
  return grupos;
}

// El orden en el que va una canción con el modo aleatorio: la normal (si hay) y sus Go+.
function grupoDe(url) {
  for (const [base, grupo] of repartir()) {
    const orden = base ? [lista.pistas[lugarDe(base)], ...grupo] : grupo;
    if (orden.some((p) => p.url === url)) return orden;
  }
  return [];
}

// La canción normal que va después de un sitio de la lista; con el modo aleatorio, una cualquiera de las que se ven.
function normalTras(lugar) {
  if (lugar < 0) return "";
  if (uno(BARAJAR)) {
    const normales = lista.pistas.filter((p) => !p.go && botonNormal(p.url));
    return normales[alAzar(normales.length)]?.url || "";
  }
  while (lista.pistas[++lugar]?.go);
  return lista.pistas[lugar]?.url || "";
}

// Las Go+ que van justo detrás de una canción.
function deLista(base) {
  if (resueltas.has(base)) return [];
  if (uno(BARAJAR)) {
    const orden = grupoDe(base);
    return orden.slice(orden.findIndex((p) => p.url === base) + 1);
  }
  reparto = null;
  const filas = [];
  let i = lugarDe(base);
  if (i >= 0) while (lista.pistas[++i]?.go) filas.push(lista.pistas[i]);
  return filas;
}

// Eliges otra canción de una lista: lo que habías reordenado de la de antes ya no vale; lo añadido, sí.
// Pausar o seguir la que ya suena no es elegir otra.
function elegir(url) {
  if (url === (yt ? yt.pista.url : cancionDeSoundCloud())) return;
  turnos.length = 0; // las flechas que aún esperaban su turno ya no cuentan
  ancla = url;
  reparto = null;
  resueltas.clear();
  for (let i = cola.length; i--;) if (cola[i].deLista) cola.splice(i, 1);
}

// Las que habías puesto detrás de la canción que suena pasan a ir ya las primeras.
function acercarCola(actual) {
  for (const pista of cola) if (pista.tras === actual) pista.tras = "";
}

function sacarDeCola() {
  const i = cola.findIndex((p) => !p.tras);
  return i < 0 ? null : cola.splice(i, 1)[0];
}
let ultimoClic = { sentido: 1, cuando: 0 }; // 1 siguiente, -1 anterior, 0 la has elegido tú

const cancionDeSoundCloud = () => soloRuta(uno(".playControls__soundBadge:not(.sl-yt) .playbackSoundBadge__titleLink")?.getAttribute("href"));

function apuntarClic(target) {
  if (cebando) return;
  const caja = target.closest(PISTA);
  const enFila = target.closest(".trackItem") && !target.closest("a, button"); // pulsar en la fila también la pone
  if (caja && (enFila || target.closest(".sc-button-play"))) elegir(rutaDe(caja));
  // En Next up solo cuenta pulsar una de SoundCloud para ponerla, no sus botones ni las de YouTube.
  const enCola = target.closest(".queueItemView") && !target.closest(".sl-fila, button, a");
  if ((enFila || enCola || target.closest(".sc-button-play:not(.queueItemView *), .waveform")) && !target.closest(".playControls__play")) ultimoClic = { sentido: 0, cuando: Date.now() };
  else if (target.closest(".playControls__next")) ultimoClic = { sentido: 1, cuando: Date.now() };
  else if (target.closest(".playControls__prev")) ultimoClic = { sentido: -1, cuando: Date.now() };
}

function vigilarCancion() {
  const ahora = cancionDeSoundCloud();
  if (!ahora || ahora === ultimaCancion) return;
  const antes = ultimaCancion, primera = !antes;
  ultimaCancion = ahora;
  if (primera && !yt) ancla = ahora;
  if (yt) {
    // Ya se sabe cuál prepara SoundCloud para después (o ha pasado a otra porque esa no se podía poner).
    if (yt.espera || yt.esperando) yt.espera = ahora;
    return;
  }
  if (primera || !activa("youtube")) return;
  const sentido = Date.now() - ultimoClic.cuando < 3000 ? ultimoClic.sentido : 1;
  if (sentido && intercalar(antes, ahora, sentido)) return;
  if (!sentido || lugarDe(ahora) >= 0) ancla = ahora;
  if (!sentido) ultimoClic = { sentido: 1, cuando: 0 }; // ya está puesta la que elegiste: lo que venga después no lo has elegido
  if (lugarDe(ahora) >= 0) return;
  const caja = todos(PISTA).find((c) => rutaDe(c) === ahora);
  if (!caja) return;
  guardarLista(sitioDe(caja));
  ancla = ahora;
}

/* ---------- Cuando SoundCloud no puede poner una canción ---------- */
// Las canciones protegidas necesitan un permiso, y a veces no llega: SoundCloud la apaga 30 segundos, la pone en gris
// y salta a la siguiente. Aquí se le perdona al momento, antes de que lo haga: así se queda puesta, la lista no se
// mueve, y se vuelve a pedir cada vez con más calma, porque insistir muy seguido lo empeora.
let reintento = 0;           // el temporizador del próximo intento
const fallos = new Map();    // canción → { veces: fallos seguidos, cuando }
const ESPERAS = [600, 1500, 3000], ESPERAS_CON_YOUTUBE = [600, 2000, 4000, 8000, 8000, 8000];
const esperaDe = (veces) => (yt ? ESPERAS_CON_YOUTUBE : ESPERAS)[veces - 1] || 0; // 0: ya no se intenta más

// Acaba de fallar la que tiene puesta SoundCloud. Devuelve si se va a volver a intentar.
function perdonarFallo() {
  const url = cancionDeSoundCloud(), antes = fallos.get(url);
  const veces = antes && Date.now() - antes.cuando < 30000 ? antes.veces + 1 : 1, espera = esperaDe(veces);
  if (!activa("reintentar") || !url || !espera) return false;
  fallos.set(url, { veces, cuando: Date.now() });
  for (const aviso of todos(".gritter-item-wrapper.error")) aviso.remove();
  clearTimeout(reintento);
  reintento = setTimeout(() => {
    if (cancionDeSoundCloud() !== url || suenaSoundCloud()) return; // has puesto otra, o ya le has dado tú
    cebando = true;
    playSoundCloud()?.click();
    cebando = false;
  }, espera);
  return true;
}

// SoundCloud la apaga con un temporizador de 30 segundos para volver a encenderla: se le hace encenderla ya.
// Cuando no se va a intentar más se le deja, para que siga con la siguiente.
if (!EN_MARCO && typeof unsafeWindow === "object" && GM_info?.injectInto !== "content") {
  const { setTimeout: original } = unsafeWindow;
  unsafeWindow.setTimeout = function (accion, ms, ...resto) {
    const castigo = ms === 30000 && typeof accion === "function" && String(accion).includes("_temporarilyUnavailable");
    if (castigo && perdonarFallo()) {
      accion();
      return 0;
    }
    return original.call(unsafeWindow, accion, ms, ...resto);
  };
}

// SoundCloud pasa de una canción a otra: antes van las añadidas y las Go+ que hubiera en medio.
function intercalar(antes, ahora, sentido) {
  if (lista.sitio?.isConnected) guardarLista(lista.sitio); // por si se han cargado más al bajar
  const base = lugarDe(antes) >= 0 ? antes : ancla; // si sonaba una de fuera, por donde iba la lista
  if (sentido < 0) return false; // de ir hacia atrás se encarga retroceder
  acercarCola(antes);
  const suya = sacarDeCola(), siguiente = suya || deLista(base)[0];
  return !!siguiente && ponerYoutube(siguiente, lugarDe(suya ? base : siguiente.url), ahora, { deCola: !!suya });
}

/* ---------- Botones de siguiente y anterior con SoundCloud sonando ---------- */
// SoundCloud tarda un pelín en cambiar de canción. Lo que pulses mientras tanto espera su turno:
// si no, se contaría desde la canción de antes y acabarías en otra.
let cambiando = null; // { url: la que tenía puesta, hasta: cuándo dejar de esperar }
const turnos = [];

const cambiaSoundCloud = () => { cambiando = { url: cancionDeSoundCloud(), hasta: Date.now() + 500 }; };
const estaCambiando = () => {
  if (cambiando && (cancionDeSoundCloud() !== cambiando.url || Date.now() > cambiando.hasta)) cambiando = null;
  return !!cambiando;
};

function esperarTurno(selector) {
  if (!turnos.length && !estaCambiando()) return false;
  if (turnos.push(selector) === 1) setTimeout(function atender() {
    if (!estaCambiando()) {
      vigilarCancion();
      const siguiente = turnos.shift(), resto = turnos.splice(0); // vacía, para que este clic no vuelva a esperar
      todos(siguiente).find((b) => b.getClientRects().length)?.click();
      turnos.push(...resto);
    }
    if (turnos.length) setTimeout(atender, 25);
  }, 25);
  return true;
}

// Si después toca una de YouTube, se pone ya, sin esperar a que SoundCloud cambie: así da igual pulsar muy rápido.
// SoundCloud recibe también el clic y deja preparada, en silencio, la que irá detrás.
function adelantar() {
  const actual = cancionDeSoundCloud(), base = lugarDe(actual) >= 0 ? actual : ancla;
  if (lista.sitio?.isConnected) guardarLista(lista.sitio);
  acercarCola(actual);
  const suya = sacarDeCola(), siguiente = suya || deLista(base)[0];
  return !!siguiente && ponerYoutube(siguiente, lugarDe(suya ? base : siguiente.url), "", { deCola: !!suya, esperando: actual });
}

// Hacia atrás: si justo antes hay una de YouTube, SoundCloud se queda donde está, que es la que va después.
// Como siempre, si la canción lleva más de 3 segundos, el botón la empieza de nuevo.
function retroceder() {
  const actual = cancionDeSoundCloud(), lugar = lugarDe(actual) - 1;
  if (tiempoDeSoundCloud()[0] > 3 || uno(BARAJAR) || !lista.pistas[lugar]?.go) return false;
  return ponerYoutube(lista.pistas[lugar], lugar, actual);
}

// Al final de la cola, SoundCloud apaga el botón de siguiente (o se para) aunque detrás queden de YouTube.
let sonabaAntes = false;

/* ---------- La página sigue a la música ---------- */
// Si tienes abierta la canción que suena y se acaba, o pulsas siguiente o anterior, se abre la página de la
// nueva cuando empieza a sonar. Si se repite la misma, si estás escribiendo o con una ventana abierta, o si miras otra página, no se toca nada.
let dejada = null; // la canción que se deja atrás: { url, cuando }

const laQueSuena = () => yt ? yt.pista.url : cancionDeSoundCloud();

function dejarAtras(url) {
  if (activa("pagina-sigue") && url === soloRuta(location.href)) dejada = { url, cuando: Date.now() };
}
const apuntarFinal = (url) => { if (!uno(".repeatControl.m-one")) dejarAtras(url); };

function ocupadoEnLaPagina() {
  const marco = uno("iframe.webiIframe:not(.sc-hidden)"), dentro = marco && dentroDe(marco)?.ownerDocument;
  return [document, dentro].some((doc) => {
    const campo = doc?.activeElement;
    return doc && ((campo?.matches("input, textarea") && campo.value) || todos('[role="dialog"], dialog[open], .modal', doc).some(aLaVista));
  });
}

function seguirEnGrande() {
  // Las de YouTube avisan al terminar; en las de SoundCloud se mira si están en los últimos segundos.
  if (!yt && suenaSoundCloud()) {
    const [hasta, total] = tiempoDeSoundCloud();
    if (total && hasta >= total - 2) apuntarFinal(cancionDeSoundCloud());
  }
  if (!dejada) return;
  if (Date.now() - dejada.cuando > 6000 || soloRuta(location.href) !== dejada.url) return void (dejada = null);
  // Si pulsas la flecha varias veces seguidas, se espera a la última: la barra aún enseña una de paso.
  if (turnos.length || estaCambiando()) return;
  const ahora = laQueSuena();
  if (!ahora || ahora === dejada.url || !(yt ? enMarcha() : suenaSoundCloud())) return;
  dejada = null;
  // Se usa el enlace de la barra: abre la página sin recargar ni cortar la música.
  if (!ocupadoEnLaPagina()) uno(`.playControls__soundBadge${yt ? ".sl-yt" : ":not(.sl-yt)"} .playbackSoundBadge__titleLink`)?.click();
}

// Por dónde va la canción de SoundCloud y cuánto dura, en segundos.
const tiempoDeSoundCloud = () => ["timePassed", "duration"].map((c) => enSegundos(uno(`.playControls__timeline:not(.sl-yt) .playbackTimeline__${c}`)?.textContent.match(/(\d+(?::\d+)+)\s*$/)?.[1]));

/* ---------- Una sola pestaña sonando ---------- */
// Cuando aquí empieza a sonar algo se avisa a las demás pestañas de SoundCloud, y la que esté sonando se pausa.
const pestanas = EN_MARCO ? null : new BroadcastChannel("sl-pestanas");
let sonabaAqui = false;

function avisarPestanas() {
  const suena = suenaSoundCloud() || enMarcha();
  if (suena && !sonabaAqui && activa("una-sola")) pestanas.postMessage("suena");
  sonabaAqui = suena;
}

function pausarTodo() {
  if (!activa("una-sola")) return;
  if (enMarcha()) alternarYoutube();
  pausarSoundCloud();
  sonabaAqui = false; // si aquí se vuelve a dar al play, que avise otra vez
}

// Si detrás de una normal va una de YouTube, entra un pelín antes de que acabe:
// así SoundCloud no llega a enseñar la siguiente suya. Con «repetir una» no se toca.
let entrada = null;
function entrarATiempo(url) {
  const falta = audio ? audio.duration - audio.currentTime : NaN;
  if (entrada || !(falta > 0 && falta < 1.2) || uno(".repeatControl.m-one")) return;
  entrada = setTimeout(() => {
    entrada = null;
    const sigue = audio.duration - audio.currentTime < .5; // por si justo entonces la has echado hacia atrás
    if (yt || !sigue || !suenaSoundCloud() || cancionDeSoundCloud() !== url) return;
    apuntarFinal(url);
    adelantar();
  }, Math.max(0, falta * 1000 - 120));
}

/* ---------- Siguiente y anterior desde las teclas y los auriculares ---------- */
// Mayús + flecha, las teclas de música del teclado y los botones de los auriculares no pasan por la barra: le llegan
// directos a SoundCloud, que salta a su siguiente normal antes de que se pueda poner la de YouTube. Aquí hacen lo
// mismo que pulsar la flecha de la barra.
function pulsarPaso(sentido) {
  const boton = todos(sentido > 0 ? ".playControls__next" : ".playControls__prev").find((b) => b.getClientRects().length);
  if (!activa("youtube") || !boton || boton.disabled) return false;
  boton.click();
  return true;
}

if (!EN_MARCO && typeof unsafeWindow === "object" && GM_info?.injectInto !== "content" && unsafeWindow.MediaSession) {
  const sesion = unsafeWindow.MediaSession.prototype, { setActionHandler: original } = sesion;
  sesion.setActionHandler = function (accion, hacer) {
    const sentido = { nexttrack: 1, previoustrack: -1 }[accion];
    const propio = sentido && hacer ? (detalles) => { if (!pulsarPaso(sentido)) hacer(detalles); } : hacer;
    return original.call(this, accion, propio);
  };
}

function vigilarFinal() {
  const suena = suenaSoundCloud(), actual = cancionDeSoundCloud();
  // Lleva un rato sonando: si más tarde falla otra vez, se empieza a contar de nuevo.
  if (!yt && suena && Date.now() - fallos.get(actual)?.cuando > 5000) fallos.delete(actual);
  if (!yt && activa("youtube") && actual) {
    const quedan = cola.some((p) => !p.tras || p.tras === actual) || deLista(lugarDe(actual) >= 0 ? actual : ancla).length;
    const boton = quedan && uno(".playControls__next:not(.sl-yt)");
    if (boton) {
      boton.disabled = false;
      boton.classList.remove("disabled", "m-disabled");
    }
    const [hasta, total] = tiempoDeSoundCloud();
    if (quedan && sonabaAntes && !suena && total && hasta >= total - 1) adelantar();
    if (quedan && suena) entrarATiempo(actual);
  }
  sonabaAntes = suena;
}

/* ---------- Añadir a Next up ---------- */
const ICONO_NEXT_UP = "M7.81 4.03L4.78 7.06 3.72 6l1.22-1.22H3.75c-.69 0-1.25.56-1.25 1.25v3.85H1V6.03a2.75 2.75 0 012.75-2.75h1.19L3.72 2.06 4.78 1l3.03 3.03zM15 4.75H9v-1.5h6v1.5zM15 9.88H7v-1.5h8v1.5zM1 15h14v-1.5H1V15z";
const enEspanol = () => RAIZ.lang.startsWith("es");
const bloqueadaGo = (caja) => !!caja && !!uno(BOTON_GO, caja);

// En las canciones de las listas, Next up ocupa el sitio de Share. Share sigue ahí, oculto, para usarlo desde los 3 puntos.
function ponerNextUp() {
  if (!activa("siguiente")) return;
  for (const share of todos(":is(.trackItem, .sound:not(.playlist)) .sc-button-share:not([data-sl-visto])")) {
    share.setAttribute("data-sl-visto", "");
    const boton = crear("button", share.className.replace("sc-button-share", "sl-next-up"));
    boton.type = "button";
    boton.setAttribute("aria-label", enEspanol() ? "Añadir a continuación" : "Add to Next up");
    ponerTexto(boton);
    boton.append(crear("div"));
    boton.firstChild.append(dibujo(ICONO_NEXT_UP));
    share.after(boton);
  }
}

// El texto que sale debajo al pasar el ratón, con el mismo cuadrito que los botones de SoundCloud.
function ponerTexto(boton) {
  let cuadro = null, espera = 0;
  const quitar = () => {
    clearTimeout(espera);
    cuadro?.remove();
    cuadro = null;
  };
  boton.addEventListener("mouseenter", () => {
    quitar();
    espera = setTimeout(() => {
      if (!boton.isConnected) return;
      cuadro = crear("div", "tooltip g-z-index-overlay sc-selection-disabled m-is-visible");
      cuadro.append(crear("div", "tooltip__arrow"), crear("div", "tooltip__content sc-text-captions", boton.getAttribute("aria-label")));
      Object.assign(cuadro.style, { position: "absolute", pointerEvents: "none", top: 0, left: 0 });
      document.body.append(cuadro);
      const b = boton.getBoundingClientRect();
      Object.assign(cuadro.style, {
        top: b.bottom + window.scrollY + 11 + "px",
        left: b.left + window.scrollX + (b.width - cuadro.offsetWidth) / 2 + "px"
      });
      setTimeout(quitar, 4000); // por si la fila desaparece sin avisar
    }, 400);
  });
  boton.addEventListener("mouseleave", quitar);
  boton.addEventListener("pointerdown", quitar);
}

function pulsarNextUp(boton) {
  const caja = boton.closest(PISTA);
  boton.classList.add("sl-hecho");
  setTimeout(() => boton.classList.remove("sl-hecho"), 1200);
  if (activa("youtube") && bloqueadaGo(caja)) return anadirACola(datosPista(caja));
  // En las normales se usa la opción de SoundCloud: se abren los 3 puntos sin que se vean y se pulsa.
  RAIZ.classList.add("sl-menu-oculto");
  uno(".sc-button-more", boton.parentElement)?.click();
  esperar(() => {
    const opcion = uno(".moreActions .addToNextUp");
    opcion?.click();
    return !!opcion;
  }, 10);
  setTimeout(() => RAIZ.classList.remove("sl-menu-oculto"), 600);
}

// Los 3 puntos: Add to Playlist, Share y el resto. Donde no hay botón de Next up, esa opción
// se queda en el menú y se enciende para las Go+.
function prepararMenu(caja) {
  esperar(() => {
    const menu = uno(".moreActions");
    if (!menu) return false;
    const nextUp = uno(".addToNextUp", menu), lista = uno(".sc-button-addtoset", menu);
    const share = uno(".sc-button-share", caja);
    if (activa("siguiente") && uno(".sl-next-up", caja) && lista && share && !uno(".sl-share", menu)) {
      nextUp?.classList.add("sl-fuera-menu");
      const opcion = lista.cloneNode(true);
      opcion.classList.replace("sc-button-addtoset", "sl-share");
      opcion.removeAttribute("aria-describedby");
      opcion.title = opcion.ariaLabel = share.title || share.ariaLabel || "Share";
      uno(".sc-button-label", opcion).textContent = opcion.title;
      uno("svg", opcion)?.replaceWith(uno("svg", share).cloneNode(true));
      alClic(opcion, () => { cerrarMenu(); share.click(); });
      lista.after(opcion);
    }
    if (nextUp?.disabled && activa("youtube") && bloqueadaGo(caja)) {
      nextUp.disabled = false;
      alClic(nextUp, () => { anadirACola(datosPista(caja)); cerrarMenu(); });
    }
    return true;
  }, 20, 20);
}

const cerrarMenu = () => document.body.click();

function anadirACola(pista) {
  cola.push({ ...pista, tras: "" });
  pintarCola();
}

// Las de YouTube van dentro de la propia lista de Next up, en su sitio: se abre un hueco entre las
// filas de SoundCloud y se ponen ahí. Son copias de sus filas, así que se ven y se arrastran igual.
const FILA = 56;
let colaVigilada = null, colocando = null, modelo = null, arrastrando = false;

const rutaDeFila = (fila) => soloRuta(uno(".queueItemView__title a", fila)?.getAttribute("href"));
const alturaDe = (fila) => parseFloat(fila.style.transform.split(",")[1]) || 0;
const filasNormales = (sitio) => todos(":scope > .queue__itemWrapper", sitio);

// SoundCloud solo tiene puestas las filas cercanas: se recuerdan las que han ido saliendo.
const vistas = new Map(); // altura → { url, clase }
let firmaVistas = "";

function filasVistas(sitio) {
  const puestas = filasNormales(sitio).filter((f) => !f.style.transform.includes("100%") && uno(".queueItemView", f));
  const activa = puestas.findLast((f) => uno(".m-active", f));
  const firma = [activa && rutaDeFila(activa), activa && alturaDe(activa), sitio.parentElement.style.height].join();
  if (firma !== firmaVistas) vistas.clear();
  firmaVistas = firma;
  for (const f of puestas) {
    const clase = uno(".queueItemView", f).className.match(/m-(active|dimmed|upcoming)/)?.[1];
    if (clase !== "active" || f === activa) vistas.set(alturaDe(f), { y: alturaDe(f), url: rutaDeFila(f), clase });
  }
  return [...vistas.values()].sort((a, b) => a.y - b.y);
}

// Todas las de YouTube con su sitio: «tras», la canción de SoundCloud detrás de la que van (vacío, ahora mismo).
function filasDeCola(sitio) {
  if (!activa("youtube")) return [];
  const actual = yt ? "" : cancionDeSoundCloud();
  const deCola = cola.map((pista) => ({ pista, propia: true, tras: pista.tras === actual ? "" : pista.tras }));
  const filas = [
    ...(yt ? [{ pista: yt.pista, suena: true, tras: "" }] : []),
    ...deCola.filter((f) => !f.tras),
    ...deLista(ancla).map((pista) => ({ pista, tras: "", base: ancla }))
  ];
  const puestas = new Set([actual, ancla]);
  for (const { url, clase } of filasVistas(sitio)) {
    if (clase === "dimmed" || puestas.has(url)) continue;
    puestas.add(url);
    filas.push(...deCola.filter((f) => f.tras === url), ...deLista(url).map((pista) => ({ pista, tras: url, base: url })));
  }
  return filas;
}

function pintarCola() {
  if (arrastrando) return;
  const sitio = uno(".playControls.m-queueVisible .queue__itemsContainer");
  const filas = sitio ? filasDeCola(sitio) : [];
  let bloque = uno("#sl-cola");
  if (!filas.length) {
    if (bloque) {
      bloque.remove();
      colocarCola();
    }
    return;
  }
  modelo = uno(".queue__itemWrapper .queueItemView", sitio) || modelo;
  if (!modelo) return;
  const firma = JSON.stringify([filas.map((f) => [f.pista.url, f.pista.duracion, f.pista.portada, !!f.propia, f.tras]), enMarcha()]);
  const nuevo = bloque?.parentElement !== sitio;
  if (nuevo) {
    bloque?.remove();
    bloque = crear("div");
    bloque.id = "sl-cola";
    sitio.append(bloque);
  }
  if (bloque.dataset.firma !== firma) {
    bloque.dataset.firma = firma;
    const viejas = [...bloque.children];
    bloque.replaceChildren(...filas.map((f) => {
      // La que ya estaba se coloca donde estaba, para que se vea moverse a su sitio nuevo.
      const fila = filaDeCola(f), vieja = viejas.find((v) => v.pista.url === f.pista.url && !!v.suena === !!f.suena);
      if (vieja) fila.style.transform = vieja.style.transform;
      return fila;
    }));
  }
  if (colaVigilada !== sitio) vigilarCola(sitio);
  colocarCola();
  completarFilas(filas);
  if (nuevo && yt) bajarA(alturaPuesta(bloque.firstChild) - FILA); // al abrirla, a la vista
}

// La duración no sale en las listas: se pide a SoundCloud una vez por canción y de una en una.
let completando = false;
async function completarFilas(filas) {
  const faltan = filas.filter(({ pista }) => (!pista.duracion && !pista.sinDuracion) || (!pista.portada && !pista.sinPortada));
  if (completando || !faltan.length) return;
  completando = true;
  for (const { pista } of faltan.slice(0, 12)) {
    const datos = await pedirDatos(pista.url);
    pista.duracion ||= Math.round((datos?.full_duration || 0) / 1000);
    pista.sinDuracion = !pista.duracion;
    // Sin portada propia, SoundCloud enseña la foto del artista.
    const imagen = datos?.artwork_url || datos?.user?.avatar_url;
    if (!pista.portada && imagen) pista.portada = `url("${imagen}")`;
    pista.sinPortada = !pista.portada;
  }
  completando = false;
  pintarCola();
}

function filaDeCola({ pista, suena, propia, tras, base }) {
  const fila = crear("div", "sl-fila"), vista = modelo.cloneNode(true);
  Object.assign(fila, { pista, suena, propia, tras, base });
  vista.className = "queueItemView sc-px-2x sc-py-1x sc-p sc-border-box sc-font-light " + (suena ? "m-active" + (enMarcha() ? " m-playing" : "") : "m-upcoming");
  for (const el of [vista, ...todos("[draggable], [aria-describedby]", vista)]) {
    el.removeAttribute("draggable");
    el.removeAttribute("aria-describedby");
  }
  for (const sobra of todos(".queueItemView__context, .queueItemView__like, .queueItemView__more" + (suena ? ", .queueItemView__remove" : ""), vista)) sobra.remove();
  const portada = uno('[class*="image__full"], .queueItemView__artwork span', vista);
  if (portada) Object.assign(portada.style, { backgroundImage: pista.portada, opacity: 1 });
  const poner = (selector, texto, url) => {
    const el = uno(selector, vista);
    if (el) el.textContent = texto;
    if (el && url) el.setAttribute("href", url);
  };
  poner(".queueItemView__username", pista.artista, pista.urlArtista);
  poner(".queueItemView__title a", pista.titulo, pista.url);
  poner(".queueItemView__duration", pista.duracion ? enReloj(pista.duracion) : "");
  uno(".queueItemView__details", vista)?.after(crear("span", "sl-icono-yt"));
  fila.append(vista);

  fila.addEventListener("click", (e) => {
    if (e.target.closest("a")) return; // el artista y el título llevan a su página, como siempre
    e.preventDefault();
    e.stopPropagation();
    if (e.target.closest(".queueItemView__remove")) return quitarDeCola(fila);
    if (suena) return alternarYoutube();
    const espera = yt?.espera;
    // Si está más adelante, SoundCloud tiene que preparar la que va detrás de ella.
    if (!propia) return void ponerYoutube(pista, lugarDe(pista.url), base === ancla ? espera : "");
    // Al saltar a una, las que tenía delante se dan por pasadas.
    if (!yt) acercarCola(cancionDeSoundCloud());
    if (!tras) for (let otra = sacarDeCola(); otra && otra.url !== pista.url;) otra = sacarDeCola();
    else cola.splice(cola.findIndex((p) => p.url === pista.url), 1);
    ponerYoutube(pista, lugarDe(ancla), espera, { deCola: true });
  });
  if (!suena) hacerArrastrable(fila);
  return fila;
}

// Las Go+ que vienen de la lista pasan a tu orden, para poder moverlas o quitarlas.
function ordenarATuGusto(base) {
  if (!base) return;
  const tras = base === ancla ? "" : base;
  const suyas = deLista(base).map((p) => ({ ...p, tras, deLista: true }));
  cola.splice(cola.findLastIndex((p) => p.tras === tras) + 1 || cola.length, 0, ...suyas);
  resueltas.add(base);
}

const buscarEnCola = (fila) => {
  const tras = fila.base === ancla ? "" : fila.tras;
  const i = cola.findIndex((p) => p.url === fila.pista.url && p.tras === tras);
  return i < 0 ? cola.findIndex((p) => p.url === fila.pista.url) : i;
};

function quitarDeCola(fila) {
  ordenarATuGusto(fila.base);
  const i = buscarEnCola(fila);
  if (i >= 0) cola.splice(i, 1);
  pintarCola();
}

// La deja detrás de otra fila (de YouTube o de SoundCloud) o, sin ninguna, la primera.
function moverEnCola(fila, despues) {
  ordenarATuGusto(fila.base);
  if (despues?.base !== fila.base) ordenarATuGusto(despues?.base);
  const i = buscarEnCola(fila);
  if (i < 0) return;
  const [pista] = cola.splice(i, 1);
  pista.deLista = false;
  const vecina = despues?.pista ? buscarEnCola(despues) : -1;
  if (vecina >= 0) {
    pista.tras = cola[vecina].tras;
    cola.splice(vecina + 1, 0, pista);
  } else {
    pista.tras = despues?.normal || "";
    const primera = cola.findIndex((p) => p.tras === pista.tras);
    cola.splice(primera < 0 ? cola.length : primera, 0, pista);
  }
}

function hacerArrastrable(fila) {
  let desde = null, raya = null, destino = null;
  const sitio = () => colaVigilada;
  const soltar = () => {
    fila.classList.remove("sl-arrastra");
    raya?.remove();
    desde = raya = null;
    arrastrando = false;
  };
  fila.addEventListener("dragstart", (e) => e.preventDefault());
  fila.addEventListener("pointerdown", (e) => { if (!e.button && !e.target.closest("button")) desde = e.clientY; });
  fila.addEventListener("pointermove", (e) => {
    if (desde === null || (!raya && Math.abs(e.clientY - desde) < 6)) return;
    if (!raya) {
      arrastrando = true;
      fila.setPointerCapture(e.pointerId);
      fila.classList.add("sl-arrastra");
      raya = crear("div", "queue__dropIndicator");
      raya.id = "sl-raya";
      raya.append(crear("div", "queue__dropIndicatorText sc-truncate", fila.pista.titulo + " - " + fila.pista.artista));
      sitio().append(raya);
    }
    // Cerca de los bordes, la lista baja o sube sola.
    const caja = uno(".queue__scrollableInner"), { top, bottom } = caja.getBoundingClientRect();
    if (e.clientY < top + 30) caja.scrollBy(0, -12);
    else if (e.clientY > bottom - 30) caja.scrollBy(0, 12);
    destino = sitioDeCaida(e.clientY - sitio().getBoundingClientRect().top);
    raya.style.transform = `translateY(${destino.y}px)`;
  });
  fila.addEventListener("pointerup", () => {
    if (!raya) return void (desde = null);
    fila.addEventListener("click", (e) => { e.preventDefault(); e.stopImmediatePropagation(); }, { capture: true, once: true });
    const { despues } = destino;
    soltar();
    if (despues !== fila) moverEnCola(fila, despues);
    setTimeout(pintarCola, 0);
  });
  fila.addEventListener("pointercancel", soltar);
}

const alturaPuesta = (fila) => fila.pista ? parseFloat(fila.style.transform.slice(11)) || 0 : alturaDe(fila) + (parseFloat(fila.style.top) || 0);

// Detrás de qué fila cae: solo vale después de la que suena.
function sitioDeCaida(y) {
  const normales = filasNormales(colaVigilada).filter((f) => !f.style.transform.includes("100%") && uno(".m-upcoming, .m-active", f));
  const filas = [...normales, ...uno("#sl-cola").children].sort((a, b) => alturaPuesta(a) - alturaPuesta(b));
  const actual = filas.findIndex((f) => yt ? f.suena : uno(".m-active", f));
  const antes = filas.slice(actual + 1).filter((f) => alturaPuesta(f) + FILA / 2 < y).pop();
  const linea = antes ? alturaPuesta(antes) + FILA : actual >= 0 ? alturaPuesta(filas[actual]) + FILA : 0;
  return { y: linea, despues: antes && (antes.pista ? antes : { normal: rutaDeFila(antes) }) };
}

// SoundCloud pone y quita filas al bajar: a las que van detrás de cada hueco se les suma lo que ocupa.
function vigilarCola(sitio) {
  colaVigilada = sitio;
  colocando?.disconnect();
  colocando = new MutationObserver(colocarCola);
  colocando.observe(sitio, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class"] });
  // Mientras arrastras una de SoundCloud se quitan las de YouTube, para que caiga donde la sueltas.
  sitio.addEventListener("dragstart", () => setTimeout(() => {
    arrastrando = true;
    uno("#sl-cola")?.remove();
    colocarCola();
    // Mientras dura el arrastre el navegador no avisa de que el ratón se mueve: al volver a avisar, ha acabado.
    document.addEventListener("pointermove", () => { arrastrando = false; setTimeout(pintarCola, 350); }, { once: true });
  }, 50));
}

let huecos = []; // { y: altura en la lista de SoundCloud, filas: las de YouTube que van ahí }

function colocarCola() {
  const sitio = colaVigilada, bloque = uno("#sl-cola");
  if (!sitio?.isConnected) return;
  huecos = [];
  if (bloque) {
    const normales = filasVistas(sitio), vienen = normales.filter((f) => f.clase !== "dimmed");
    const actual = normales.findLast((f) => f.clase === "active");
    // Si suena YouTube, SoundCloud ya marca la siguiente: el hueco va justo antes.
    const antes = yt && yt.espera && yt.espera === cancionDeSoundCloud();
    const ahora = actual ? actual.y + (antes ? 0 : FILA) : Math.max(0, ...normales.filter((f) => f.clase === "dimmed").map((f) => f.y + FILA));
    const final = Math.max(ahora, ...vienen.map((f) => f.y + FILA));
    for (const fila of bloque.children) {
      const vecina = fila.tras && vienen.find((f) => f.url === fila.tras);
      const y = !fila.tras ? ahora : vecina ? vecina.y + FILA : final;
      const hueco = huecos.find((h) => h.y === y);
      if (hueco) hueco.filas.push(fila);
      else huecos.push({ y, filas: [fila] });
    }
    huecos.sort((a, b) => a.y - b.y);
    let puestas = 0;
    for (const { y, filas } of huecos) for (const fila of filas) {
      const donde = `translateY(${y + FILA * puestas++}px)`;
      if (fila.style.transform !== donde) fila.style.transform = donde;
      if (!fila.classList.contains("sl-colocada")) requestAnimationFrame(() => fila.classList.add("sl-colocada"));
    }
  }
  for (const fila of filasNormales(sitio)) {
    const suma = huecosHasta(alturaDe(fila));
    const baja = suma ? suma + "px" : "";
    if (fila.style.top !== baja) fila.style.top = baja;
  }
  const alto = bloque ? bloque.childElementCount * FILA + "px" : "";
  if (sitio.parentElement.style.paddingBottom !== alto) sitio.parentElement.style.paddingBottom = alto;
  contarBarraSinHuecos(sitio.closest(".queue__scrollableInner"));
}

const huecosHasta = (y) => huecos.reduce((n, h) => h.y <= y ? n + h.filas.length : n, 0) * FILA;

// SoundCloud decide qué filas poner según lo que has bajado: se le descuenta lo que ocupan las de
// YouTube, o al bajar mucho dejaría trozos en blanco.
const BARRA = Object.getOwnPropertyDescriptor(Element.prototype, "scrollTop");
const bajarA = (y) => BARRA.set.call(uno(".queue__scrollableInner"), y);

function contarBarraSinHuecos(caja) {
  if (!caja || caja.slContada) return;
  caja.slContada = true;
  Object.defineProperty(caja, "scrollTop", {
    configurable: true,
    get() {
      let y = BARRA.get.call(this), antes = 0;
      for (const h of huecos) {
        const alto = h.filas.length * FILA, desde = h.y + antes;
        if (y <= desde) break;
        antes += Math.min(alto, y - desde);
      }
      return y - antes;
    },
    set(y) {
      // Si pide quedarse donde está no se toca, y arriba del todo es arriba del todo: con la de YouTube a la vista.
      if (Math.abs(y - this.scrollTop) < 1) return;
      BARRA.set.call(this, y <= 0 ? 0 : y + huecosHasta(y));
    }
  });
}

// Marca las canciones Go+ una sola vez (buscarlas con CSS a todas horas ralentiza la página) y les
// quita el «apagado» que les pone SoundCloud, para que su play se vea y se pulse como cualquiera.
function encenderGo() {
  if (!activa("youtube")) {
    for (const boton of todos(BOTON_GO + ", [data-sl-go-lista]")) {
      boton.removeAttribute("data-sl-go-play");
      boton.removeAttribute("data-sl-go-lista");
      boton.classList.add("sc-button-disabled");
    }
    quitarReserva();
    return;
  }
  ponerFiltros();
  for (const insignia of todos(INSIGNIA + ":not([data-sl-vista])")) {
    insignia.setAttribute("data-sl-vista", "");
    insignia.closest(PISTA)?.setAttribute("data-sl-go", "");
  }
  // Se mira siempre, no solo la primera vez: SoundCloud a veces pone la fecha más tarde o la rehace.
  for (const fecha of todos(".sound:not(.playlist)[data-sl-go] .soundTitle__uploadTime")) {
    if (!uno(".sl-de-youtube", fecha)) fecha.prepend(crear("span", "sl-de-youtube", "YouTube"));
  }
  for (const boton of todos(CON_GO + " .sc-button-play.sc-button-disabled")) {
    if (!uno(INSIGNIA, boton.closest(PISTA))) continue;
    boton.classList.remove("sc-button-disabled");
    boton.setAttribute("data-sl-go-play", "");
    boton.title = enEspanol() ? "Reproducir" : "Play";
  }
  // En las filas pequeñas de la derecha, SoundCloud ni siquiera pone el play a las Go+: se hace uno igual.
  for (const portada of todos(".soundBadge[data-sl-go] .soundBadge__artwork")) {
    if (!uno(".soundBadge__playButton", portada)) portada.append(playPropio());
  }
  // Si un álbum es entero de Go+, SoundCloud apaga también su play grande.
  for (const boton of todos(":is(.fullHero, .sound.playlist) .soundTitle__playButton .sc-button-play.sc-button-disabled")) {
    if (!primeraDelAlbum(boton)) continue;
    boton.classList.remove("sc-button-disabled");
    boton.setAttribute("data-sl-go-lista", "");
    boton.title = enEspanol() ? "Reproducir" : "Play";
  }
}

function playPropio() {
  const sitio = crear("span", "soundBadge__playButton sl-play-propio"), boton = crear("a", "sc-button-play playButton sc-button sc-button-large");
  Object.assign(boton, { role: "button", tabIndex: 0, title: enEspanol() ? "Reproducir" : "Play" });
  boton.setAttribute("data-sl-go-play", "");
  // Dos cajas alrededor del dibujo, como los de SoundCloud
  boton.append(crear("div"));
  boton.firstChild.append(crear("div"));
  boton.firstChild.firstChild.append(dibujo(ICONO_PLAY_24, 24));
  sitio.append(boton);
  return sitio;
}

// Las filas del álbum al que pertenece un elemento: las de su tarjeta o, en su propia página, las de debajo.
const filasDelAlbum = (el) => {
  const donde = el.closest(".sound.playlist") || (el.closest(".fullHero") && uno(".listenDetails .trackList, .trackList"));
  return donde ? todos(".trackItem", donde) : [];
};
const primeraDelAlbum = (el) => filasDelAlbum(el).find(bloqueadaGo);

// El play grande y la onda de un álbum entero de Go+: pone la primera, o pausa y sigue la que ya suena.
function pulsarAlbum(el, parte) {
  if (el.closest(".sl-hero") || filasDelAlbum(el).some((fila) => fila.matches("[data-sl-suena]"))) return alternarYoutube();
  const primera = primeraDelAlbum(el);
  if (!primera) return;
  ponerGo(primera, parte);
  // La tarjeta solo enseña cinco: se abre entera («View 11 tracks») para que siga con las demás.
  // Abierta, el mismo enlace la cierra y ya no lleva número.
  const mas = uno(".compactTrackList__moreLink", el.closest(".sound") || crear("i"));
  if (!/\d/.test(mas?.textContent)) return;
  mas.click();
  setTimeout(() => {
    if (!yt || !primera.isConnected || lugarDe(yt.pista.url) < 0) return;
    guardarLista(sitioDe(primera));
    pintarCola();
  }, 1200);
}

// Pone con YouTube la canción de una caja y apunta la lista en la que está.
function ponerGo(caja, parte = 0) {
  const pista = datosPista(caja);
  elegir(pista.url);
  guardarLista(sitioDe(caja));
  ultimoClic = { sentido: 1, cuando: 0 };
  ponerYoutube(pista, lugarDe(pista.url), "", { parte });
}

// Marca en las listas de la página la que suena, aunque hayas salido y vuelto a entrar.
function marcarSuena() {
  const url = yt?.pista.url;
  encenderGo();
  for (const caja of todos("[data-sl-suena]")) if (rutaDe(caja) !== url) caja.removeAttribute("data-sl-suena");
  if (!url) return;
  for (const enlace of todos(`a:is([href="${url}"], [href^="${url}?"], [href^="${url}/s-"])`)) enlace.closest(CON_GO)?.setAttribute("data-sl-suena", enMarcha() ? "si" : "pausa");
}

/* ---------- Buscar ---------- */
const enlaceBusqueda = ({ artista, titulo }) => YOUTUBE + "/results?search_query=" + encodeURIComponent(artista + " " + titulo);

// Cada forma de elegir (con portada fija o sin ella) se guarda por su lado, aunque cambies la opción a mitad.
const claveBusqueda = (pista) => (activa("portada-fija") ? "fija " : "video ") + enlaceBusqueda(pista);

function guardarBusquedas() {
  try { localStorage.setItem(CLAVE_BUSQUEDAS, JSON.stringify([...encontrados].slice(-300))); } catch { /* sin espacio */ }
}

const buscando = new Map(); // búsquedas en marcha

function buscarVideos(pista) {
  const url = enlaceBusqueda(pista), clave = claveBusqueda(pista);
  if (encontrados.has(clave)) return Promise.resolve(encontrados.get(clave));
  if (buscando.has(clave)) return buscando.get(clave); // ya se está buscando: se espera a esa
  const duracion = conTope(pedirDatos(pista.url), 1200).then((d) => (d?.full_duration || d?.duration || 0) / 1000);
  const busqueda = new Promise((listo) => {
    GM_xmlhttpRequest({
      method: "GET", url, timeout: 15000,
      onload: async ({ responseText }) => {
        pista.duracion = (await duracion) || pista.duracion;
        const ids = elegirVideos(leerResultados(responseText), pista);
        if (ids.length) {
          encontrados.set(clave, ids);
          guardarBusquedas();
        }
        listo(ids);
      },
      onerror: () => listo([]), ontimeout: () => listo([])
    });
  });
  buscando.set(clave, busqueda);
  busqueda.finally(() => buscando.delete(clave));
  return busqueda;
}

/* ---------- Tenerlo listo antes de que le des al play ---------- */
// Busca el vídeo, su introducción y la onda por adelantado.
async function prepararPista(pista) {
  if (!pista.go || !pista.titulo) return;
  pedirOnda(pista.url);
  const [id] = await buscarVideos(pista);
  if (id) buscarIntro(id);
}

// Al pasar el ratón por una Go+, se deja preparada ella y el reproductor de YouTube.
let sobre = null;
function alPasarPorGo({ target }) {
  const grande = target.closest?.("[data-sl-go-lista]");
  const caja = activa("youtube") ? (grande ? primeraDelAlbum(grande) : target.closest?.(CON_GO)) : null;
  if (caja === sobre) return;
  sobre = caja;
  if (!caja) return;
  setTimeout(() => {
    if (sobre !== caja || !bloqueadaGo(caja)) return;
    prepararReserva();
    prepararPista(datosPista(caja));
  }, 80);
}

// Las Go+ que se ven en pantalla se van buscando de una en una y sin prisa, con un tope por página.
const vistasDe = { ruta: "", hechas: new Set() };
async function prepararVisibles() {
  if (!activa("youtube") || document.hidden || buscando.size) return;
  const ruta = location.pathname + location.search;
  if (vistasDe.ruta !== ruta) Object.assign(vistasDe, { ruta, hechas: new Set() });
  if (vistasDe.hechas.size >= 10) return;
  const caja = todos(CON_GO).find((c) => {
    if (vistasDe.hechas.has(rutaDe(c)) || !bloqueadaGo(c)) return false;
    const { top, bottom, height } = c.getBoundingClientRect();
    return height && top >= 0 && bottom <= innerHeight;
  });
  if (!caja) return;
  const pista = datosPista(caja);
  vistasDe.hechas.add(pista.url);
  if (!encontrados.has(claveBusqueda(pista))) prepararPista(pista);
}

function leerResultados(html) {
  const datos = html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  const videos = [];
  const recorrer = (x) => {
    if (!x || typeof x !== "object") return;
    const v = x.videoRenderer;
    if (!v) return Object.values(x).forEach(recorrer);
    videos.push({
      id: v.videoId, titulo: (v.title?.runs || []).map((r) => r.text).join(""),
      canal: v.ownerText?.runs?.[0]?.text || "", duracion: enSegundos(v.lengthText?.simpleText),
      // Las que suben las discográficas solo con la portada, sin videoclip, empiezan así su descripción.
      fija: /Provided to YouTube by/i.test(JSON.stringify(v.detailedMetadataSnippets || ""))
    });
  };
  try { if (datos) recorrer(JSON.parse(datos[1])); } catch { /* YouTube ha cambiado el formato */ }
  return videos.filter((v) => v.id && v.duracion).slice(0, 15);
}

const palabras = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
const OTRAS_VERSIONES = "remix live directo cover karaoke nightcore slowed reverb sped instrumental 8d reaction tutorial extended rehearsal mashup acoustic acustico bass boosted".split(" ");

// Ordena los vídeos por parecido: título, artista, duración y si es la versión oficial.
function elegirVideos(videos, pista) {
  const titulo = palabras(pista.titulo.replace(/[([](feat|ft|con|with)\b.*?[)\]]/gi, "")), artista = palabras(pista.artista.split(",")[0]);
  const pedido = new Set(palabras(pista.titulo));
  const parte = (buscadas, en) => buscadas.length ? buscadas.filter((p) => en.has(p)).length / buscadas.length : 1;
  return videos.map((v, i) => {
    const suTitulo = new Set(palabras(v.titulo)), todo = new Set([...suTitulo, ...palabras(v.canal)]);
    const coincide = parte(titulo, suTitulo);
    let nota = coincide * 2 + parte(artista, todo) - i * 0.03;
    if (parte(artista, new Set(palabras(v.canal))) === 1) nota += 0.4;
    if (/official|oficial|topic/i.test(v.titulo + v.canal)) nota += 0.15;
    if (activa("portada-fija")) nota += v.fija ? 1 : /\baudio\b/i.test(v.titulo) ? 0.3 : 0;
    if (OTRAS_VERSIONES.some((p) => suTitulo.has(p) && !pedido.has(p))) nota -= 1;
    if (pista.duracion) {
      const lejos = Math.abs(v.duracion - pista.duracion);
      nota += lejos <= 5 ? 0.6 : lejos <= 20 ? 0.2 : lejos > 90 ? -0.4 : 0;
    }
    return { id: v.id, nota, coincide };
  }).filter((v) => v.coincide >= 0.5).sort((a, b) => b.nota - a.nota).slice(0, 5).map((v) => v.id);
}

/* ---------- Introducciones (SponsorBlock) ---------- */
// Segundo en el que empieza la música. Solo cuenta lo que va al principio del vídeo; lo demás no se salta.
// Se pregunta con un trozo de la huella del vídeo, así SponsorBlock no sabe cuál es.
const introducciones = new Map();

function buscarIntro(id) {
  if (!activa("intro")) return Promise.resolve(0);
  if (!introducciones.has(id)) introducciones.set(id, pedirIntro(id).catch(() => 0));
  return introducciones.get(id);
}

async function pedirIntro(id) {
  const huella = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(id));
  const trozo = [...new Uint8Array(huella)].slice(0, 2).map((b) => b.toString(16).padStart(2, "0")).join("");
  const url = `https://sponsor.ajay.app/api/skipSegments/${trozo}?categories=${encodeURIComponent('["music_offtopic","intro"]')}`;
  const videos = await new Promise((listo) => GM_xmlhttpRequest({
    method: "GET", url, timeout: 5000,
    onload: ({ status, responseText }) => listo(status === 200 ? JSON.parse(responseText) : []),
    onerror: () => listo([]), ontimeout: () => listo([])
  }));
  const tramos = (videos.find((v) => v.videoID === id)?.segments || []).filter((t) => (t.actionType || "skip") === "skip").map((t) => t.segment).sort((a, b) => a[0] - b[0]);
  let empieza = 0;
  for (const [desde, hasta] of tramos) if (desde <= empieza + 2 && hasta > empieza) empieza = hasta;
  return empieza;
}

const conTope = (promesa, ms, siNo) => Promise.race([promesa, new Promise((listo) => setTimeout(listo, ms, siNo))]);

/* ---------- Poner y quitar ---------- */
// «lugar» es por dónde va la lista y «espera», la canción que SoundCloud tiene lista para después. Además:
// parte      punto por el que empezar, de 0 a 1
// deCola     viene de las añadidas o cambiadas de sitio, no del orden de la lista
// previas    las de la cola que han sonado antes que ella, para poder volver
// esperando  la que sonaba en SoundCloud, si aún no se sabe cuál irá después
// Solo pone canciones Go+ bloqueadas.
function ponerYoutube(pista, lugar = -1, espera = "", { parte = 0, deCola = false, previas = [], esperando = "" } = {}) {
  const barra = uno(".playControls");
  if (!pista.go || !pista.titulo || !barra) return false;
  ancla = lista.pistas[lugar]?.url || ancla;
  // Si ya sonaba otra se aprovecha el mismo reproductor: es mucho más rápido que cargarlo de nuevo.
  const usado = yt && yt.barra.isConnected ? yt : null;
  if (yt && !usado) cerrarYoutube();
  const esta = yt = {
    ...(usado && { barra, caja: usado.caja, hueco: usado.hueco, marco: usado.marco, oido: usado.oido, sinReserva: usado.sinReserva, play: usado.play, linea: usado.linea, ficha: usado.ficha, piezas: usado.piezas, reloj: usado.reloj, volumen: usado.volumen }),
    pista, espera, parte, deCola, previas, esperando, ids: [], tiempo: 0, inicio: 0, duracion: pista.duracion, sonando: false, desde: Date.now(), avance: Date.now()
  };
  if (usado) mandar("pauseVideo");
  else crearReproductor(barra);
  if (!yt.oido) decir({ event: "listening" });
  silenciar(true);
  if (!espera && !esperando && lugar >= 0) setTimeout(() => { if (yt === esta) prepararSiguiente(lugar); }, 1500);
  ponerFicha();
  avisarCambio();
  buscarVideos(pista).then((ids) => {
    if (yt !== esta) return;
    // Portada de verdad si en la lista aún no se había cargado.
    pedirDatos(pista.url).then((datos) => {
      if (pista.portada || !datos?.artwork_url) return;
      pista.portada = `url("${datos.artwork_url}")`;
      if (yt === esta) { ponerPortada(pista.portada); pintarHero(); }
    });
    yt.ids = [...ids];
    siguienteVideo();
  });
  return true;
}

// Carga el mejor vídeo; si no deja ponerse fuera de YouTube, prueba con el siguiente.
async function siguienteVideo() {
  const esta = yt, id = yt.id = yt.ids.shift();
  if (!id) return avisarYoutube();
  yt.avance = Date.now();
  const inicio = await conTope(buscarIntro(id), 900, 0);
  if (yt !== esta || yt.id !== id) return;
  Object.assign(yt, { inicio, tiempo: inicio, avance: Date.now(), pedido: Date.now(), insistido: 0 });
  if (!yt.pista.portada) ponerPortada(yt.pista.portada = `url("https://i.ytimg.com/vi/${id}/hqdefault.jpg")`);
  if (yt.marco && yt.oido) {
    yt.cargado = false; // hasta que deje de hablar del vídeo de antes
    return mandar("loadVideoById", id, inicio);
  }
  // El reproductor aún se está abriendo: la canción se le pide en cuanto conteste.
  if (yt.marco && !yt.sinReserva) {
    yt.cargado = false;
    yt.porCargar = [id, inicio];
    return;
  }
  // Si no contesta, se abre directamente con la canción.
  yt.marco?.remove();
  yt.hueco.append(yt.marco = nuevoMarco(id, inicio));
  Object.assign(yt, { oido: false, cargado: true });
}

// Una ventana de YouTube, con una canción o vacía.
function nuevoMarco(id = "", inicio = 0) {
  const marco = crear("iframe");
  marco.width = marco.height = 200;
  marco.allow = "autoplay; encrypted-media";
  marco.referrerPolicy = "strict-origin-when-cross-origin";
  marco.title = "YouTube";
  // controls=0, disablekb, fs e iv_load_policy: sin barra, botones, teclas, pantalla completa ni notas
  marco.src = `${YOUTUBE}/embed/${id}?enablejsapi=1&autoplay=1&playsinline=1&rel=0&start=${Math.floor(inicio)}` +
    `&controls=0&disablekb=1&fs=0&iv_load_policy=3&origin=${location.origin}`;
  return marco;
}

// Reproductor vacío y parado, esperando a que pongas una Go+. Al ponerla pasa a ser el que se ve.
let reserva = null;
function prepararReserva() {
  if (yt || reserva?.caja.isConnected) return;
  reserva = nuevaCaja();
  guardarCaja(reserva.caja);
  document.body.append(reserva.caja);
}

const guardarCaja = (caja) => { caja.id = "sl-reserva"; };

function quitarReserva() {
  reserva?.caja.remove();
  reserva = null;
}

// Deja buscada la Go+ que viene detrás, para que al llegar a ella empiece enseguida.
async function adelantarBusqueda() {
  const pista = cola.find((p) => !p.tras) || deLista(ancla)[0];
  if (!pista?.go) return;
  const [id] = await buscarVideos(pista);
  if (id) buscarIntro(id);
}

// Al elegir tú una Go+, se le deja a SoundCloud preparada y en pausa la siguiente normal de la lista.
// Así sabe seguir aunque salgas de la página, y las normales suenan siempre con SoundCloud.
let cebando = false;

function prepararSiguiente(lugar) {
  const url = normalTras(lugar);
  if (yt.espera || !url) return;
  if (cancionDeSoundCloud() !== url) {
    // Si SoundCloud está en la normal de antes, le basta con su propio «siguiente»: así respeta su cola.
    let antes = lugar;
    while (lista.pistas[antes]?.go) antes--;
    // Con el modo aleatorio vale desde cualquiera de la lista, y es lo primero que se prueba.
    const baraja = uno(BARAJAR), siguiente = uno(".playControls__next:not(.sl-yt)");
    const vaDetras = baraja ? lugarDe(cancionDeSoundCloud()) >= 0 : cancionDeSoundCloud() === lista.pistas[antes]?.url;
    const boton = (baraja && vaDetras && siguiente) || botonNormal(url) || (vaDetras && siguiente);
    if (!boton) return;
    cambiaSoundCloud();
    cebando = true;
    boton.click();
    cebando = false;
  }
  yt.espera = url;
}

function avisarYoutube() {
  const aviso = crear("p", "", "No he podido poner esta canción. ");
  const enlace = crear("a", "", "Buscarla en YouTube");
  Object.assign(enlace, { href: enlaceBusqueda(yt.pista), target: "_blank", rel: "noopener" });
  aviso.append(enlace);
  yt.hueco.hidden = yt.fallo = true;
  yt.caja.append(aviso);
  yt.caja.classList.remove("sl-limpio");
  yt.caja.classList.add("sl-fallo");
  pintarBarra();
  avisarCambio();
}

function cerrarYoutube() {
  if (!yt) return;
  clearInterval(yt.reloj);
  // El reproductor se guarda parado para la próxima Go+, así no hay que abrirlo otra vez.
  if (yt.marco && yt.oido && !yt.fallo && activa("youtube")) {
    mandar("stopVideo");
    guardarCaja(yt.caja);
    reserva = { caja: yt.caja, hueco: yt.hueco, marco: yt.marco, oido: true };
  } else yt.caja.remove();
  for (const el of yt.piezas) el.remove();
  yt.barra.classList.remove("sl-con-yt");
  RAIZ.classList.remove("sl-suena-yt");
  yt = null;
  silenciar(false);
  avisarCambio();
}

// Mientras carga también cuenta como sonando, igual que en SoundCloud. Si no, al cambiar de canción
// la barra diría «parada» un momento, y PreMiD borraría y volvería a poner el estado de Discord.
const enMarcha = () => !!yt && (yt.sonando || (!yt.empezado && !yt.pausada && !yt.fallo && Date.now() - yt.desde < 8000));

// Todo lo que enseña qué está sonando.
function avisarCambio() {
  pintarCola();
  marcarSuena();
  pintarHero();
  pintarOndas();
  contarAPagina();
}

// Pasa a la canción de al lado: primero las añadidas a Next up y luego la lista, sea de SoundCloud o de YouTube.
function pasarCancion(sentido) {
  if (lista.sitio?.isConnected) guardarLista(lista.sitio);
  if (sentido < 0) volverAtras();
  else seguir();
}

function seguir() {
  const { espera, esperando, pista, deCola, previas } = yt;
  const suya = sacarDeCola(), siguiente = suya || deLista(ancla)[0];
  if (siguiente) return ponerYoutube(siguiente, lugarDe(suya ? ancla : siguiente.url), espera, {
    deCola: !!suya, esperando, previas: !suya ? [] : deCola ? [...previas, pista] : previas
  });
  // Ahora manda la cola de SoundCloud, por si la has cambiado.
  if (espera || (esperando && cancionDeSoundCloud() !== esperando)) return darPasoASoundCloud();
  const normal = normalTras(lugarDe(ancla));
  if (normal && tocarSoundCloud(normal)) return;
  if (esperando) cerrarYoutube();
  else cambiarYCerrar(() => pulsarEnSoundCloud(".playControls__next"));
}

function volverAtras() {
  const { espera, esperando, pista, deCola, previas } = yt, { pistas } = lista;
  resueltas.delete(ancla);
  if (deCola) {
    // La que sonaba vuelve a su sitio en la cola, para que adelante la encuentre otra vez.
    cola.unshift({ ...pista, tras: "" });
    if (previas.length) return ponerYoutube(previas.at(-1), lugarDe(ancla), espera, { deCola: true, esperando, previas: previas.slice(0, -1) });
  }
  let lugar = lugarDe(ancla) - (deCola ? 0 : 1);
  if (!deCola && uno(BARAJAR)) {
    const orden = grupoDe(ancla);
    lugar = lugarDe(orden[orden.findIndex((p) => p.url === ancla) - 1]?.url);
  }
  if (pistas[lugar]?.go) return ponerYoutube(pistas[lugar], lugar, espera, { esperando });
  if (pistas[lugar] && tocarSoundCloud(pistas[lugar].url)) return;
  // No está a mano en la página: SoundCloud tiene puesta la de después, así que la suya de antes es la que toca.
  if (!pistas[lugar] || !espera) return irA(yt.inicio);
  cambiarYCerrar(() => pulsarEnSoundCloud(".playControls__prev"));
}

// Cuando SoundCloud tiene puesta otra canción que no es la que toca, primero se le cambia y luego se quita YouTube:
// al revés, esa otra asomaría un instante en la barra.
function cambiarYCerrar(cambiar) {
  const esta = yt, antes = cancionDeSoundCloud(), desde = Date.now();
  mandar("pauseVideo");
  cambiar();
  esperar(() => {
    if (yt !== esta) return true;
    if (cancionDeSoundCloud() === antes && Date.now() - desde < 500) return false;
    cerrarYoutube();
    return true;
  }, 200, 10);
}

// Le da a un botón de la barra de SoundCloud sin que cuente como pulsado por ti.
function pulsarEnSoundCloud(selector) {
  cambiaSoundCloud();
  cebando = true;
  uno(selector + ":not(.sl-yt)")?.click();
  cebando = false;
}

// SoundCloud sigue con la que tenía preparada. Si justo ahora está cambiando, se le espera un momento.
function darPasoASoundCloud() {
  const url = yt.espera || cancionDeSoundCloud();
  fallos.delete(url); // le toca sonar: se le dan todos los intentos
  if (lugarDe(url) >= 0) ancla = url;
  cerrarYoutube();
  const quieto = Date.now();
  esperar(() => {
    if (yt || suenaSoundCloud()) return true;
    if (Date.now() - quieto < 120 && cancionDeSoundCloud() !== url) return false;
    playSoundCloud()?.click();
    return true;
  }, 10, 40);
}

const botonNormal = (url) => {
  const caja = todos(PISTA).find((c) => rutaDe(c) === url && uno(".sc-button-play:not(.sc-button-disabled, [data-sl-go-play])", c));
  return caja && uno(".sc-button-play", caja);
};

function tocarSoundCloud(url) {
  const boton = cancionDeSoundCloud() === url ? playSoundCloud() : botonNormal(url);
  if (!boton) return false;
  ancla = url;
  if (cancionDeSoundCloud() === url) {
    cerrarYoutube();
    boton.click();
  } else {
    cambiarYCerrar(() => {
      cambiaSoundCloud();
      boton.click();
    });
  }
  return true;
}

/* ---------- La barra de SoundCloud ---------- */
const playSoundCloud = () => uno(".playControls__play:not(.sl-yt)");
const suenaSoundCloud = () => !!playSoundCloud()?.classList.contains("playing");
const pausarSoundCloud = () => { if (suenaSoundCloud()) playSoundCloud().click(); };
// SoundCloud escribe cada texto dos veces, una para lectores de pantalla: se cambia la que se ve.
function escribir(el, texto) {
  const visible = el.lastElementChild || el;
  if (visible.firstChild) visible.firstChild.data = texto;
  else visible.textContent = texto;
}

// Copia las piezas de la barra con su mismo aspecto y esconde las originales mientras suena YouTube.
// Van delante y con la misma forma, para que PreMiD (Discord) lea esta canción y no la de SoundCloud.
function crearReproductor(barra) {
  const copiar = (selector, dentro) => {
    const original = uno(selector + ":not(.sl-yt)", barra);
    const copia = original.cloneNode(dentro);
    copia.classList.add("sl-yt");
    original.before(copia);
    return copia;
  };
  // Siguiente y anterior también se copian: SoundCloud apaga los suyos según su cola, que no cuenta las de YouTube.
  const pasos = [".playControls__prev", ".playControls__next"].map((boton) => copiar(boton, true));
  for (const boton of pasos) {
    boton.disabled = false;
    boton.classList.remove("disabled", "m-disabled");
  }
  const play = copiar(".playControls__play", false);
  const linea = copiar(".playControls__timeline", true);
  const ficha = copiar(".playControls__soundBadge", true);

  play.classList.remove("playing", "disabled");
  play.append(dibujo(ICONO_PLAY));
  alClic(play, alternarYoutube);

  uno(".playbackTimeline", linea).classList.add("has-sound", "is-scrubbable");
  arrastrable(uno(".playbackTimeline__progressWrapper", linea), {
    mueve: (parte) => pintarLinea(linea, parte * yt.duracion, yt.duracion),
    suelta: saltarA
  });

  uno(".playbackSoundBadge", ficha)?.classList.remove("m-queueVisible"); // o el icono de Next up se queda naranja
  for (const el of todos(".playbackSoundBadge__like, .playbackSoundBadge__follow", ficha)) el.remove();
  const verCola = uno(".playbackSoundBadge__showQueue", ficha);
  if (verCola) alClic(verCola, () => uno(".playControls__soundBadge:not(.sl-yt) .playbackSoundBadge__showQueue")?.click());

  const guardada = reserva?.caja.isConnected ? reserva : nuevaCaja();
  reserva = null;
  const { caja } = guardada;
  caja.id = "sl-youtube";

  Object.assign(yt, { barra, ...guardada, play, linea, ficha, piezas: [...pasos, play, linea, ficha], reloj: setInterval(cuidarYoutube, 250) });
  barra.classList.add("sl-con-yt");
  RAIZ.classList.add("sl-suena-yt");
  colocarYoutube(); // antes de enseñarlo, para que no salte de sitio
  if (!caja.isConnected) document.body.append(caja); // moverla de sitio la haría cargar otra vez
}

// La ventana del reproductor: cabecera, vídeo y la portada que lo tapa al empezar.
function nuevaCaja() {
  const caja = crear("div", "sl-limpio sl-tapada");
  const cabecera = crear("div", "sl-cabecera", "YouTube");
  const cerrar = crear("button", "", "×");
  cerrar.title = "Cerrar";
  alClic(cerrar, cerrarYoutube);
  cabecera.append(cerrar);
  const hueco = crear("div", "sl-hueco"), marco = nuevoMarco();
  hueco.append(crear("div", "sl-tapa"), marco);
  caja.append(cabecera, hueco);
  return { caja, hueco, marco, oido: false };
}

// Pone en la barra y en el recuadro los datos de la canción.
function ponerFicha() {
  const { pista, ficha, caja, hueco } = yt;
  const poner = (selector, texto, url) => {
    const el = uno(selector, ficha);
    if (!el) return;
    if (texto) escribir(el, el.title = texto);
    if (url) el.setAttribute("href", url);
  };
  poner(".playbackSoundBadge__avatar", "", pista.url);
  poner(".playbackSoundBadge__lightLink", pista.artista, pista.urlArtista);
  poner(".playbackSoundBadge__titleLink", pista.titulo, pista.url);
  ponerPortada(pista.portada);
  uno("p", caja)?.remove();
  hueco.hidden = false;
  caja.className = "sl-limpio sl-tapada";
  pintarBarra();
}

// Las portadas de las listas son diminutas: esta es la misma en grande.
const enGrande = (imagen) => imagen.replace(/-(?:t\d+x\d+|large|small|badge|tiny|mini)\.(jpg|png)/, "-t500x500.$1");

function ponerPortada(imagen) {
  const portada = uno(".playbackSoundBadge__avatar span", yt.ficha);
  if (portada) Object.assign(portada.style, { backgroundImage: imagen, opacity: 1 });
  uno(".sl-tapa", yt.caja).style.backgroundImage = enGrande(imagen);
}

// El vídeo va siempre a la derecha del todo, al lado de Next up. Si no cabe, Next up se corre a la izquierda.
function colocarYoutube() {
  const zona = (uno(".playControls__queue", yt.barra)?.offsetParent || yt.barra).getBoundingClientRect();
  if (!zona.width) return;
  const izquierda = Math.round(Math.min(zona.right, RAIZ.clientWidth - 208));
  if (yt.izquierda === izquierda && yt.borde === zona.right) return;
  Object.assign(yt, { izquierda, borde: zona.right });
  yt.caja.style.left = izquierda + "px";
  yt.barra.style.setProperty("--sl-hueco", Math.max(8, zona.right - izquierda + 8) + "px");
}

function dibujo(trazo, lado = 16) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const forma = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("viewBox", `0 0 ${lado} ${lado}`);
  forma.setAttribute("d", trazo);
  forma.setAttribute("fill", "currentColor");
  svg.append(forma);
  return svg;
}

// Pulsar y arrastrar sobre una barra o una onda: se ve al momento y al soltar salta ahí.
function arrastrable(el, { mueve, suelta, asoma }) {
  let tirando = false;
  const parte = (e) => {
    const r = el.getBoundingClientRect();
    return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
  };
  el.addEventListener("pointerdown", (e) => {
    if (e.button || (EN_MARCO && !el.hasAttribute("data-sl-onda"))) return;
    e.preventDefault();
    e.stopPropagation();
    tirando = true;
    el.setPointerCapture(e.pointerId);
    if (yt) yt.tirando = true;
    mueve(parte(e));
  });
  el.addEventListener("pointermove", (e) => { if (tirando) mueve(parte(e)); else asoma?.(parte(e)); });
  el.addEventListener("pointerup", (e) => {
    if (!tirando) return;
    tirando = false;
    if (yt) yt.tirando = false;
    suelta(parte(e));
  });
  const dejar = () => {
    if (yt) yt.tirando = false;
    tirando = false;
    asoma?.(null);
  };
  el.addEventListener("pointercancel", dejar);
  el.addEventListener("pointerleave", () => { if (!tirando) asoma?.(null); });
  el.addEventListener("click", (e) => { if (!EN_MARCO || el.hasAttribute("data-sl-onda")) e.stopPropagation(); });
}

function pintarLinea(linea, tiempo, duracion) {
  const parte = duracion ? Math.min(100, tiempo / duracion * 100) + "%" : "0%";
  escribir(uno(".playbackTimeline__timePassed", linea), enReloj(tiempo));
  uno(".playbackTimeline__progressBar", linea).style.width = parte;
  uno(".playbackTimeline__progressHandle", linea).style.left = parte;
}

function pintarBarra() {
  const { play, linea, duracion, tiempo } = yt, sonando = enMarcha();
  if (yt.sonandoPintado !== sonando) {
    yt.sonandoPintado = sonando;
    play.classList.toggle("playing", sonando);
    uno("path", play).setAttribute("d", sonando ? ICONO_PAUSA : ICONO_PLAY);
  }
  escribir(uno(".playbackTimeline__duration", linea), enReloj(duracion || 0));
  if (!yt.tirando) {
    pintarLinea(linea, tiempo, duracion);
    moverOndas();
  }
  contarAPagina();
}

/* ---------- Cabecera de la playlist ---------- */
// SoundCloud enseña arriba la portada y la onda de la que suena: aquí se hace lo mismo con las de YouTube.
const paginas = new Map(), ondas = new Map();
const recordar = (mapa, clave, pedir) => {
  if (!mapa.has(clave)) mapa.set(clave, pedir().catch(() => void mapa.delete(clave)));
  return mapa.get(clave);
};

// La duración exacta, la onda y la portada de una canción están en su propia página de SoundCloud.
const pedirDatos = (url) => recordar(paginas, url, async () => {
  const html = await (await fetch(url)).text();
  return JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((d) => d.hydratable === "sound").data;
});
const pedirOnda = (url) => recordar(ondas, url, async () =>
  (await (await fetch((await pedirDatos(url)).waveform_url, { credentials: "omit" })).json()).samples);
const ONDA_ALTO = 140; // altura máxima de las muestras de SoundCloud

// El fondo, como el de SoundCloud: un degradado de los colores claros de la portada a los oscuros.
async function pintarFondo(fondo, imagen) {
  const foto = new Image();
  foto.crossOrigin = "anonymous";
  foto.src = imagen.match(/"(.*)"/)?.[1] || "";
  try {
    await foto.decode();
    const lado = 40, lienzo = crear("canvas");
    lienzo.width = lienzo.height = lado;
    const ctx = lienzo.getContext("2d");
    ctx.drawImage(foto, 0, 0, lado, lado);
    const { data } = ctx.getImageData(0, 0, lado, lado), puntos = [];
    for (let i = 0; i < data.length; i += 4) puntos.push([data[i], data[i + 1], data[i + 2]]);
    const luz = ([r, g, b]) => r * .3 + g * .59 + b * .11;
    puntos.sort((a, b) => luz(b) - luz(a));
    const medio = (desde, hasta, fuerza) => {
      const trozo = puntos.slice(puntos.length * desde, puntos.length * hasta);
      return `rgb(${[0, 1, 2].map((k) => Math.round(trozo.reduce((s, p) => s + p[k], 0) / trozo.length * fuerza)).join()})`;
    };
    fondo.style.background = `linear-gradient(135deg, ${medio(.05, .5, .75)}, ${medio(.5, .95, .85)})`;
  } catch { /* sin permiso para leer la imagen: se queda el de SoundCloud */ }
}

// La portada en grande, como al pulsar las de SoundCloud. Se cierra pulsando en cualquier sitio.
function verPortada() {
  if (!yt) return;
  const foto = crear("dialog", "", yt.pista.titulo), imagen = crear("img");
  foto.id = "sl-foto";
  imagen.src = enGrande(yt.pista.portada).match(/"(.*)"/)?.[1] || "";
  foto.append(imagen);
  foto.addEventListener("click", () => foto.close());
  foto.addEventListener("close", () => foto.remove());
  document.body.append(foto);
  foto.showModal();
}

function pintarHero() {
  const hero = uno(".fullHero");
  const enPagina = () => (lista.ruta === location.pathname && lugarDe(yt.pista.url) >= 0) || !!uno(".trackList [data-sl-suena]");
  const toca = hero && yt && enPagina();
  if (!toca) {
    uno(".sl-hero")?.classList.remove("sl-hero");
    uno("#sl-hero-portada")?.remove();
    uno("#sl-hero-fondo")?.remove();
    uno(".fullHero .sl-onda")?.remove();
    return;
  }
  hero.classList.add("sl-hero");
  hero.dataset.slHero = enMarcha() ? "si" : "no";

  const sitioPortada = uno(".fullHero__artwork .image", hero), sitioOnda = uno(".waveformWrapper", hero);
  let portada = uno("#sl-hero-portada", hero);
  if (!portada && sitioPortada) {
    portada = crear("div");
    portada.id = "sl-hero-portada";
    alClic(portada, verPortada);
    sitioPortada.append(portada);
  }
  const imagen = enGrande(yt.pista.portada);
  const sitioFondo = uno(".backgroundGradient", hero);
  let fondo = uno("#sl-hero-fondo", hero);
  if (!fondo && sitioFondo) {
    fondo = crear("div");
    fondo.id = "sl-hero-fondo";
    sitioFondo.append(fondo);
  }
  if (fondo && fondo.dataset.imagen !== imagen) pintarFondo(fondo, fondo.dataset.imagen = imagen);
  if (portada && portada.dataset.imagen !== imagen) portada.style.backgroundImage = portada.dataset.imagen = imagen;

  if (sitioOnda) ponerOnda(sitioOnda);
}

// La que suena, en las tarjetas con onda (búsqueda, perfiles). En las de un álbum, la de su canción.
const SONANDO = ":is([data-sl-suena], :has([data-sl-suena]))";
function pintarOndas() {
  const url = yt?.pista.url;
  for (const vieja of todos(".sound .sl-onda")) {
    if (url && vieja.dataset.url === url && vieja.closest(".sound").matches(SONANDO)) continue;
    vieja.parentNode.classList.remove("sl-con-onda");
    vieja.remove();
  }
  if (!url) return;
  for (const caja of todos(".sound" + SONANDO)) {
    const sitio = uno(".sound__waveform .waveform", caja);
    if (sitio) ponerOnda(sitio);
  }
}

// Pone la onda de la que suena dentro de un sitio, si no estaba ya.
function ponerOnda(sitio) {
  const ancho = String(sitio.clientWidth), url = yt.pista.url;
  let onda = uno(":scope > .sl-onda", sitio);
  if (ancho === "0" || (onda?.dataset.url === url && onda.dataset.ancho === ancho)) return;
  onda?.remove();
  onda = crear("div", "sl-onda");
  Object.assign(onda.dataset, { url, ancho });
  onda.append(crear("canvas"), crear("span"), crear("span"));
  sitio.append(onda);
  const asomar = (parte) => {
    onda.previa = parte;
    moverOnda(onda);
  };
  arrastrable(onda, { mueve: asomar, asoma: asomar, suelta: (parte) => { onda.previa = null; saltarA(parte); } });
  moverOnda(onda);
  // La de SoundCloud se deja puesta hasta que esta está dibujada, para que no se quede vacío.
  pedirOnda(url).then((muestras) => {
    if (!onda.isConnected || !muestras?.length) return;
    prepararOnda(onda, muestras);
    if (sitio.matches(".waveform")) sitio.classList.add("sl-con-onda");
    moverOnda(onda);
  });
}

/* La onda se dibuja igual que la de SoundCloud: sus mismas alturas, sombras entre barras y colores. */
const PASO_ONDA = 3; // 2 de barra y 1 de hueco
const COLORES_ONDA = {
  oscuro: { barra: "255,255,255", reflejo: "229,229,229", hueco: [[0, 0], [.28, .3], [.7, .5], [.701, .125], [1, .125]], sonado: "255,191,153", asomo: "255,85,0" },
  claro: { barra: "102,102,102", reflejo: "102,102,102,.5", hueco: [[0, .5], [.7, .5], [.701, 0], [1, 0]], sonado: "255,85,0", asomo: "255,85,0" }
};

// Deja hechas las tres versiones de la onda: normal, por donde asoma el ratón y ya sonada.
function prepararOnda(onda, muestras) {
  const ancho = onda.clientWidth, alto = onda.clientHeight, escala = window.devicePixelRatio || 1;
  const arriba = alto * .7, abajo = alto * .3, raya = arriba | 0;
  // La cabecera de la playlist va siempre sobre fondo oscuro, aunque el tema sea claro.
  const blanco = onda.closest(".fullHero") || /^\s*255/.test(getComputedStyle(onda).getPropertyValue("--primary-rgb") || "255");
  const color = COLORES_ONDA[blanco ? "oscuro" : "claro"];
  const lienzo = () => {
    const nuevo = crear("canvas");
    Object.assign(nuevo, { width: ancho * escala, height: alto * escala });
    const ctx = nuevo.getContext("2d");
    ctx.scale(escala, escala);
    return ctx;
  };
  const degradado = (ctx, pasos) => {
    const tinta = ctx.createLinearGradient(0, 0, 0, alto);
    for (const [sitio, tono] of pasos) tinta.addColorStop(sitio, `rgba(${tono})`);
    return tinta;
  };
  const dosTonos = (de, a, reflejo) => [[0, de], [.7, a], [.701, reflejo], [1, reflejo]];

  const normal = lienzo(), barras = [], huecos = [];
  let antes = null;
  for (let x = 0; x < ancho; x += PASO_ONDA) {
    const muestra = muestras[x / ancho * muestras.length | 0];
    const vacio = Math.round((Math.max(0, ONDA_ALTO - muestra) / ONDA_ALTO) ** (1 / 1.5) * ONDA_ALTO) / ONDA_ALTO;
    const barra = { cima: vacio * arriba | 0, pie: (1 - vacio) * abajo + arriba | 0 };
    barras.push([x, barra.cima, 2, barra.pie - barra.cima]);
    if (antes) {
      const cima = Math.max(barra.cima, antes.cima);
      huecos.push([x - 1, cima, 1, Math.min(barra.pie, antes.pie) - cima]);
    }
    antes = barra;
  }
  normal.fillStyle = degradado(normal, color.hueco.map(([sitio, fuerza]) => [sitio, `${color.barra},${fuerza}`]));
  for (const hueco of huecos) normal.fillRect(...hueco);
  normal.fillStyle = degradado(normal, dosTonos(color.barra, color.barra, color.reflejo));
  for (const barra of barras) normal.fillRect(...barra);
  normal.clearRect(0, raya - 1, ancho, 1);

  // Las otras dos son la misma con el color cambiado.
  const tenir = (pasos) => {
    const ctx = lienzo();
    ctx.drawImage(normal.canvas, 0, 0, ancho, alto);
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = degradado(ctx, pasos);
    ctx.fillRect(0, 0, ancho, alto);
    return ctx.canvas;
  };
  const lienzoVisto = onda.firstChild;
  Object.assign(lienzoVisto, { width: ancho * escala, height: alto * escala });
  Object.assign(lienzoVisto.style, { width: ancho + "px", height: alto + "px" });
  onda.dibujo = {
    ancho, alto, escala, normal: normal.canvas,
    asomo: tenir(dosTonos(color.asomo + ",.5", color.asomo + ",.5", color.asomo + ",0")),
    sonado: tenir(dosTonos("255,119,0", "255,51,0", color.sonado))
  };
}

// Suben la fuerza de la onda apagada: de 20 % a 75 %, y a 100 % con el ratón encima.
function ponerFiltros() {
  if (document.getElementById("sl-filtros") || !document.body) return;
  const SVG = "http://www.w3.org/2000/svg", svg = document.createElementNS(SVG, "svg");
  svg.id = "sl-filtros";
  svg.setAttribute("aria-hidden", "true");
  for (const [fuerza, veces] of [[75, 3.75], [100, 5]]) {
    const filtro = document.createElementNS(SVG, "filter"), cambio = document.createElementNS(SVG, "feComponentTransfer"), alfa = document.createElementNS(SVG, "feFuncA");
    filtro.id = "sl-onda-" + fuerza;
    filtro.setAttribute("color-interpolation-filters", "sRGB");
    alfa.setAttribute("type", "linear");
    alfa.setAttribute("slope", veces);
    cambio.append(alfa);
    filtro.append(cambio);
    svg.append(filtro);
  }
  document.body.append(svg);
}

const moverOndas = () => { for (const onda of document.getElementsByClassName("sl-onda")) moverOnda(onda); };

function moverOnda(onda) {
  if (!yt) return;
  const real = yt.duracion ? yt.tiempo / yt.duracion : 0, previa = onda.previa ?? real;
  escribir(onda.children[1], enReloj(previa * (yt.duracion || 0)));
  escribir(onda.children[2], enReloj(yt.duracion || 0));
  if (!onda.dibujo) return;

  // El trozo sonado avanza barra a barra, y la que toca se va encendiendo poco a poco.
  const { ancho, alto, escala, normal, asomo, sonado } = onda.dibujo;
  const barraDe = (parte) => Math.floor(parte * ancho / PASO_ONDA) * PASO_ONDA;
  const sitio = Math.ceil(real * ancho * 10) / 10, hasta = barraDe(sitio / ancho), raton = barraDe(previa);
  const pintado = [sitio, onda.previa == null ? "" : raton].join();
  if (onda.pintado === pintado) return;
  onda.pintado = pintado;
  const ctx = onda.firstChild.getContext("2d");
  const trozo = (imagen, desde, fin, fuerza = 1) => {
    const x = Math.round(desde * escala), w = Math.min(imagen.width, Math.round(fin * escala)) - x;
    if (w <= 0) return;
    ctx.globalAlpha = fuerza;
    ctx.drawImage(imagen, x, 0, w, imagen.height, x, 0, w, imagen.height);
  };
  ctx.clearRect(0, 0, ancho * escala, alto * escala);
  trozo(sonado, 0, hasta);
  trozo(normal, hasta, ancho);
  if (sitio > hasta) trozo(sonado, hasta, hasta + PASO_ONDA, (sitio - hasta) / PASO_ONDA);
  if (onda.previa != null) {
    const [desde, fin] = [Math.min(hasta, raton), Math.max(hasta, raton)];
    ctx.clearRect(desde * escala, 0, (fin - desde) * escala, alto * escala);
    trozo(asomo, desde, fin);
  }
}

/* ---------- Hablar con el reproductor de YouTube ---------- */
const decir = (mensaje) => yt?.marco?.contentWindow?.postMessage(JSON.stringify({ id: "sl", channel: "widget", ...mensaje }), YOUTUBE);
const mandar = (func, ...args) => decir({ event: "command", func, args });

// Al seguir o saltar, YouTube vuelve a enseñar su título un momento: se tapa con la portada.
function tapar() {
  yt.tapadaHasta = Date.now() + TAPADO;
  yt.caja.classList.add("sl-tapada");
}

function alternarYoutube() {
  if (!yt.empezado && !yt.fallo && !yt.sonando) {
    // Aún está cargando: se apunta si la quieres en pausa y se le dice al arrancar.
    yt.pausada = enMarcha();
    if (!yt.pausada) mandar("playVideo");
    pintarBarra();
    return avisarCambio();
  }
  if (!yt.sonando) tapar();
  yt.avance = Date.now();
  mandar(yt.sonando ? "pauseVideo" : "playVideo");
}

function saltarA(parte) {
  if (!yt?.duracion || !yt.marco) return;
  irA(Math.max(0, Math.min(.999, parte)) * yt.duracion);
}

function irA(segundo) {
  tapar();
  // Se enseña ya el sitio nuevo y no se hace caso a lo que diga YouTube hasta que llegue a él.
  Object.assign(yt, { avance: Date.now(), tiempo: segundo, salto: { a: segundo, hasta: Date.now() + 3000 } });
  mandar("seekTo", segundo, true);
  pintarBarra();
}

function alHablarYoutube({ origin, data }) {
  if (!yt?.marco || origin !== YOUTUBE || typeof data !== "string") return;
  let m;
  try { m = JSON.parse(data); } catch { return; }
  if (m.id !== "sl") return;
  if (!yt.oido) {
    yt.oido = true;
    mandar("addEventListener", "onError");
    yt.volumen = null; // se vuelve a enviar
    if (yt.porCargar) {
      mandar("loadVideoById", ...yt.porCargar);
      yt.pedido = yt.avance = Date.now();
      yt.porCargar = null;
    }
  }
  if (m.event === "onError") {
    // Este vídeo no se deja poner: se olvida, para no volver a probarlo. Si no queda ninguno, otro día se busca de nuevo.
    const clave = claveBusqueda(yt.pista), guardados = encontrados.get(clave);
    if (guardados?.includes(yt.id)) guardados.splice(guardados.indexOf(yt.id), 1);
    if (guardados && !guardados.length) encontrados.delete(clave);
    guardarBusquedas();
    return siguienteVideo();
  }
  const { currentTime, duration, playerState, videoData } = m.info || {};
  if (videoData?.video_id === yt.id || Date.now() - yt.pedido > 3000) yt.cargado = true;
  if (!yt.cargado) return;
  if (duration) yt.duracion = duration;
  if (currentTime >= 0) {
    if (currentTime !== yt.oidoTiempo) yt.avance = Date.now();
    yt.oidoTiempo = currentTime;
    if (currentTime > 0 && !yt.empezado) {
      yt.empezado = true;
      if (yt.pausada) mandar("pauseVideo");
      tapar();
      adelantarBusqueda();
      if (yt.parte && yt.duracion) return saltarA(yt.parte);
    }
    const saltando = yt.salto && Date.now() < yt.salto.hasta && Math.abs(currentTime - yt.salto.a) > 2;
    if (!saltando && yt.empezado) {
      yt.salto = null;
      yt.tiempo = currentTime;
    }
  }
  if (typeof playerState === "number") {
    if (playerState === 0) return yt.empezado && alTerminarYoutube();
    const sonando = playerState === 1 || playerState === 3;
    if (sonando !== yt.sonando) {
      yt.sonando = sonando;
      avisarCambio();
    }
  }
  pintarBarra();
}

function alTerminarYoutube() {
  if (!uno(".repeatControl.m-one")) {
    apuntarFinal(yt.pista.url);
    return pasarCancion(1);
  }
  irA(yt.inicio);
  mandar("playVideo");
}

function cuidarYoutube() {
  if (!activa("youtube")) return cerrarYoutube();
  // Si pones tú otra canción de SoundCloud, YouTube se quita. Si arranca ella sola, se pausa.
  if (suenaSoundCloud()) {
    if (!ultimoClic.sentido && ultimoClic.cuando > yt.desde) return cerrarYoutube();
    // En silencio se le deja hasta que haya cargado y empezado, con su permiso si es protegida: cortarla a medias
    // la hace fallar luego. Si no se ha podido callar, se para ya.
    yt.otraSuena ||= Date.now();
    const lleva = Date.now() - yt.otraSuena;
    const cargada = audio && !audio.paused && audio.readyState >= 3 && audio.currentTime > 0;
    if (!audio || lleva > 4000 || (lleva > 700 && (cargada || tiempoDeSoundCloud()[0] >= 1))) pausarSoundCloud();
  } else yt.otraSuena = 0;
  if (yt.sonandoPintado !== enMarcha()) {
    pintarBarra();
    avisarCambio();
  }
  if (!yt.marco) return;
  // Si la canción no avanza (un anuncio o un aviso de YouTube), se destapa y se puede pulsar para saltarlo.
  const parado = (yt.sonando || !yt.empezado) && Date.now() - yt.avance > 4000;
  yt.caja.classList.toggle("sl-limpio", !parado);
  yt.caja.classList.toggle("sl-tapada", !parado && (!yt.empezado || Date.now() < yt.tapadaHasta));
  if (!yt.oido) {
    // Cinco segundos sin contestar: se abre de la otra manera.
    if (yt.porCargar && !yt.sinReserva && Date.now() - yt.pedido > 5000) {
      Object.assign(yt, { sinReserva: true, porCargar: null, ids: [yt.id, ...yt.ids] });
      return siguienteVideo();
    }
    return decir({ event: "listening" });
  }
  // A veces el navegador no lo arranca solo: se le insiste un poco al principio.
  if (!yt.empezado && !yt.sonando && !yt.pausada && yt.pedido && Date.now() - yt.pedido > 1500 && (yt.insistido ||= 0) < 3) {
    yt.insistido++;
    yt.pedido = Date.now();
    mandar("playVideo");
  }
  const volumen = Math.round((parseFloat(uno(".playControls .volume__sliderWrapper")?.getAttribute("aria-valuenow")) || 0) * 100);
  if (volumen !== yt.volumen) mandar("setVolume", yt.volumen = volumen);
}

/* ---------- Clics y teclas ---------- */
// Siguiente, anterior y espacio manejan YouTube mientras suena.
function clicConYoutube(e) {
  if (!activa("youtube") || cebando) return false;
  const { target } = e;
  const deBarra = [".playControls__next", ".playControls__prev"].find((selector) => target.closest(selector));
  if (deBarra && esperarTurno(deBarra)) {
    e.preventDefault();
    e.stopImmediatePropagation();
    return true;
  }
  const ondaPulsada = !target.closest(".sl-onda") && target.closest(".waveform");
  const parteDe = (el) => {
    const { left, width } = el.getBoundingClientRect();
    return Math.max(.001, (e.clientX - left) / width);
  };
  const album = target.closest("[data-sl-go-lista]") || (ondaPulsada && ondaPulsada.closest(".sound:has([data-sl-go-lista])") && ondaPulsada);
  if (album) {
    e.preventDefault();
    e.stopImmediatePropagation();
    pulsarAlbum(album, ondaPulsada ? parteDe(ondaPulsada) : 0);
    return true;
  }
  apuntarClic(target);
  const caja = target.closest(PISTA);
  // Pulsar en la onda de una tarjeta la pone por ese punto.
  if (ondaPulsada && caja?.matches(".sound:not(.playlist)") && bloqueadaGo(caja)) {
    e.preventDefault();
    e.stopImmediatePropagation();
    ponerGo(caja, parteDe(ondaPulsada));
    return true;
  }
  // En las filas vale pulsar en cualquier parte, como en las demás canciones.
  const enFila = target.closest(".trackItem") && !target.closest("a, button") && bloqueadaGo(caja);
  const boton = target.closest(BOTON_GO) || enFila;
  if (!yt && deBarra) {
    if (deBarra === ".playControls__prev" && retroceder()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return true;
    }
    cambiaSoundCloud(); // el clic le llega también a SoundCloud
    if (deBarra === ".playControls__next") adelantar();
    return false;
  }
  if (yt && target.closest(".sl-hero .soundTitle__playButton")) {
    e.preventDefault();
    e.stopImmediatePropagation();
    ultimoClic = { sentido: 1, cuando: 0 };
    alternarYoutube();
    return true;
  }
  const paso = yt && target.closest(".playControls__next, .playControls__prev");
  if (!boton && !paso) {
    if (caja && (target.closest(".sc-button-play") || (target.closest(".trackItem") && !target.closest("a, button")))) guardarLista(sitioDe(caja));
    return false;
  }
  e.preventDefault();
  e.stopImmediatePropagation();
  if (boton) {
    if (yt?.pista.url === rutaDe(caja)) {
      ultimoClic = { sentido: 1, cuando: 0 }; // solo es pausar o seguir: no has elegido otra
      alternarYoutube();
    } else ponerGo(caja);
  } else if (paso.matches(".playControls__next")) pasarCancion(1);
  else pasarCancion(-1); // a la anterior directamente, sin empezar antes esta de nuevo
  return true;
}

function teclaConYoutube(e) {
  if (e.target.closest?.("input, textarea, [contenteditable], dialog")) return;
  const sentido = e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && { ArrowRight: 1, ArrowLeft: -1 }[e.code];
  if (sentido && activa("youtube")) {
    // Con la tecla mantenida solo cuenta la primera vez.
    if (EN_MARCO && !e.repeat) avisarArriba("paso", { sentido });
    else if (!e.repeat && !pulsarPaso(sentido)) return;
    e.preventDefault();
    return e.stopImmediatePropagation();
  }
  const suena = EN_MARCO ? pagina.estado.url : yt;
  if (!suena || e.code !== "Space") return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (e.repeat) return;
  if (EN_MARCO) avisarArriba("alternar");
  else alternarYoutube();
}

/* ---------- La página de la canción ---------- */
// Va en un marco. Desde ahí se avisa a la ventana principal de lo que pulsas, y ella
// responde con lo que suena, para mover la onda, el tiempo y el botón grande.
const pagina = { estado: {}, previa: null, repasos: 0, plays: [], ondas: new WeakSet(), textosGo: new Set(), aviso: null };
const PLAY_GRANDE = /^m19\.653 11\.367/i;

const avisarArriba = (orden, datos) => window.parent.postMessage(JSON.stringify({ sl: orden, ...datos }), location.origin);

function contarAPagina() {
  const mensaje = JSON.stringify({ sl: "estado", ...(yt && { url: yt.pista.url, tiempo: yt.tiempo, duracion: yt.duracion, sonando: enMarcha() }) });
  for (const marco of todos("iframe.webiIframe:not(.sc-hidden)")) marco.contentWindow?.postMessage(mensaje, location.origin);
}

function alHablarPagina({ origin, data }) {
  if (origin !== location.origin || typeof data !== "string" || !data.startsWith('{"sl":')) return;
  const { sl: orden, ...datos } = JSON.parse(data);
  if (EN_MARCO) {
    if (orden !== "estado") return;
    pagina.estado = datos;
    return pagina.hero?.isConnected ? pintarPagina() : prepararPagina();
  }
  const { pista, parte } = datos;
  if (orden === "hola") contarAPagina();
  else if (orden === "elegida") ultimoClic = { sentido: 0, cuando: Date.now() };
  else if (orden === "alternar") { if (yt) alternarYoutube(); }
  else if (orden === "paso") pulsarPaso(datos.sentido);
  else if (!activa("youtube") || !pista) return;
  else if (orden === "preparar") { prepararReserva(); prepararPista(pista); }
  else if (yt?.pista.url !== pista.url) ponerYoutube(pista, lugarDe(pista.url), "", { parte: orden === "saltar" ? parte : 0 });
  else if (orden === "saltar") saltarA(parte);
  else if (orden === "play") alternarYoutube();
}

// Pone una marca solo en los elementos indicados y la quita de los demás: la página los reutiliza.
function marcar(marca, elementos) {
  for (const el of todos(`[${marca}]`)) if (!elementos.includes(el)) el.removeAttribute(marca);
  for (const el of elementos) if (!el.hasAttribute(marca)) el.setAttribute(marca, "");
}

// SoundCloud deja escondidas en el marco las canciones que ya has abierto: solo cuenta la que se ve.
const aLaVista = (el) => el.offsetWidth > 0;

// Los anuncios de Go+ se quitan nada más aparecer, sin esperar a que la página termine de cargar.
// También en las canciones que SoundCloud guarda escondidas: así al volver a ellas ya no están.
const pideGo = (el) => /\bGo\+/i.test(el.textContent);
const esBanner = (caja) => getComputedStyle(caja).backgroundImage !== "none";

function quitarAnuncios() {
  const principal = activa("youtube") && uno("main");
  if (!principal) return;
  const fichas = todos(".MuiChip-root", principal).filter(pideGo), soloGo = (el) => /^go\+$/i.test(el.textContent.trim());
  const botones = todos("button, a", principal).filter((el) => pideGo(el) && !el.closest(".MuiChip-root") && esBanner(el.parentElement));
  marcar("data-sl-anuncio", [...fichas.filter((el) => !soloGo(el)), ...botones.map((el) => el.parentElement)]);
  for (const ficha of fichas.filter(soloGo)) ficha.setAttribute("data-sl-insignia", "");
}

// Al pasar por el play grande, SoundCloud enseña «Listen with Go+»: se cambia el texto antes de que se vea.
// Si quitas el ratón y vuelves enseguida, no crea otro aviso: reescribe el que había. También se vigila eso.
function textoDelPlay() {
  const { url, sonando } = pagina.estado;
  if (sonando && url === rutaDeLaPagina()) return enEspanol() ? "Pausar" : "Pause";
  return enEspanol() ? "Escuchar con YouTube" : "Listen with YouTube";
}
function cambiarAviso(nuevo) {
  const el = nuevo.nodeType === 1 ? nuevo : nuevo.parentElement;
  const aviso = el && (el.closest('[role="tooltip"]') || uno('[role="tooltip"]', el));
  if (!aviso || !pideGo(aviso)) return;
  // Es el del play si dice lo mismo que decía su botón, o si tienes el ratón encima.
  if (!pagina.textosGo.has(aviso.textContent.trim()) && !uno("[data-sl-play]:is(:hover, :focus-visible)")) return;
  const letras = document.createTreeWalker(aviso, NodeFilter.SHOW_TEXT);
  while (letras.nextNode()) if (/\bGo\+/i.test(letras.currentNode.data)) pagina.aviso = letras.currentNode;
  ponerAlDiaAviso();
}
function ponerAlDiaAviso() {
  const { aviso } = pagina;
  if (aviso?.isConnected && aviso.data !== textoDelPlay()) aviso.data = textoDelPlay();
}

// Al volver a una canción ya abierta cambia el tamaño de la página: se arregla antes de que se pinte.
const alCambiarTamano = EN_MARCO ? new ResizeObserver(() => prepararPagina()) : null;

function prepararPagina() {
  const principal = uno("main");
  if (!principal) return;
  for (const caja of [principal, ...principal.children]) alCambiarTamano.observe(caja);
  if (!principal.offsetWidth) return; // aún no se ve
  const { hero, plays, ruta } = pagina;
  const onda = todos('[role="slider"]:has(clipPath)', principal).find(aLaVista);
  // La onda viene apagada en las que no te deja oír: las normales no se tocan nunca.
  if (!activa("youtube") || !onda || onda.getAttribute("aria-disabled") !== "true") return void (hero && soltarPagina());
  // Con la página ya preparada no se vuelve a mirar entera: solo que siga todo en su sitio.
  if (hero?.contains(onda) && aLaVista(hero) && plays[0]?.isConnected && ruta === location.pathname && pagina.repasos > 8) return encenderPagina();

  // El bloque de arriba: el que lleva dentro el título, la onda y la portada de la canción que se ve.
  const conOnda = [...recorrerArriba(onda, principal)].filter((el) => el !== principal && todos("h1", el).some(aLaVista));
  const nuevo = conOnda.find((el) => todos("img", el).some((i) => i.offsetWidth >= 150)) || conOnda[0];
  const conGo = (el) => /\bGo\+/i.test(el.textContent);
  const fichas = nuevo ? todos(".MuiChip-root", nuevo).filter(conGo) : [];
  const avisos = fichas.filter((el) => !/^go\+$/i.test(el.textContent.trim()));
  const enlacePago = nuevo && todos("a[aria-label], [data-sl-texto]", nuevo).some((el) => /\bGo\+/i.test(el.dataset.slTexto || el.ariaLabel));
  // Tiene que ser esta misma canción la que pida la suscripción, no otra cosa de la página.
  if (!avisos.length && !enlacePago) return void (hero && soltarPagina());
  const banners = todos("button, a", principal).filter((el) => aLaVista(el) && conGo(el) && !el.closest(".MuiChip-root") && esBanner(el.parentElement)).map((el) => el.parentElement);
  banners.push(...todos("[data-sl-banner]", principal));
  if (hero !== nuevo || ruta !== location.pathname) {
    soltarPagina();
    pagina.repasos = 0;
    avisarArriba("hola");
  }
  // En las Go+ el play no es un botón, sino un enlace a la página de pago con el texto «Listen with Go+».
  const botones = todos("a, button", nuevo).filter((el) => el.hasAttribute("data-sl-play") || (uno("svg", el) && (/\bGo\+/i.test(el.getAttribute("aria-label")) || (el.disabled && PLAY_GRANDE.test(uno("path", el)?.getAttribute("d") || "")))));
  Object.assign(pagina, { hero: nuevo, plays: botones, ruta: location.pathname, repasos: pagina.repasos + 1 });
  marcar("data-sl-banner", banners);
  marcar("data-sl-aviso", avisos);
  marcar("data-sl-insignia", [...fichas.filter((el) => !avisos.includes(el)), ...insigniaPortada(nuevo)]);
  marcar("data-sl-play", botones);
  marcar("data-sl-onda", todos('[role="slider"]:has(clipPath)', nuevo));
  for (const onda of todos("[data-sl-onda]", nuevo)) {
    if (pagina.ondas.has(onda)) continue;
    pagina.ondas.add(onda);
    arrastrable(onda, { mueve: asomar, asoma: asomar, suelta: soltarEn });
  }
  encenderPagina();
}

// El play grande viene apagado y los comentarios no: al revés de lo que hace falta sin la suscripción.
function encenderPagina() {
  const { hero, plays } = pagina;
  for (const play of plays) {
    if (play.disabled) {
      play.disabled = false;
      play.classList.remove("Mui-disabled");
      play.removeAttribute("tabindex");
    }
    if (/\bGo\+/i.test(play.ariaLabel)) {
      play.dataset.slTexto = play.ariaLabel;
      pagina.textosGo.add(play.ariaLabel.trim());
    }
    if (play.dataset.slTexto && play.ariaLabel !== textoDelPlay()) play.ariaLabel = textoDelPlay();
  }
  const campos = todos(".MuiTextField-root", hero);
  for (const input of campos.map((el) => uno("input, textarea", el))) {
    const texto = enEspanol() ? "Comentarios desactivados" : "Comments disabled";
    if (!input || input.placeholder === texto) continue;
    input.dataset.slTexto = input.placeholder;
    input.placeholder = texto;
  }
  marcar("data-sl-apagado", campos);
  marcar("data-sl-sin-comentar", todos(".MuiSlider-root", hero).map((el) => el.parentElement));
  // «Sé el primero en comentar»: SoundCloud no lo enseña donde no se puede comentar.
  const botones = todos("main button").filter(aLaVista);
  const invitar = botones.find((b) => /^(comment|comentar)$/i.test(b.textContent.trim()));
  if (invitar) marcar("data-sl-invitacion", [...recorrerArriba(invitar, uno("main"))].slice(1, 6).filter((el) => getComputedStyle(el).borderTopStyle === "dashed"));
  marcar("inert", [...campos, ...botones.filter((b) => /^(reply|responder)$/i.test(b.textContent.trim()))]);
  ponerAlDiaAviso();
  pintarPagina();
}

// La página pasa a otra canción: se deja como estaba, porque reutiliza los mismos botones.
function soltarPagina() {
  pagina.estado = { ...pagina.estado, url: null };
  pagina.previa = pagina.aviso = null;
  pintarPagina();
  for (const play of pagina.plays) ponerIcono(play, false);
  for (const el of todos("[data-sl-texto]")) {
    el[el.matches("input, textarea") ? "placeholder" : "ariaLabel"] = el.dataset.slTexto;
    delete el.dataset.slTexto;
  }
  for (const marca of ["data-sl-banner", "data-sl-aviso", "data-sl-insignia", "data-sl-play", "data-sl-onda", "data-sl-sin-comentar", "data-sl-apagado", "data-sl-invitacion", "inert"]) marcar(marca, []);
  Object.assign(pagina, { hero: null, plays: [], ruta: "", repasos: 0 });
}

// Al pasar o arrastrar por la onda se ve hasta dónde llegarías; al soltar, salta ahí.
function asomar(parte) {
  pagina.previa = parte;
  pintarPagina();
}

function soltarEn(parte) {
  const pista = pistaDeLaPagina();
  pagina.previa = null;
  if (pagina.estado.url === pista.url) pagina.estado.tiempo = parte * pagina.estado.duracion;
  pintarPagina();
  avisarArriba("saltar", { pista, parte });
}

function* recorrerArriba(el, tope) {
  while (el && el !== tope.parentElement) { yield el; el = el.parentElement; }
}

// La etiqueta GO+ de la portada grande: lo pequeño que haya en su esquina de arriba a la derecha.
function insigniaPortada(hero) {
  const portada = todos("img", hero).sort((a, b) => b.offsetWidth - a.offsetWidth)[0];
  if (!portada || portada.offsetWidth < 150) return [];
  const p = portada.getBoundingClientRect();
  const enEsquina = todos("svg, span, div, p", hero).filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 12 && r.width < 70 && r.height > 8 && r.height < 32 && r.top >= p.top - 12 && r.bottom < p.top + 50 && r.right > p.right - 60 && r.left > p.left + p.width / 2 && r.right < p.right + 12;
  });
  return enEsquina.slice(0, 1); // el de fuera
}

const rutaDeLaPagina = () => soloRuta(location.href).replace(/^\/n(?=\/)/, "");

function pistaDeLaPagina() {
  const { hero } = pagina, ruta = rutaDeLaPagina();
  const usuario = ruta.split("/")[1];
  const autor = todos("a", hero).find((a) => soloRuta(a.getAttribute("href")) === "/" + usuario && a.textContent.trim());
  const portada = todos("img", hero).sort((a, b) => b.offsetWidth - a.offsetWidth)[0];
  return {
    titulo: todos("h1", hero).find(aLaVista).textContent.trim(), artista: autor?.textContent.trim() || usuario, url: ruta, urlArtista: "/" + usuario,
    portada: portada ? `url("${portada.currentSrc || portada.src}")` : "", go: true, apagada: true,
    duracion: Math.round((+uno("[data-sl-onda]", hero)?.getAttribute("aria-valuemax") || 0) / 1000)
  };
}

function clicEnPagina(e) {
  if (e.target.closest("button")) avisarArriba("elegida");
  if (!pagina.hero || !e.target.closest("[data-sl-play]")) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  avisarArriba("play", { pista: pistaDeLaPagina() });
}

function ponerIcono(boton, sonando) {
  const trazo = uno("path", boton);
  if (!trazo) return;
  if (sonando) {
    trazo.dataset.slAntes ||= trazo.getAttribute("d");
    trazo.setAttribute("d", ICONO_PAUSA_PAGINA);
  } else if (trazo.dataset.slAntes) {
    trazo.setAttribute("d", trazo.dataset.slAntes);
    delete trazo.dataset.slAntes;
  }
}

// El trozo entre lo que ha sonado y el ratón: una copia de las rayitas claras, a medio tono.
function pintarAsomo(onda, desde, largo) {
  const svg = uno("svg", onda);
  let trozo = uno("[data-sl-asomo]", svg);
  if (largo <= 0) return trozo?.remove();
  if (!trozo) {
    const sonadas = todos('g[clip-path*="-played"]', svg).find((g) => !g.getAttribute("clip-path").includes("-unplayed"));
    if (!sonadas) return;
    const nuevo = (nombre) => document.createElementNS(svg.namespaceURI, nombre);
    const recorte = nuevo("clipPath"), copia = sonadas.cloneNode(true);
    trozo = nuevo("g");
    trozo.setAttribute("data-sl-asomo", "");
    recorte.id = "sl-asomo";
    recorte.append(nuevo("rect"));
    copia.setAttribute("clip-path", "url(#sl-asomo)");
    copia.setAttribute("opacity", ".5");
    trozo.append(recorte, copia);
    svg.append(trozo);
  }
  const caja = uno("rect", trozo);
  for (const [k, v] of Object.entries({ x: desde, y: 0, width: largo, height: svg.viewBox.baseVal.height })) caja.setAttribute(k, v);
}

function pintarPagina() {
  const { hero, plays, estado, previa } = pagina;
  if (!hero?.isConnected) return;
  const esta = estado.url === rutaDeLaPagina();
  for (const play of plays) ponerIcono(play, esta && estado.sonando);
  ponerAlDiaAviso();
  const real = esta && estado.duracion ? Math.min(1, estado.tiempo / estado.duracion) : 0;
  const parte = previa ?? real;
  // Solo se vuelve a dibujar cuando avanza una rayita de la onda, cambia el segundo o hay algo que enseñar.
  const firma = [Math.round(parte * 300), Math.floor(parte * (estado.duracion || 0)), previa, esta && estado.sonando, estado.duracion].join();
  if (hero.dataset.slFirma === firma && pagina.pintado === hero) return;
  hero.dataset.slFirma = firma;
  pagina.pintado = hero;
  for (const onda of todos("[data-sl-onda]", hero)) {
    if (!parte && !real && !onda.dataset.slPintada) continue;
    onda.dataset.slPintada = parte || real ? "1" : "";
    // Lo sonado, y más claro lo que hay hasta el ratón.
    const ancho = uno("svg", onda).viewBox.baseVal.width, hasta = ancho * Math.min(real, parte);
    pintarAsomo(onda, hasta, ancho * Math.max(real, parte) - hasta);
    const sonado = uno('clipPath[id$="-played"] rect', onda), resto = uno('clipPath[id$="-unplayed"] rect', onda);
    sonado?.setAttribute("width", hasta);
    resto?.setAttribute("x", hasta);
    resto?.setAttribute("width", ancho - hasta);
    const cursor = todos('[role="presentation"]', onda).find((el) => el.style.left.endsWith("%"));
    if (cursor) cursor.style.left = real * 100 + "%";
    // El tiempo se cambia dentro de su propio texto, sin tocar lo que ha creado la página.
    const reloj = uno("p", onda.parentElement.nextElementSibling || crear("i"));
    const texto = reloj && document.createTreeWalker(reloj, NodeFilter.SHOW_TEXT).nextNode();
    const duracion = (esta && estado.duracion) || (+onda.getAttribute("aria-valuemax") || 0) / 1000;
    if (texto) texto.data = enReloj(parte * duracion);
  }
}

/* ========== Rueda sobre el volumen ========== */
let volumenVigilado = null;

function vigilarVolumen() {
  const volumen = uno(".playControls__volume");
  if (!volumen || volumen === volumenVigilado) return;
  volumenVigilado = volumen;
  volumen.addEventListener("wheel", ruedaVolumen, { passive: false });
}

// Mueve la propia barra de SoundCloud, de 5 en 5, así que el volumen se guarda como siempre.
function ruedaVolumen(e) {
  if (!activa("rueda-volumen") || !e.deltaY) return;
  const barra = uno(".volume__sliderWrapper", e.currentTarget);
  const fondo = barra && uno(".volume__sliderBackground", barra);
  if (!fondo) return;
  e.preventDefault();
  const actual = Math.round((parseFloat(barra.getAttribute("aria-valuenow")) || 0) * 20);
  const nuevo = Math.max(0, Math.min(20, actual + (e.deltaY < 0 ? 1 : -1))) / 20;
  const { top, height } = fondo.getBoundingClientRect();
  const punto = { bubbles: true, cancelable: true, clientY: Math.round(top + 4 + (1 - nuevo) * height) };
  // Según el navegador, la posición cuenta o no lo que hayas bajado por la página: se mide y se corrige.
  let medida = null;
  barra.addEventListener("sl-medir", (m) => { medida = m.pageY; }, { once: true });
  barra.dispatchEvent(new MouseEvent("sl-medir", punto));
  if (medida === null) return;
  punto.clientY += Math.round(punto.clientY + window.scrollY - medida);
  barra.dispatchEvent(new MouseEvent("mousedown", punto));
  document.dispatchEvent(new MouseEvent("mouseup", punto));
}

/* ========== Clics ========== */
// Cambia el destino de un enlace mientras su opción esté activa.
function desviar(enlace, destino, activo) {
  if (!enlace) return;
  if (activo) {
    enlace.dataset.slAntes ||= enlace.getAttribute("href");
    enlace.setAttribute("href", destino);
  } else if (enlace.dataset.slAntes) {
    enlace.setAttribute("href", enlace.dataset.slAntes);
    delete enlace.dataset.slAntes;
  }
}

function alPulsar(e) {
  const { target } = e;
  if (!target.closest) return;
  const boton = activa("compartir") && target.closest(".MuiStack-root > button");
  if (boton) alAbrirMas(boton);
  if (EN_MARCO) return void clicEnPagina(e);
  const nextUp = target.closest(".sl-next-up"), puntos = target.closest(".sc-button-more");
  // «Clear» vacía también las de YouTube.
  if (target.closest(".queue__clear")) {
    cola.length = 0;
    resueltas.add(ancla);
    // Las filas de SoundCloud tardan un momento en irse: se mira dos veces.
    for (const ms of [50, 700]) setTimeout(() => { vistas.clear(); pintarCola(); }, ms);
  }
  if (nextUp) {
    e.preventDefault();
    e.stopImmediatePropagation();
    return pulsarNextUp(nextUp);
  }
  if (puntos?.closest(PISTA)) setTimeout(prepararMenu, 0, puntos.closest(PISTA));
  // Las flechas de la barra, si las pulsas tú y no el script.
  if (!cebando && target.closest(".playControls__next, .playControls__prev")) dejarAtras(laQueSuena());
  if (clicConYoutube(e)) return;
  setTimeout(mantener, 0); // al ir a Inicio, la copia sale sin esperar
  if (target.closest(".header__userNavUsernameButton")) setTimeout(esperar, 0, completarPerfil);
  desviar(target.closest("a.header__logoLink"), "/discover", activa("logo"));
  desviar(target.closest('a[href="/you/library"], .header__navMenu a[data-menu-name="library"]'), RUTA_LIKES, activa("biblioteca"));
}

/* ========== Panel de opciones ========== */
function abrirPanel() {
  if (uno("#sl-panel")) return;
  const panel = crear("dialog");
  panel.id = "sl-panel";
  const lista = crear("div", "sl-lista");
  const casillas = {};

  const pintar = () => {
    for (const id in casillas) casillas[id].checked = ajustes[id];
    lista.classList.toggle("sl-apagada", !ajustes.encendida);
  };
  const cambiar = (cambios) => { guardar(cambios); pintar(); };

  const fila = (id, texto, clase) => {
    const etiqueta = crear("label", clase, texto);
    const casilla = casillas[id] = crear("input");
    casilla.type = "checkbox";
    casilla.addEventListener("change", () => cambiar({ [id]: casilla.checked }));
    etiqueta.append(casilla);
    return etiqueta;
  };
  const boton = (texto, accion) => {
    const el = crear("button", "", texto);
    el.addEventListener("click", accion);
    return el;
  };

  for (const [grupo, opciones] of Object.entries(GRUPOS)) {
    lista.append(crear("h2", "", grupo), ...opciones.map(([id, texto]) => fila(id, texto)));
  }
  const pie = crear("footer");
  pie.append(
    boton("Restaurar valores iniciales", () => cambiar(VALORES_INICIALES)),
    boton("Cerrar", () => panel.close())
  );
  panel.append(fila("encendida", "SoundCloud Debloated", "sl-principal"), lista, pie);

  // Evita que las teclas pulsadas en el panel controlen la música.
  panel.addEventListener("keydown", (e) => e.stopPropagation());
  panel.addEventListener("click", (e) => { if (e.target === panel) panel.close(); });
  panel.addEventListener("close", () => panel.remove());
  document.body.append(panel);
  pintar();
  panel.showModal();
}

/* ========== Arranque ========== */
let estilo = null;

// SoundCloud rehace la página al navegar: se comprueba que todo siga en su sitio.
function mantener() {
  if (estilo && !estilo.isConnected) (document.head || RAIZ).append(estilo);
  if (!RAIZ.hasAttribute("data-sl")) marcarOpciones();
  ocultarCompartir();
  if (EN_MARCO) return prepararPagina();
  rechazarCookies();
  vigilarCancion();
  ponerNextUp();
  pintarCola();
  marcarSuena();
  pintarHero();
  pintarOndas();
  if (yt) {
    colocarYoutube();
    contarAPagina();
  }
  const enInicio = ["/", "/discover"].includes(location.pathname);
  vigilarInicio(enInicio);
  marcarLikes();
  vigilarVolumen();
  ponerLikes();
  ponerSaludo(enInicio);
  ponerPie(enInicio);
}

function vigilarPagina() {
  let pendiente = false;
  // Lo que cambia el propio reproductor de YouTube no cuenta: si no, se repasaría la página cada segundo.
  const propio = ({ target }) => !!target.closest?.(".sl-yt, #sl-cola, #sl-raya, #sl-youtube, #sl-reserva, #sl-filtros, .sl-onda");
  new MutationObserver((cambios) => {
    if (cambios.every(propio)) return;
    // SoundCloud rehace la cabecera al arrancar: el botón Likes vuelve antes de que se note.
    if (!EN_MARCO) {
      rechazarCookies();
      ponerLikes();
      vigilarCancion();
      // Botones recién puestos: se arreglan antes de que se pinten.
      const nuevos = cambios.flatMap(({ addedNodes }) => [...addedNodes]).filter((n) => n.nodeType === 1);
      const trae = (selector) => nuevos.some((n) => n.matches(selector) || uno(selector, n));
      if (trae(".sc-button-share")) ponerNextUp();
      if (trae(INSIGNIA)) encenderGo();
    } else {
      for (const { addedNodes } of cambios) addedNodes.forEach(cambiarAviso);
      if (cambios.some(({ addedNodes }) => [...addedNodes].some((n) => n.textContent.includes("Go+") || (n.nodeType === 1 && uno(".MuiChip-root", n))))) quitarAnuncios();
      // Antes de que se pinte. Con la página ya preparada se deja, hasta que se abra otra canción.
      if (!pagina.pedida && (pagina.repasos <= 8 || pagina.ruta !== location.pathname)) {
        pagina.pedida = requestAnimationFrame(() => { pagina.pedida = 0; prepararPagina(); });
      }
    }
    if (pendiente) return;
    pendiente = true;
    setTimeout(() => { pendiente = false; mantener(); }, yt ? 300 : 100); // con vídeo, con más calma
  }).observe(RAIZ, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-label", "data-sl"] });
  // Textos reescritos sin crear nada nuevo: solo interesa el aviso del play.
  if (EN_MARCO) new MutationObserver((cambios) => { for (const { target } of cambios) cambiarAviso(target); }).observe(RAIZ, { subtree: true, characterData: true });
}

// Las herramientas de artista son una página entera que se carga aunque no se vea: se detiene
// y ahí el script no hace nada más, salvo volver a cargarla si las enciendes en el panel.
if (EN_MARCO && location.pathname.startsWith("/n/embeds/credit-tracker") && activa("herramientas")) {
  window.stop();
  GM_addValueChangeListener("ajustes", (clave, antes, ahora) => {
    ajustes = { ...ajustes, ...ahora };
    if (!activa("herramientas")) location.reload();
  });
  return;
}

if (!EN_MARCO && location.pathname === "/you/library" && activa("biblioteca")) location.replace(RUTA_LIKES);

estilo = GM_addStyle(CSS_OCULTAR + CSS_ASPECTO + CSS_GO);
document.addEventListener("click", alPulsar, true);
GM_addValueChangeListener("ajustes", (clave, antes, ahora, deFuera) => { if (deFuera) aplicar(ahora); });
aplicar();
vigilarPagina();

if (!EN_MARCO) {
  GM_registerMenuCommand("Abrir opciones", abrirPanel);
  setInterval(vigilarBlanco, 1000);
  setInterval(vigilarFinal, 500);
  setInterval(avisarPestanas, 250);
  setInterval(seguirEnGrande, 250);
  pestanas.addEventListener("message", pausarTodo);
  setInterval(prepararVisibles, 1000);
  document.addEventListener("pointerover", alPasarPorGo, { passive: true });
  window.addEventListener("message", alHablarYoutube);
  window.addEventListener("message", alEstarLista);
  window.addEventListener("resize", () => { if (yt) colocarYoutube(); });
}
if (EN_MARCO) {
  // El marco se guarda oculto y se reutiliza: al volver a verse se repasa y se pregunta qué suena.
  window.addEventListener("resize", () => { prepararPagina(); avisarArriba("hola"); });
  // Al volver a una canción ya abierta, SoundCloud solo la enseña otra vez, sin más aviso.
  setInterval(prepararPagina, 500);
  // Al abrir una canción Go+ se avisa a la página de fuera para que la vaya preparando.
  setInterval(() => {
    const ruta = rutaDeLaPagina();
    if (pagina.preparada === ruta || !pagina.hero?.isConnected || !aLaVista(pagina.hero) || !todos("h1", pagina.hero).some(aLaVista)) return;
    pagina.preparada = ruta;
    avisarArriba("preparar", { pista: pistaDeLaPagina() });
  }, 500);
}
window.addEventListener("message", alHablarPagina);
window.addEventListener("keydown", teclaConYoutube, true);
})();
