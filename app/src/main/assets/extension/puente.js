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

    function estado() {
      const ficha = pieza(".playControls__soundBadge"), linea = pieza(".playControls__timeline");
      const portada = ficha && uno(".playbackSoundBadge__avatar span", ficha)?.style.backgroundImage.match(/url\("?([^")]+)/)?.[1];
      const gusta = ficha && uno(".playbackSoundBadge__like", ficha);
      return {
        titulo: ficha ? textoDe(uno(".playbackSoundBadge__titleLink", ficha)) : "",
        artista: ficha ? textoDe(uno(".playbackSoundBadge__lightLink", ficha)) : "",
        portada: portada?.replace(/-(?:t\d+x\d+|large|small|badge|tiny|mini)\.(jpg|png)/, "-t500x500.$1") || "",
        aleatorio: !!uno(".shuffleControl.m-shuffling"),
        repetir: uno(".repeatControl.m-one") ? "una" : uno(".repeatControl.m-all") ? "todas" : "",
        cola: !!uno(".playControls.m-queueVisible"),
        suena: !!pieza(".playControls__play")?.classList.contains("playing"),
        youtube: !!uno(".playControls.sl-con-yt"),
        gusta: gusta ? (gusta.classList.contains("sc-button-selected") ? "si" : "no") : "",
        tiempo: linea ? segundos(uno(".playbackTimeline__timePassed", linea)) : 0,
        duracion: linea ? segundos(uno(".playbackTimeline__duration", linea)) : 0,
        sesion: uno(".header__userNavUsernameButton") ? "si" : uno(ENTRAR) ? "no" : "",
        entrando: !document.documentElement.hasAttribute("data-sl-sin-cuenta") && !!uno(CUADRO),
        perfil: uno(".header__userNavUsernameButton")?.getAttribute("href") || "",
        ruta: location.pathname,
        cancion: rutaDe(ficha && uno(".playbackSoundBadge__titleLink", ficha)),
        autor: rutaDe(ficha && uno(".playbackSoundBadge__lightLink", ficha)),
        idioma: document.cookie.match(/(?:^|; )sclocale=(\w+)/)?.[1] || "",
        ventana: !!uno(".modal__closeButton") && !document.documentElement.hasAttribute("data-sl-discreto"),
        panel: !!uno("#sl-panel[open]")
      };
    }
    let ultimo = "";
    setInterval(() => {
      let ahora = estado();
      recordar(ahora);
      if (ultima) ahora = { ...ahora, ...ultima, youtube: true, gusta: "" };
      const texto = JSON.stringify(ahora);
      if (texto !== ultimo) app.postMessage(ahora);
      ultimo = texto;
    }, 500);

    document.addEventListener("sl-app-avisa", ({ detail }) => browser.runtime.sendMessage({ tipo: "aviso", texto: detail }));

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
    // Abre una lista y pone su primera canción, en cuanto SoundCloud la ha cargado
    function poner(ruta, veces = 40) {
      if (veces === 40) ir(ruta);
      const boton = location.pathname === ruta && uno("#content :is(.playableTile, .trackItem, .soundTitle) .sc-button-play:not(.sc-button-disabled)");
      if (boton) boton.click();
      else if (veces) setTimeout(poner, 500, ruta, veces - 1);
    }
    const pulsar = {
      play: () => pieza(".playControls__play")?.click(),
      siguiente() {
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
      anterior: () => pieza(".playControls__prev")?.click(),
      gusta: () => uno(".playbackSoundBadge__like", pieza(".playControls__soundBadge") || document.createElement("i"))?.click(),
      cancion: () => uno(".playbackSoundBadge__titleLink", pieza(".playControls__soundBadge") || document.createElement("i"))?.click(),
      aleatorio: () => uno(".shuffleControl")?.click(),
      repetir: () => uno(".repeatControl")?.click(),
      cola: () => uno(".playbackSoundBadge__showQueue", pieza(".playControls__soundBadge") || document.createElement("i"))?.click(),
      "cerrar-cola": () => uno(".playControls.m-queueVisible .queue__hide")?.click(),
      "cerrar-panel": () => uno("#sl-panel")?.close()
    };
    const sonando = () => !!pieza(".playControls__play")?.classList.contains("playing");
    let fondo = false; // la app está fuera de la pantalla
    app.onMessage.addListener(({ orden, ruta, parte }) => {
      if (orden === "fondo" || orden === "frente") fondo = orden === "fondo";
      // Pausar y seguir no cambian nunca de canción; las de YouTube, con la app fuera, esperan a que vuelvas
      if (orden === "pausar") return void (sonando() && pulsar.play());
      if (orden === "seguir") return void (!sonando() && !ultima && !(fondo && uno(".playControls.sl-con-yt")) && pulsar.play());
      const youtube = !!ultima || !!uno(".playControls.sl-con-yt");
      if (youtube && fondo && ["play", "siguiente"].includes(orden)) orden = "normal";
      if (ultima && orden === "normal") ultima = null;
      if (ultima && ["play", "siguiente"].includes(orden)) {
        retomar();
        if (orden === "siguiente") setTimeout(pulsar.siguiente, 600);
        return;
      }
      if (youtube && orden === "play") document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "tocada" }));
      if (orden === "ir") ir(ruta);
      else if (orden === "poner") poner(ruta);
      else if (["playlists", "idioma"].includes(orden)) document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: `${orden}:${ruta}` }));
      else if (orden === "colores") document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "colores:" + ruta }));
      else if (orden === "saltar") document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "saltar:" + parte }));
      else if (pulsar[orden]) pulsar[orden]();
      else document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: orden }));
    });
  }
}
