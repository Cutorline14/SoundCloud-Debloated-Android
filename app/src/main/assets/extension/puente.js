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

    const ENTRAR = ".header .loginButton, .header__loginMenu, .header .signupButton";

    const CUADRO = ".webAuthContainerWrapper:not(.hidden)"; // la página de entrar, encima de la web

    // Con el cuadro viene un velo gris que tapa toda la web. Al entrar se deja liso; si sigues sin cuenta, se quita.
    let velo = null;
    setInterval(() => {
      const cuadro = uno(CUADRO), sinCuenta = document.documentElement.hasAttribute("data-sl-sin-cuenta");
      if (!cuadro) return void (velo = null);
      if (!velo?.isConnected) {
        velo = [...document.body.children, ...cuadro.parentElement.children, cuadro.parentElement].find((el) => {
          if (el === cuadro || el === document.body || el.matches("#app, .playControls, [id^=sl-], script, style")) return false;
          const { position, backgroundColor } = getComputedStyle(el), { width, height } = el.getBoundingClientRect();
          return position === "fixed" && width >= innerWidth && height >= innerHeight && backgroundColor !== "rgba(0, 0, 0, 0)";
        });
        browser.runtime.sendMessage({ tipo: "registro", texto: "Velo: " + (velo ? velo.cloneNode(false).outerHTML : "no hay") });
      }
      velo?.style.setProperty("background-color", "#121212", "important");
      if (sinCuenta) velo?.style.setProperty("display", "none", "important");
      else velo?.style.removeProperty("display");
    }, 300);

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
        panel: !!uno("#sl-panel[open]")
      };
    }
    let ultimo = "";
    setInterval(() => {
      const ahora = estado(), texto = JSON.stringify(ahora);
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
    let fondo = false; // la app está fuera de la pantalla
    app.onMessage.addListener(({ orden, ruta, parte }) => {
      if (orden === "fondo" || orden === "frente") fondo = orden === "fondo";
      const youtube = !!uno(".playControls.sl-con-yt");
      if (youtube && fondo && ["play", "siguiente"].includes(orden)) orden = "normal";
      if (youtube && orden === "play") document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "tocada" }));
      if (orden === "ir") ir(ruta);
      else if (orden === "poner") poner(ruta);
      else if (orden === "colores") document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "colores:" + ruta }));
      else if (orden === "saltar") document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "saltar:" + parte }));
      else if (pulsar[orden]) pulsar[orden]();
      else document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: orden }));
    });
  }
}
