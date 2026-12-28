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
    const respuesta = await browser.runtime.sendMessage({ tipo: "pedir", ...peticion }).catch((e) => ({ error: String(e) }));
    document.dispatchEvent(new CustomEvent("sl-app-responde", { detail: JSON.stringify({ id, ...respuesta }) }));
  });

  if (window.top === window.self) {
    const uno = (selector, dentro = document) => dentro.querySelector(selector);
    const app = browser.runtime.connect();

    // El script marca la página al arrancar. Si no está la marca, no ha arrancado.
    document.addEventListener("DOMContentLoaded", () => {
      if (!document.documentElement.hasAttribute("data-sl")) browser.runtime.sendMessage({ tipo: "guion-fallo", version: document.documentElement.dataset.slVersion || "" });
    });

    /* Qué suena: se lee de la barra de SoundCloud, que el script también usa para YouTube */
    const segundos = (el) => (el?.textContent.match(/(\d+(?::\d+)+)\s*$/)?.[1] || "").split(":").reduce((s, n) => s * 60 + (+n || 0), 0);
    const pieza = (selector) => {
      const barra = uno(".playControls");
      return barra && uno(selector + (barra.classList.contains("sl-con-yt") ? ".sl-yt" : ":not(.sl-yt)"), barra);
    };
    const textoDe = (el) => el?.title || el?.lastElementChild?.textContent.trim() || el?.textContent.trim() || "";

    function estado() {
      const ficha = pieza(".playControls__soundBadge"), linea = pieza(".playControls__timeline");
      const portada = ficha && uno(".playbackSoundBadge__avatar span", ficha)?.style.backgroundImage.match(/url\("?([^")]+)/)?.[1];
      const gusta = ficha && uno(".playbackSoundBadge__like", ficha);
      return {
        titulo: ficha ? textoDe(uno(".playbackSoundBadge__titleLink", ficha)) : "",
        artista: ficha ? textoDe(uno(".playbackSoundBadge__lightLink", ficha)) : "",
        portada: portada?.replace(/-(?:t\d+x\d+|large|small|badge|tiny|mini)\.(jpg|png)/, "-t200x200.$1") || "",
        suena: !!pieza(".playControls__play")?.classList.contains("playing"),
        youtube: !!uno(".playControls.sl-con-yt"),
        gusta: gusta ? (gusta.classList.contains("sc-button-selected") ? "si" : "no") : "",
        tiempo: linea ? segundos(uno(".playbackTimeline__timePassed", linea)) : 0,
        duracion: linea ? segundos(uno(".playbackTimeline__duration", linea)) : 0,
        ruta: location.pathname,
        panel: !!uno("#sl-panel[open]")
      };
    }
    let ultimo = "";
    /* DIAG */ setInterval(() => { const f = [...document.querySelectorAll("iframe")].filter((x) => x.getBoundingClientRect().height > 200); browser.runtime.sendMessage({ tipo: "diag", t: f.map((x) => { let r = []; for (let e = x; e && e !== document.body; e = e.parentElement) { const b = e.getBoundingClientRect(), c = getComputedStyle(e); r.push(e.tagName + "." + e.className + (e.src ? "[" + e.src.slice(0, 60) + "]" : "") + " " + Math.round(b.left) + "," + Math.round(b.width) + " mw" + c.minWidth + " p" + c.paddingLeft + " " + c.position + " st:" + (e.getAttribute("style") || "").slice(0, 60)); } return r.join(" < "); }).join(" || ") }); }, 8000);
    setInterval(() => {
      const ahora = estado(), texto = JSON.stringify(ahora);
      if (texto !== ultimo) app.postMessage(ahora);
      ultimo = texto;
    }, 500);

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
    const pulsar = {
      play: () => pieza(".playControls__play")?.click(),
      siguiente: () => pieza(".playControls__next")?.click(),
      anterior: () => pieza(".playControls__prev")?.click(),
      gusta: () => uno(".playbackSoundBadge__like", pieza(".playControls__soundBadge") || document.createElement("i"))?.click(),
      cancion: () => uno(".playbackSoundBadge__titleLink", pieza(".playControls__soundBadge") || document.createElement("i"))?.click(),
      "cerrar-panel": () => uno("#sl-panel")?.close()
    };
    app.onMessage.addListener(({ orden, ruta }) => {
      if (orden === "ir") ir(ruta);
      else if (pulsar[orden]) pulsar[orden]();
      else document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: orden }));
    });
  }
}
