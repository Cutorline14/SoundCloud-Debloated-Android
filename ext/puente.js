"use strict";
// Mete el script en la página antes de que cargue y hace de mensajero entre la página y la app.
{
  const meter = document.createElement("script");
  meter.textContent = globalThis.codigoDelGuion;
  (document.head || document.documentElement).append(meter);
  meter.remove();
  delete globalThis.codigoDelGuion;

  document.addEventListener("sl-app-pide", async ({ detail }) => {
    const { id, ...peticion } = JSON.parse(detail);
    const respuesta = await browser.runtime.sendMessage({ tipo: "pedir", navegador: navigator.userAgent, ...peticion }).catch((e) => ({ error: String(e) }));
    document.dispatchEvent(new CustomEvent("sl-app-responde", { detail: JSON.stringify({ id, ...respuesta }) }));
  });

  if (window.top === window.self) {
    const uno = (selector, dentro = document) => dentro.querySelector(selector);
    const app = browser.runtime.connect();

    // El script marca la página al arrancar. Si no está la marca, no ha arrancado.
    document.addEventListener("DOMContentLoaded", () => {
      if (!document.documentElement.hasAttribute("data-sl")) browser.runtime.sendMessage({ tipo: "guion-fallo", version: document.documentElement.dataset.slVersion || "" });
    });

    // Si YouTube no deja poner un vídeo, queda apuntado el motivo para las pruebas
    window.addEventListener("message", ({ origin, data }) => {
      if (origin === "https://www.youtube.com" && typeof data === "string" && data.includes('"onError"')) browser.runtime.sendMessage({ tipo: "registro", texto: "YouTube " + data.slice(0, 200) });
    });

    /* Qué suena: se lee de la barra de SoundCloud, que el script también usa para YouTube */
    const segundos = (el) => (el?.textContent.match(/(\d+(?::\d+)+)\s*$/)?.[1] || "").split(":").reduce((s, n) => s * 60 + (+n || 0), 0);
    const pieza = (selector) => {
      const barra = uno(".playControls");
      return barra && uno(selector + (barra.classList.contains("sl-con-yt") ? ".sl-yt" : ":not(.sl-yt)"), barra);
    };
    const textoDe = (el) => el?.title || el?.lastElementChild?.textContent.trim() || el?.textContent.trim() || "";

    const sinClave = (camino) => camino.replace(/^((?:\/n)?\/[^/]+\/(?:sets\/[^/]+|(?!sets\/)[^/]+))\/s-[^/]+$/, "$1"); // lo mismo que en entorno.js, que está en la página
    const rutaDe = (enlace) => { const href = enlace?.getAttribute("href"); return href ? new URL(href, location.origin).pathname : ""; };

    const ENTRAR = ".header .loginButton, .header__loginMenu, .header .signupButton";

    const CUADRO = ".webAuthContainerWrapper:not(.hidden)"; // la página de entrar, encima de la web

    // Con el cuadro viene un velo gris que tapa toda la web. Al entrar se deja liso; si sigues sin cuenta, se quita.
    const velos = new Set();
    setInterval(() => {
      if (!uno(CUADRO)) return void velos.clear();
      const sinCuenta = document.documentElement.hasAttribute("data-sl-sin-cuenta");
      // Lo que haya encima de la web en una esquina y no sea la web ni el cuadro
      for (const el of document.elementsFromPoint(4, innerHeight - 4)) {
        if (el.closest("#app, .webAuthContainerWrapper, .playControls, [id^=sl-]") || el === document.body || el === document.documentElement || velos.has(el)) continue;
        velos.add(el);
        browser.runtime.sendMessage({ tipo: "registro", texto: "Velo: " + el.cloneNode(false).outerHTML.slice(0, 300) });
      }
      for (const el of velos) {
        el.style.setProperty("background", "#121212", "important");
        if (sinCuenta) {
          uno(".modal__closeButton", el)?.click(); // si solo se escondiera, SoundCloud no pondría la canción hasta cerrarlo
          el.style.setProperty("display", "none", "important");
        }
        else el.style.removeProperty("display");
      }
    }, 300);

    /* La última de YouTube. Si Android cierra la app o la página, SoundCloud vuelve con otra canción, la normal que
       tenía preparada: en su lugar se enseña la de YouTube, en pausa y por donde iba, hasta que suene algo. */
    const ULTIMA = "sl-app-ultima";
    let ultima = null, apuntada = 0;
    try { ultima = JSON.parse(localStorage.getItem(ULTIMA)); } catch { /* no hay */ }
    function recordar(ahora) {
      if (ahora.suena || ahora.youtube) ultima = null;
      if (ahora.youtube && ahora.titulo && ahora.tiempo) {
        if (Math.abs(ahora.tiempo - apuntada) < 5) return;
        apuntada = ahora.tiempo;
        const { titulo, artista, portada, tiempo, duracion, cancion, autor } = ahora;
        localStorage.setItem(ULTIMA, JSON.stringify({ titulo, artista, portada, tiempo, duracion, cancion, autor }));
      } else if (ahora.suena && !ahora.youtube && ahora.tiempo > 2) { localStorage.removeItem(ULTIMA); apuntada = 0; }
    }
    // El script la pone por ese punto, como cuando pulsas en la onda de su página
    function retomar() {
      const { titulo, artista, portada, tiempo, duracion, cancion, autor } = ultima;
      const pista = { titulo, artista, url: cancion, urlArtista: autor, portada: portada ? `url("${portada}")` : "", go: true, apagada: true, duracion };
      window.postMessage(JSON.stringify({ sl: "saltar", pista, parte: duracion ? tiempo / duracion : 0 }), location.origin);
      ultima = null;
    }

    // Las portadas de los lados, para verlas al deslizar. Salen de la lista que guarda el script; en aleatorio no se sabe
    const enGrande = (fondo) => fondo?.match(/url\("?([^")]+)/)?.[1].replace(/-(?:t\d+x\d+|large|small|badge|tiny|mini)\.(jpg|png)/, "-t500x500.$1") || "";
    let lados = { clave: "", portadaAnterior: "", portadaSiguiente: "" };
    function vecinas(cancion, aleatorio) {
      // En una playlist, baraja.js dice cuáles son de verdad
      const { de, antes, despues } = JSON.parse(document.documentElement.dataset.slLados || "{}");
      if (de && de === sinClave(cancion)) return { portadaAnterior: enGrande(`url("${antes}")`), portadaSiguiente: enGrande(`url("${despues}")`) };
      const guardada = localStorage.getItem("sl-lista") || "", clave = cancion + aleatorio + guardada.length;
      if (clave === lados.clave && (lados.portadaSiguiente || Date.now() - lados.cuando < 5000)) return lados;
      let pistas = [];
      try { pistas = JSON.parse(guardada).pistas || []; } catch { /* no hay */ }
      const url = sinClave(cancion), i = aleatorio || !url ? -1 : pistas.findIndex((p) => p.url === url);
      const deLado = (pista) => {
        if (i < 0 || !pista) return "";
        const enPagina = document.querySelector(`#content a[href^="${CSS.escape(pista.url).replace(/\\([/])/g, "$1")}"]`)?.closest(".sound, .playableTile, .trackItem, .soundBadge");
        return enGrande(pista.portada) || enGrande(enPagina?.querySelector('[style*="background-image"]')?.style.backgroundImage);
      };
      return lados = { clave, cuando: Date.now(), portadaAnterior: deLado(pistas[i - 1]), portadaSiguiente: deLado(pistas[i + 1]) };
    }

    // Si has entrado o no. Mientras SoundCloud arranca, lo que se supo la última vez
    const CUENTA = "sl-app-cuenta";
    function sesion() {
      const ahora = uno(".header__userNavUsernameButton") ? "si" : uno(ENTRAR) ? "no" : "";
      if (ahora && ahora !== localStorage.getItem(CUENTA)) localStorage.setItem(CUENTA, ahora);
      return ahora || (localStorage.getItem(CUENTA) === "si" ? "si" : "");
    }

    // El segundo exacto lo sabe baraja.js, que está en la página: contesta en el momento
    function reloj(cancion) {
      document.dispatchEvent(new CustomEvent("sl-app-reloj"));
      const { de, exacto, total, cargando } = JSON.parse(document.documentElement.dataset.slReloj || "{}");
      return de && de === sinClave(cancion) ? { exacto, cargando, total } : {};
    }

    function estado() {
      const ficha = pieza(".playControls__soundBadge"), linea = pieza(".playControls__timeline");
      const portada = ficha && uno(".playbackSoundBadge__avatar span", ficha)?.style.backgroundImage.match(/url\("?([^")]+)/)?.[1];
      const gusta = ficha && uno(".playbackSoundBadge__like", ficha);
      // Las de YouTube no llevan el corazón de SoundCloud: baraja.js apunta aquí si te gustan, como «canción si»
      const [deCual, apuntado] = (document.documentElement.dataset.slGusta || "").split(" ");
      const cancion = rutaDe(ficha && uno(".playbackSoundBadge__titleLink", ficha)), aleatorio = !!uno(".shuffleControl.m-shuffling");
      const { portadaAnterior, portadaSiguiente } = vecinas(cancion, aleatorio);
      const { exacto = -1, total = 0, cargando = false } = reloj(cancion);
      return {
        portadaAnterior, portadaSiguiente, cancion, aleatorio, exacto, cargando,
        titulo: ficha ? textoDe(uno(".playbackSoundBadge__titleLink", ficha)) : "",
        artista: ficha ? textoDe(uno(".playbackSoundBadge__lightLink", ficha)) : "",
        portada: portada?.replace(/-(?:t\d+x\d+|large|small|badge|tiny|mini)\.(jpg|png)/, "-t500x500.$1") || "",
        repetir: uno(".repeatControl.m-one") ? "una" : uno(".repeatControl.m-all") ? "todas" : "",
        suena: !!pieza(".playControls__play")?.classList.contains("playing"),
        youtube: !!uno(".playControls.sl-con-yt"),
        gusta: gusta ? (gusta.classList.contains("sc-button-selected") ? "si" : "no") : deCual && deCual === sinClave(cancion) ? apuntado : "",
        tiempo: linea ? segundos(uno(".playbackTimeline__timePassed", linea)) : 0,
        duracion: linea ? segundos(uno(".playbackTimeline__duration", linea)) || total : total,
        sesion: sesion(),
        entrando: !document.documentElement.hasAttribute("data-sl-sin-cuenta") && !!uno(CUADRO),
        perfil: uno(".header__userNavUsernameButton")?.getAttribute("href") || "",
        avatar: enGrande(uno('.header__userNavUsernameButton [style*="background-image"]')?.style.backgroundImage),
        ruta: location.pathname,
        busca: location.pathname.startsWith("/search") ? new URLSearchParams(location.search).get("q") || "" : "",
        listo,
        pintada: pintada(),
        lista: JSON.parse(document.documentElement.dataset.slLista || "null"), // la playlist de la que sale
        autor: rutaDe(ficha && uno(".playbackSoundBadge__lightLink", ficha)),
        idioma: document.cookie.match(/(?:^|; )sclocale=(\w+)/)?.[1] || "",
        ventana: !!uno(".modal__closeButton") && !document.documentElement.hasAttribute("data-sl-discreto"),
        panel: !!uno("#sl-panel[open]")
      };
    }
    let ultimo = "";
    function contar() {
      if (document.documentElement.hasAttribute("data-sl-reintento")) return;
      let ahora = estado();
      recordar(ahora);
      if (ultima) ahora = { ...ahora, ...ultima, youtube: true, gusta: "", exacto: -1, cargando: false };
      // Si se acaba de pasar de canción, se enseña ya la que viene aunque la web aún la esté poniendo
      const viene = document.documentElement.dataset.slObjetivo;
      if (viene) {
        const nueva = JSON.parse(viene);
        nueva.portada = enGrande(`url("${nueva.portada}")`);
        ahora = { ...ahora, ...nueva, ...vecinas(nueva.cancion, ahora.aleatorio), tiempo: 0, exacto: 0, gusta: nueva.cancion === sinClave(ahora.cancion) ? ahora.gusta : "" };
      }
      const texto = JSON.stringify({ ...ahora, exacto: 0 }); // el milisegundo cambia siempre: se cuenta cuando cambia algo más
      if (texto !== ultimo) app.postMessage(ahora);
      ultimo = texto;
    }
    setInterval(contar, 500);
    // Recién abierta o yendo a otra página se cuenta más a menudo, para enseñarla en cuanto esté
    let prisa = Date.now() + 20000;
    setInterval(() => { if (Date.now() > prisa) return; contar(); if (listo && pintada()) prisa = 0; }, 100);
    document.addEventListener("sl-app-ya", contar);

    document.addEventListener("sl-app-avisa", ({ detail }) => browser.runtime.sendMessage({ tipo: "aviso", texto: detail }));

    /* Primera carga */
    // SoundCloud baja cada sección la primera vez que se abre. Se abren todas mientras la app enseña su icono, y se
    // termina en la que tocaba: cuando ves algo, ya está cargado. Si tarda demasiado, no se espera más.
    let listo = false;
    const hasta = async (mirar, limite) => {
      for (const fin = Date.now() + limite; Date.now() < fin && !listo;) {
        if (mirar()) return true;
        await new Promise((sigue) => setTimeout(sigue, 60));
      }
    };
    const aLaVista = (selector) => !!uno(selector)?.getClientRects().length;
    const MARCO = "#sl-app-inicio[data-sl-visto] iframe, .homeSduiEmbed iframe";
    // Una página cualquiera: vale cuando la de antes ya no está y hay algo de la nueva
    let vieja = null, viejaHasta = 0;
    const apuntarVieja = () => { vieja = [...uno("#content")?.children || []].filter((el) => el.getClientRects().length); viejaHasta = Date.now() + 2500; };
    function llegada(pathname) {
      const marco = uno("iframe.webiIframe:not(.sc-hidden)");
      if (marco?.getClientRects().length) {
        let dentro = "";
        try { dentro = marco.contentWindow.location.pathname; } catch { /* aún no */ }
        if (sinClave(dentro) === "/n" + sinClave(pathname)) return !!marco.contentDocument?.querySelector("main h1");
      }
      if (Date.now() < viejaHasta && vieja?.some((el) => el.isConnected && el.getClientRects().length)) return false;
      return aLaVista("#content :is(.profileHeader, .fullHero, .settingsMain, .sound, .trackItem, .playableTile, .badgeList__item, .userBadgeListItem, h1, h2)");
    }
    // Si la sección que está abierta ya tiene algo que enseñar
    function pintada() {
      const { pathname } = location;
      if (pathname.startsWith("/search")) return aLaVista(".searchOptions__navigationItem");
      if (pathname.startsWith("/you/")) return aLaVista("#content :is(.playableTile, .soundList__item, .collectionSection__top)");
      if (!/^\/(discover)?$/.test(pathname)) return llegada(pathname);
      const marco = uno(MARCO); // Inicio va en un marco
      if (marco) {
        // Las portadas se bajan todas ya, no al llegar a ellas, y se espera a las que se ven
        const fotos = [...marco.contentDocument?.images || []];
        for (const foto of fotos) if (foto.loading === "lazy") foto.loading = "eager";
        const deArriba = fotos.filter((foto) => foto.getBoundingClientRect().top < innerHeight);
        return deArriba.length > 3 && deArriba.every((foto) => foto.complete && foto.naturalWidth);
      }
      return aLaVista("#content :is(.mixedSelectionModule, .selectionModule)");
    }
    // SoundCloud tiene dos Inicios. Si al arrancar tarda en saber cuál toca, pone el antiguo: se vuelve a abrir hasta
    // que sale el nuevo. A quien no lo tiene en su cuenta solo se le intenta una vez.
    const VISTO = "sl-app-inicio-nuevo";
    async function traerInicio(pathname) {
      const nuevo = () => location.pathname === pathname && !!uno(MARCO), antiguo = () => location.pathname === pathname && aLaVista("#content .mixedSelectionModule");
      for (let van = localStorage.getItem(VISTO) ? 5 : 1; ; van--) {
        await hasta(() => nuevo() || antiguo(), 5000);
        if (nuevo() || !van || listo) break;
        ir("/you/likes");
        await hasta(() => location.pathname === "/you/likes" && !uno("#content .mixedSelectionModule"), 1500);
        await hasta(() => false, 700);
        ir(pathname);
        await hasta(() => location.pathname === pathname, 1500);
      }
      if (nuevo()) localStorage.setItem(VISTO, "si");
      await hasta(pintada, 6000);
    }
    async function precargar() {
      const destino = location.pathname + location.search;
      await hasta(sesion, 15000);
      if (sesion() === "no") return void (listo = true); // sin sesión no hay nada que preparar
      const { pathname } = new URL(destino, location.origin);
      // Si vienes de un enlace a una canción, se enseña esa cuanto antes
      // Solo la primera vez: después ya lo tiene guardado y basta con abrir lo que toca
      const RECORRIDO = "sl-app-recorrido", primera = !localStorage.getItem(RECORRIDO);
      if (primera && /^\/$|^\/(discover|search|you)(\/|$)/.test(pathname)) for (const [ruta, senal] of [["/you/likes", "#content .playableTile"], ["/search", ".searchOptions__navigationItem"], ["/you/sets", "#content .playableTile"]]) {
        if (listo) return;
        ir(ruta);
        await hasta(() => location.pathname === ruta && aLaVista(senal), 4000);
      }
      localStorage.setItem(RECORRIDO, "si");
      if (listo) return;
      if (location.pathname !== pathname) { ir(destino); await hasta(() => location.pathname === pathname, 1500); }
      if (/^\/(discover)?$/.test(pathname)) await traerInicio(pathname);
      else await hasta(() => location.pathname === pathname && aLaVista("#content .playableTile, #content .sound, #content .trackItem, #content .settingsMain, iframe.webiIframe:not(.sc-hidden), #content iframe"), 4000);
      listo = true;
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", precargar);
    else precargar();

    /* Botones de la app */
    // SoundCloud abre los enlaces de su web sin recargar, así la música no se corta
    function ir(ruta) {
      const enlace = document.createElement("a");
      enlace.href = ruta;
      document.body.append(enlace);
      enlace.click();
      enlace.remove();
      scrollTo(0, 0);
    }
    // Recién cargada, SoundCloud a veces no hace caso: si sigues en la misma página, se repite
    let pedida = "";
    function irSeguro(ruta, veces = 3) {
      const antes = location.pathname, { pathname } = new URL(ruta, location.origin);
      pedida = ruta;
      ir(ruta);
      if (veces && pathname !== antes) setTimeout(() => { if (pedida === ruta && location.pathname === antes) irSeguro(ruta, veces - 1); }, 1200);
    }
    // Abre una lista y pone su primera canción, o la que se diga detrás: «/you/likes /artista/cancion». Las que están más
    // abajo van apareciendo solas; se espera hasta 40 segundos.
    const CANCIONES = "#content :is(.playableTile, .trackItem, .soundTitle)", PLAY = ".sc-button-play:not(.sc-button-disabled)";
    let pidiendo = 0;
    function poner(ruta, veces = 80, turno = ++pidiendo) {
      if (turno !== pidiendo) return; // has pedido otra cosa
      const [lista, cual] = ruta.split(" ");
      if (veces === 80) ir(lista);
      // En una búsqueda se espera un poco: al principio aún están los resultados de la anterior
      const { pathname, search } = new URL(lista, location.origin), llegado = location.pathname === pathname && (!search || veces < 77);
      const esEsa = (caja) => !cual || [...caja.querySelectorAll("a")].some((a) => sinClave(rutaDe(a)) === sinClave(cual));
      const caja = llegado ? [...document.querySelectorAll(CANCIONES)].find((c) => uno(PLAY, c) && esEsa(c)) : null, boton = caja && uno(PLAY, caja);
      if (boton?.classList.contains("sc-button-pause") && sonando()) return; // ya suena: pulsar la pararía
      if (boton) boton.click();
      else if (veces) setTimeout(poner, 500, ruta, veces - 1, turno);
    }
    // Quien lleva el orden es baraja.js: se le dice cuántas hay que pasar, y no se pierde ninguna. Si no está, los botones de siempre
    const manda = () => !!document.documentElement.dataset.slManda;
    const pedir = (detail) => { ultima = null; document.dispatchEvent(new CustomEvent("sl-app-orden", { detail })); };
    // Recién abierta la app, SoundCloud tarda en hacer caso y el toque se perdía: se guarda y se da en cuanto se pueda. Otro toque de play lo quita
    let guardado = "";
    const nacida = Date.now(), arrancada = () => !!pieza(".playControls__play") && (document.documentElement.dataset.slArrancado === "si" || !!ultima || Date.now() - nacida > 8000);
    function enCuantoArranque(cual) {
      if (arrancada()) return true;
      if (guardado) return void (guardado = guardado === cual && cual === "play" ? "" : cual);
      guardado = cual;
      const reloj = setInterval(() => {
        if (guardado && !arrancada() && Date.now() - nacida < 30000) return;
        clearInterval(reloj);
        const toque = guardado;
        guardado = "";
        if (toque && !(toque === "play" && sonando())) pulsar[toque]();
      }, 100);
    }
    const pulsar = {
      play() {
        if (!enCuantoArranque("play")) return;
        if (document.documentElement.dataset.slDormida) pedir("despertar"); else pieza(".playControls__play")?.click();
      },
      siguiente() {
        if (!enCuantoArranque("siguiente")) return;
        if (manda()) return pedir("pasar:1");
        const antes = estado();
        pieza(".playControls__next")?.click();
        // Alguna vez SoundCloud no hace caso al primer toque: si sigue la misma, se repite una vez
        setTimeout(() => {
          const ahora = estado();
          if (!antes.youtube && !ahora.youtube && ahora.titulo === antes.titulo && ahora.tiempo > antes.tiempo) pieza(".playControls__next")?.click();
        }, 2000);
      },
      // Al deslizar se quiere la de antes, no empezar esta de nuevo
      "anterior-ya"() {
        if (manda()) return pedir("pasar:-1");
        document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "saltar:0" }));
        setTimeout(() => pieza(".playControls__prev")?.click(), 200);
      },
      "sin-cuenta": () => document.documentElement.setAttribute("data-sl-sin-cuenta", ""),
      entrar() {
        document.documentElement.removeAttribute("data-sl-sin-cuenta");
        const boton = uno(".header .loginButton") || uno(".header__loginMenu a, .header__loginMenu button");
        if (boton) boton.click();
        else ir("/signin");
      },
      anterior: () => (manda() ? pedir("atras") : pieza(".playControls__prev")?.click()),
      gusta() {
        const suyo = uno(".playbackSoundBadge__like", pieza(".playControls__soundBadge") || document.createElement("i"));
        if (suyo) suyo.click();
        else document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "gusta-esta" }));
      },
      cancion: () => uno(".playbackSoundBadge__titleLink", pieza(".playControls__soundBadge") || document.createElement("i"))?.click(),
      aleatorio: () => uno(".shuffleControl")?.click(),
      repetir: () => uno(".repeatControl")?.click(),
      "cerrar-panel": () => uno("#sl-panel")?.close()
    };
    const sonando = () => !!pieza(".playControls__play")?.classList.contains("playing");
