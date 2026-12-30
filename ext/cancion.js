// La página de la canción va en un marco. A lo ancho del móvil SoundCloud la dibuja sin la onda, que es por donde
// el script la reconoce, así que en la app se prepara aquí: el icono de YouTube, el play y lo que sobra de Go+.
if (!EN_LA_PRINCIPAL && location.pathname.startsWith("/n/")) {
  const hojaCancion = GM_addStyle(ASPECTO_CANCION);
  document.addEventListener("DOMContentLoaded", () => document.head.append(hojaCancion, pintura));

  const PAUSA = "M10 4.5c0-.276-.252-.5-.563-.5H5.563C5.252 4 5 4.224 5 4.5v15c0 .276.252.5.563.5h3.875c.31 0 .562-.224.562-.5v-15ZM19 4.5c0-.276-.252-.5-.563-.5h-3.875c-.31 0-.562.224-.562.5v15c0 .276.252.5.563.5h3.875c.31 0 .562-.224.562-.5v-15Z";
  const esGo = (el) => /\bGo\+/i.test(el.getAttribute("aria-label") || el.textContent);
  const seVe = (el) => el.getClientRects().length > 0;
  const rutaCancion = () => location.pathname.replace(/^\/n(?=\/)/, "").replace(/\/s-[^/]+$/, "");
  const decir = (sl, datos) => window.parent.postMessage(JSON.stringify({ sl, ...datos }), location.origin);
  let sonando = {}; // lo que cuenta la página principal de la canción de YouTube

  // La fila del play y los botones de me gusta, compartir… Nada en ella tiene nombre propio y los botones pueden venir
  // sueltos, envueltos o dentro de una tira que se desliza: se reconoce porque el primer botón comparte una fila baja con otros tres o más.
  function ordenarBotones(principal) {
    const conDibujo = (el) => [...el.querySelectorAll("a, button")].filter((b) => seVe(b) && b.querySelector("svg"));
    for (const play of conDibujo(principal)) {
      let fila = play.parentElement;
      while (fila !== principal && conDibujo(fila).length < 5 && fila.offsetHeight < 140) fila = fila.parentElement;
      const parte = [...fila.children].find((el) => el.contains(play)), resto = conDibujo(fila).filter((b) => !parte.contains(b));
      if (fila === principal || fila.offsetHeight >= 140 || resto.length < 3 || conDibujo(parte).length > 1) continue;
      // El grupo es lo más pequeño que tiene dentro todos los demás. Lo que lo envuelve se estira y deja de deslizarse
      let grupo = resto[0].parentElement;
      while (!resto.every((b) => grupo.contains(b))) grupo = grupo.parentElement;
      if (grupo.contains(play)) continue;
      fila.setAttribute("data-sl-fila", "");
      play.setAttribute("data-sl-grande", "");
      for (let el = grupo.parentElement; el !== fila; el = el.parentElement) el.setAttribute("data-sl-tramo", "");
      grupo.setAttribute("data-sl-botones", "");
      for (const hueco of grupo.children) {
        hueco.toggleAttribute("data-sl-con-letras", !!hueco.textContent.trim());
        for (const boton of hueco.querySelectorAll("a, button")) boton.setAttribute("data-sl-dentro", "");
      }
      return;
    }
  }

  function arreglar() {
    const principal = [...document.querySelectorAll("main")].find(seVe);
    if (!principal || !document.documentElement.dataset.sl?.includes("youtube")) return;
    for (const el of principal.querySelectorAll('div[aria-label*="Go+" i]:not(:has(h1))')) el.setAttribute("data-sl-insignia", "");
    ordenarBotones(principal);
    // En las de YouTube no se escriben comentarios, solo se leen
    document.documentElement.toggleAttribute("data-sl-solo-leer", [...principal.querySelectorAll("a, button")].some((b) => seVe(b) && (b.matches("[data-sl-play-app]") || (esGo(b) && b.querySelector("svg")))));
    for (const enlace of principal.querySelectorAll("a, button")) {
      if (!enlace.matches("[data-sl-play-app]") && !esGo(enlace)) continue;
      if (!enlace.querySelector("svg")) { enlace.parentElement.setAttribute("data-sl-fuera", ""); continue; } // «Listen with Go+»
      enlace.setAttribute("data-sl-play-app", "");
      const trazo = enlace.querySelector("path"), suena = sonando.sonando && sonando.url === rutaCancion();
      trazo.dataset.play ??= trazo.getAttribute("d");
      const debe = suena ? PAUSA : trazo.dataset.play;
      if (trazo.getAttribute("d") !== debe) trazo.setAttribute("d", debe);
    }
  }

  // La ventana de comentarios: alrededor de la caja de escribir SoundCloud deja una franja gris clara. Es la pieza más
  // grande que rodea la caja, a todo lo ancho, sin llegar a ser la ventana entera.
  function oscurecerComentarios() {
    for (const caja of document.querySelectorAll("form, .MuiTextField-root")) {
      if (!seVe(caja) || !caja.querySelector("input, textarea")) continue;
      let franja = null, encima = false;
      const capas = []; // lo que hay entre la caja y la franja, que también puede ser gris
      for (let el = caja; el && el !== document.body; el = el.parentElement) {
        const { width, height } = el.getBoundingClientRect();
        if (height < 140) capas.push(el);
        if (height < 140 && width > innerWidth * .9) franja = el;
        encima ||= ["fixed", "sticky"].includes(getComputedStyle(el).position) || el.matches('[role="dialog"], .MuiModal-root');
      }
      if (!encima || !franja) continue;
      for (const capa of capas) if (franja.contains(capa)) capa.setAttribute("data-sl-franja", capa === franja ? "" : "dentro");
    }
  }

  window.addEventListener("message", ({ origin, data }) => {
    if (origin !== location.origin || typeof data !== "string" || !data.startsWith('{"sl":"estado"')) return;
    sonando = JSON.parse(data);
    arreglar();
  });

  // En vez de ir a la página de pago, el play la pone con YouTube
  window.addEventListener("click", (e) => {
    const play = e.target.closest?.("[data-sl-play-app]");
    if (!play) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const url = rutaCancion(), usuario = "/" + url.split("/")[1], cabecera = play.closest("section") || document;
    const portada = [...cabecera.querySelectorAll("img")].filter(seVe).sort((a, b) => b.offsetWidth - a.offsetWidth)[0];
    const autor = [...cabecera.querySelectorAll("a")].find((a) => seVe(a) && new URL(a.href).pathname.replace(/^\/n(?=\/)/, "") === usuario && a.textContent.trim());
    decir("elegida");
    decir("play", { pista: {
      titulo: [...cabecera.querySelectorAll("h1")].find(seVe)?.textContent.trim() || "", artista: autor?.textContent.trim() || usuario.slice(1),
      url, urlArtista: usuario, portada: portada ? `url("${portada.currentSrc || portada.src}")` : "", go: true, apagada: true, duracion: 0
    } });
  }, true);

  document.addEventListener("DOMContentLoaded", () => decir("hola"));
  let pendiente = 0, enSeguida = 0;
  new MutationObserver(() => {
    if (document.querySelector(".MuiModal-root")) oscurecerComentarios(); // sin esperar, para que no se vea ni un momento en gris
    enSeguida ||= requestAnimationFrame(() => { enSeguida = 0; arreglar(); }); // antes de que se pinte: lo de Go+ no llega a verse
    pendiente ||= setTimeout(() => { pendiente = 0; arreglar(); oscurecerComentarios(); }, 120);
  }).observe(document, { childList: true, subtree: true });
}

/* ---------- El marco de Inicio ---------- */
// Lo que SoundCloud pinta de lado a lado con su gris va del color de la app. Solo el fondo: las fichas se quedan como están
if (!EN_LA_PRINCIPAL && location.pathname.startsWith("/n/embeds/home")) {
  let espera = 0;
  const igualar = () => {
    espera = 0;
    if (!pintura.isConnected) document.head.append(pintura); // al terminar de cargar, SoundCloud quita lo que no es suyo
    for (const el of document.body.querySelectorAll("div, main, section"))
      if (el.offsetWidth >= innerWidth * .9 && getComputedStyle(el).backgroundColor === "rgb(18, 18, 18)") el.style.setProperty("background-color", "rgb(var(--sl-fondo, 18,18,18))", "important");
  };
  new MutationObserver(() => { espera ||= setTimeout(igualar, 300); }).observe(document.documentElement, { subtree: true, childList: true });
}