let fondo = false;

app.onMessage.addListener(({ orden, ruta, parte }) => {

  if (orden === "fondo" || orden === "frente")
    fondo = orden === "fondo";

  // Permitir pausar y reproducir también en segundo plano.
  if (orden === "pausar")
    return void (sonando() && pulsar.play());

  if (orden === "seguir")
    return void (!sonando() && pulsar.play());

  const youtube = !!ultima ||
    !!uno(".playControls.sl-con-yt");

  if (ultima && (orden === "play" || (orden === "siguiente" && !document.documentElement.dataset.slManda))) {
    retomar();

    if (orden === "siguiente")
      setTimeout(pulsar.siguiente, 600);

    return;
  }

  if (youtube && orden === "play")
    document.dispatchEvent(
      new CustomEvent("sl-app-orden", { detail: "tocada" })
    );

  if (["ir", "poner"].includes(orden)) {
    listo = true;
    ultimo = "";
  }

  if (orden === "ir") {
    if (new URL(ruta, location.origin).pathname !== location.pathname) { apuntarVieja(); setTimeout(() => { prisa = Date.now() + 6000; }, 100); }
    irSeguro(ruta);
  }
  else if (orden === "poner")
    poner(ruta);
  else if (ultima && orden === "saltar")
    ultima.tiempo = Math.round(parte * ultima.duracion);
  else if (
    ["playlists", "idioma", "coche", "comentar",
     "comentario-gusta", "comentario-borrar",
     "sugerir", "estilos", "cola-mirar", "cola-poner", "cola-mover", "cola-quitar"].includes(orden)
  )
    document.dispatchEvent(
      new CustomEvent("sl-app-orden", {
        detail: `${orden}:${ruta}`
      })
    );
  else if (orden === "colores")
    document.dispatchEvent(
      new CustomEvent("sl-app-orden", {
        detail: "colores:" + ruta
      })
    );
  else if (orden === "saltar")
    document.dispatchEvent(
      new CustomEvent("sl-app-orden", {
        detail: "saltar:" + parte
      })
    );
  else if (pulsar[orden])
    pulsar[orden]();
  else
    document.dispatchEvent(
      new CustomEvent("sl-app-orden", { detail: orden })
    );
});
  }
}
