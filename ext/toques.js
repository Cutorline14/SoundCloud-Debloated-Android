// Tocar, el menú de cada canción y las playlists. Va delante del script para recibir los toques antes que él.
if (EN_LA_PRINCIPAL) {
  const CAJA = ":is(.sound, .playableTile, .soundBadge, .trackItem, .compactTrackList__item)";
  const TITULO = ".soundTitle__title, .playableTile__mainHeading, .audibleTile__audibleHeading, .trackItem__trackTitle, a.compactTrackList__item, .compactTrackList__item a";
  const AUTOR = "a.soundTitle__username, .playableTile__usernameHeading, .audibleTile__usernameHeading, .trackItem__username, .compactTrackList__user";
  // Direcciones con dos partes que no son canciones
  const DE_LA_WEB = /^\/(you|discover|search|stations|settings|pages|charts|upload|tags|people|messages|notifications|n)\//;
  const APARTADO = /\/(sets|tracks|albums|likes|followers|following|reposts|popular-tracks|comments|recommended)$/;

  const buscar = (selector, dentro = document) => dentro.querySelector(selector);
  const camino = (el) => new URL(el?.getAttribute("href") || "/", location.origin).pathname;
  const sinClave = quitarClave;
  const letras = (el) => (el?.textContent || "").replace(/\s+/g, " ").trim();
  const esperar = async (mirar, veces = 40) => {
    for (; veces; veces--) {
      const hay = mirar();
      if (hay) return hay;
      await new Promise((sigue) => setTimeout(sigue, 100));
    }
  };

  /* ---------- Qué canción es ---------- */
  function cancionDe(caja) {
    const titulo = caja.matches("a") ? caja : buscar(TITULO, caja), ruta = camino(titulo), corta = sinClave(ruta);
    return /^\/[^/]+\/[^/]+$/.test(corta) && !DE_LA_WEB.test(corta) && !APARTADO.test(corta) ? { titulo, ruta, corta } : null;
  }
  const deLaBarra = (selector) => {
    const barra = buscar(".playControls");
    return barra && buscar((barra.classList.contains("sl-con-yt") ? ".sl-yt" : ":not(.sl-yt)") + selector, barra);
  };
  const laQueSuena = () => sinClave(camino(buscar(".playbackSoundBadge__titleLink", deLaBarra(".playControls__soundBadge") || document.createElement("i"))));

  /* ---------- La que suena, resaltada en las listas ---------- */
  // Igual si suena por SoundCloud o por YouTube. El dibujo está en movil.css; el texto va aquí, en el idioma de la web
  const PALABRAS = { // sonando, en pausa y todo
    en: ["Playing", "Paused", "All"], es: ["Sonando", "En pausa", "Todo"], de: ["Läuft", "Pausiert", "Alles"], fr: ["En lecture", "En pause", "Tout"], it: ["In riproduzione", "In pausa", "Tutto"],
    nl: ["Speelt", "Gepauzeerd", "Alles"], pl: ["Odtwarzane", "Wstrzymane", "Wszystko"], pt: ["Tocando", "Pausada", "Tudo"], sv: ["Spelas", "Pausad", "Allting"]
  };
  const palabras = () => PALABRAS[idiomaWeb()] || PALABRAS.en;
  setInterval(() => {
    const url = laQueSuena(), hay = url !== "/", suena = !!deLaBarra(".playControls__play")?.classList.contains("playing");
    const estas = new Set(hay ? [...document.querySelectorAll(`#content a:is([href="${CSS.escape(url)}"], [href^="${CSS.escape(url)}?"], [href^="${CSS.escape(url)}/s-"])`)].map((a) => a.closest(CAJA)).filter((caja) => caja && cancionDe(caja)?.corta === url) : []);
    for (const caja of document.querySelectorAll("[data-sl-esta]")) if (!estas.has(caja)) caja.removeAttribute("data-sl-esta");
    const dice = palabras()[suena ? 0 : 1], conIcono = (suena ? "▶  " : "❚❚  ") + dice;
    // Se mira cada vez, porque SoundCloud vuelve a pintar la fila al empezar. Va delante del artista o, si la playlist es toda del mismo y no lo pone, en su sitio
    const poner = (el, dato, texto) => { if (el && el.getAttribute(dato) !== texto) el.setAttribute(dato, texto); };
    for (const caja of estas) {
      poner(caja, "data-sl-esta", suena ? "suena" : "pausa");
      const cabeza = buscar(".sound__header", caja); // en el buscador ya lo dicen las barras de la portada
      poner(cabeza || buscar(AUTOR, caja) || buscar(".trackItem__content", caja), "data-sl-dice", cabeza ? dice : conIcono);
    }
  }, 400);
  document.documentElement.style.setProperty("--sl-todo", `"${palabras()[2]}"`);
  const parar = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };

  // La última que has tocado, con sus datos. Recién abierta la app, SoundCloud aún no tiene ficha de ninguna canción y el
  // script no puede escribir en ella el título de la de YouTube: se le pone una con lo que se sabe de esa canción.
  let tocada = null;
  function apuntar(caja, { titulo, corta }) {
    const autor = buscar(AUTOR, caja), foto = buscar('[style*="background-image"]', caja);
    tocada = { titulo: letras(titulo) || titulo.title, url: corta, artista: letras(autor), urlArtista: autor ? camino(autor.closest("a")) : "", portada: foto?.style.backgroundImage || "" };
  }
  function completarFicha() {
    const ficha = buscar(".playControls.sl-con-yt .playControls__soundBadge.sl-yt");
    if (!ficha || buscar(".playbackSoundBadge__titleLink", ficha)) return;
    const marcada = buscar("[data-sl-suena]"), url = (marcada && cancionDe(marcada)?.corta) || tocada?.url;
    let pistas = [];
    try { pistas = JSON.parse(localStorage.getItem("sl-lista")).pistas; } catch { /* no hay */ }
    const pista = { ...pistas.find((p) => p.url === url), ...(tocada?.url === url && tocada) };
    if (!pista.titulo) return;
    const enlace = (clase, texto, href) => Object.assign(document.createElement("a"), { className: "playbackSoundBadge__" + clase, title: texto, textContent: texto, href });
    const portada = enlace("avatar", "", pista.url), foto = document.createElement("span");
    foto.style.backgroundImage = pista.portada;
    portada.append(foto);
    ficha.append(portada, enlace("lightLink", pista.artista, pista.urlArtista), enlace("titleLink", pista.titulo, pista.url));
  }
  setInterval(completarFicha, 200);

  /* ---------- La onda de la que suena ---------- */
  // La página de cada canción dice dónde está su onda, también en las Go+. Se manda a la app en 220 barras.
  const BARRAS = 220;
  let conOnda = "", comentada = null;

  /* ---------- Los comentarios de la que suena ---------- */
  // Salen del mismo sitio del que los saca SoundCloud, y se escriben, se borran y se les da me gusta como lo hace él, con tu sesión
  const API = "https://api-v2.soundcloud.com/", ME_GUSTA = { interactionTypeUrn: "sc:interactiontype:reaction" };
  async function pedir(url, metodo = "GET", datos, conSesion = metodo !== "GET") {
    const sesion = document.cookie.match(/(?:^|; )oauth_token=([^;]+)/)?.[1], headers = {};
    if (sesion && conSesion) headers.Authorization = "OAuth " + decodeURIComponent(sesion);
    if (datos) headers["Content-Type"] = "application/json";
    const respuesta = await fetch(url, { method: metodo, headers, body: datos && JSON.stringify(datos) });
    if (!respuesta.ok) throw new Error(respuesta.status);
    return respuesta.json().catch(() => null); // al borrar no contesta nada
  }
  // Cada página de SoundCloud trae sus datos dentro
  async function datosDe(ruta) {
    const html = await (await fetch(ruta)).text(), partes = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]);
    return (cual) => partes.find((d) => d.hydratable === cual)?.data;
  }
  const direccion = ({ id, clave, cliente }, mas = "") => `${API}tracks/${id}/comments?client_id=${cliente}${clave && "&secret_token=" + clave}${mas}`;
  async function graph(operationName, query, variables) {
    const { data, errors } = await pedir(`https://graph.soundcloud.com/graphql?client_id=${comentada.cliente}`, "POST", { operationName, query, variables });
    if (errors) throw new Error(errors[0]?.message);
    return data;
  }

  /** Cuántos me gusta tiene cada comentario y si uno es tuyo. */
  async function gustados(ids) {
    const todos = {};
    for (let i = 0; i < ids.length; i += 50) {
      const datos = await graph("UserInteractions", `query UserInteractions($parentUrn: String!, $interactionTypeUrn: String!, $targetUrns: [String!]!) {
        user: userInteractions(parentUrn: $parentUrn, interactionTypeUrn: $interactionTypeUrn, targetUrns: $targetUrns) {
          interactionCounts { count interactionTypeValueUrn } targetUrn userInteraction } }`,
      { ...ME_GUSTA, parentUrn: "soundcloud:tracks:" + comentada.id, targetUrns: ids.slice(i, i + 50).map((id) => "soundcloud:comments:" + id) });
      const es = (valor) => valor === "sc:interactiontypevalue:like";
      for (const u of datos.user) todos[u.targetUrn.split(":").pop()] = { gustan: u.interactionCounts.find((c) => es(c.interactionTypeValueUrn))?.count || 0, gusta: es(u.userInteraction) };
    }
    return todos;
  }

  /** Los 200 últimos, con sus respuestas detrás. SoundCloud no dice cuáles son respuestas, pero llevan el mismo momento que su comentario y son más nuevas. */
  async function leerComentarios(cual) {
    const datos = (await pedir(direccion(cual, "&threaded=1&filter_replies=0&limit=200&offset=0"))).collection.filter((c) => c.body);
    const nombres = new Map(datos.map((c) => [c.user?.permalink, c.user?.username])), cuando = (c) => Date.parse(c.created_at) || 0;
    let suyo = null; // al que contestan
    return datos.map((c) => {
      const respuesta = !!suyo && c.timestamp === suyo.timestamp && cuando(c) > cuando(suyo);
      if (!respuesta) suyo = c;
      // «@alguien-123456 hola»: la mención va aparte, para enseñar su nombre de verdad y no traducirla
      const [, mencion, resto] = c.body.match(/^\s*@([\w-]+)[:,]?\s+(\S.*)$/s) || [, "", c.body];
      return { c, respuesta, a: mencion && (nombres.get(mencion) || mencion.replace(/-\d{5,}$/, "")), texto: resto.trim(), fecha: cuando(c) };
    });
  }
  const cualEs = (ruta, parte) => { const datos = parte("sound"); return { ruta, datos, clave: ruta.match(/\/(s-[^/]+)$/)?.[1] || "", id: datos.id, total: datos.comment_count || 0, cliente: parte("apiClient")?.id }; };

  async function traerComentarios() {
    if (!comentada) return;
    const { ruta, total } = comentada, perfil = camino(buscar(".header__userNavUsernameButton"));
    let lista = null;
    try {
      const datos = await leerComentarios(comentada), gustos = await gustados(datos.map(({ c }) => c.id)).catch(() => ({}));
      lista = datos.map(({ c, respuesta, a, texto, fecha }) => ({
        id: String(c.id), nombre: c.user?.username || "", perfil: c.user?.permalink ? "/" + c.user.permalink : "", foto: c.user?.avatar_url || "", respuesta, a, texto, mio: perfil !== "/" && perfil === "/" + c.user?.permalink,
        segundo: Number.isFinite(c.timestamp) ? Math.floor(c.timestamp / 1000) : -1, fecha, ...gustos[c.id]
      }));
    } catch { /* la app dice que no se ha podido */ }
    if (ruta === comentada.ruta) avisarApp("comentarios:" + JSON.stringify({ cancion: ruta, total: Math.max(total, lista?.length || 0), lista }));
  }

  // Lo que se hace desde la app. Si mientras tanto ha cambiado la canción, no se hace nada: iría a parar a otra
  const conComentarios = {
    comentar: ({ texto, segundo }) => pedir(direccion(comentada), "POST", { body: texto, timestamp: segundo * 1000 }).then(() => { comentada.total++; }),
    "comentario-borrar": ({ id }) => pedir(`${API}comments/${id}?client_id=${comentada.cliente}`, "DELETE").then(() => { comentada.total--; }),
    "comentario-gusta": ({ id, si }) => graph(...(si
      ? ["UpsertInteraction", "mutation UpsertInteraction($input: InteractionInput!) { upsertInteraction(input: $input) { interactionTypeUrn interactionTypeValueUrn parentUrn targetUrn } }"]
      : ["RemoveInteraction", "mutation RemoveInteraction($input: InteractionInput!) { removeInteraction(input: $input) }"]),
    { input: { ...ME_GUSTA, interactionTypeValueUrn: "sc:interactiontypevalue:like", parentUrn: "soundcloud:tracks:" + comentada.id, targetUrn: "soundcloud:comments:" + id } })
  };
  async function enComentarios(que, datos) {
    let bien = false;
    try { if (datos.cancion === comentada?.ruta) { await conComentarios[que](datos); bien = true; } } catch { /* se avisa abajo */ }
    avisarApp(`hecho:${que} ${bien ? "si" : "no"}`);
    if (!bien || que !== "comentario-gusta") traerComentarios();
  }

  setInterval(async () => {
    const ruta = camino(buscar(".playbackSoundBadge__titleLink", deLaBarra(".playControls__soundBadge") || document.createElement("i")));
    if (ruta === "/" || ruta === conOnda) return;
    conOnda = ruta;
    try {
      const { datos } = comentada = cualEs(ruta, await datosDe(ruta));
      traerComentarios();
      const { samples } = await (await fetch(datos.waveform_url, { credentials: "omit" })).json();
      const tope = Math.max(...samples, 1), trozo = samples.length / BARRAS;
      const alturas = Array.from({ length: BARRAS }, (_, i) => Math.round(Math.max(...samples.slice(Math.floor(i * trozo), Math.ceil((i + 1) * trozo))) / tope * 100));
      avisarApp(`onda:${ruta} ${alturas.join()}`);
    } catch { /* sin onda: la app la dibuja lisa */ }
  }, 500);

  /* ---------- Las listas del coche ---------- */
  // Tus me gusta (los últimos primero), tus playlists y las canciones de una. Solo se leen
  const TOPE_COCHE = 300;
  let cuenta = null;
  async function deTuCuenta(ruta) {
    // Si no hace falta saber quién eres, vale lo que ya se sabe de la canción que suena
    if (!ruta.includes("{yo}") && comentada?.cliente) return pedir(`${API}${ruta}&client_id=${comentada.cliente}`, "GET", undefined, true);
    if (!cuenta) {
      const parte = await datosDe(camino(buscar(".header__userNavUsernameButton")));
      cuenta = { id: parte("user").id, cliente: parte("apiClient").id };
    }
    return pedir(`${API}${ruta.replace("{yo}", cuenta.id)}&client_id=${cuenta.cliente}`, "GET", undefined, true);
  }
  const fichaDe = ({ permalink_url, title, user, artwork_url, tracks, publisher_metadata }) => ({
    ruta: new URL(permalink_url).pathname, titulo: title || "", detalle: publisher_metadata?.artist || user?.username || "",
    foto: (artwork_url || tracks?.find((t) => t.artwork_url)?.artwork_url || user?.avatar_url || "").replace("-large.", "-t300x300.")
  });
  async function listaDelCoche(cual, tope = TOPE_COCHE) {
    if (cual === "/you/likes") {
      const todos = [];
      for (let mas = "users/{yo}/track_likes?limit=100&linked_partitioning=1"; mas;) {
        const { collection, next_href } = await deTuCuenta(mas);
        todos.push(...collection.map((c) => c.track));
        mas = tope > TOPE_COCHE && todos.length < tope && next_href ? next_href.replace(API, "") : ""; // al coche, solo los 100 últimos
      }
      return todos;
    }
    if (cual === "playlists") {
      const { collection } = await deTuCuenta("users/{yo}/playlists/liked_and_owned?limit=100&linked_partitioning=1").catch(() => deTuCuenta("users/{yo}/playlists_without_albums?limit=100"));
      return collection.map((c) => c.playlist || c);
    }
    return enterar(await deTuCuenta("resolve?url=" + encodeURIComponent(location.origin + cual)), tope);
  }
  // De una playlist solo vienen con datos las primeras: las demás se piden de 50 en 50
  async function enterar({ tracks }, tope) {
    const todas = tracks.slice(0, tope);
    const faltan = todas.filter((t) => !t.title).map((t) => t.id), trozos = [];
    for (let i = 0; i < faltan.length; i += 50) trozos.push(deTuCuenta("tracks?ids=" + faltan.slice(i, i + 50).join()));
    const llegadas = new Map((await Promise.all(trozos)).flat().map((t) => [t.id, t]));
    return todas.map((t) => (t.title ? t : llegadas.get(t.id)));
  }
  // deLaQueSuena: los datos de SoundCloud de la canción puesta, también si va por YouTube
  const deLaQueSuena = () => (comentada && sinClave(comentada.ruta) === laQueSuena() ? comentada.datos : null);
  Object.assign(COMUN, { deTuCuenta, listaDelCoche, enterar, deLaQueSuena });
  async function contarAlCoche(cual) {
    const lista = await listaDelCoche(cual).then((l) => l.filter((x) => x?.permalink_url).map(fichaDe)).catch(() => { cuenta = null; return null; });
    avisarApp("coche:" + JSON.stringify({ cual, lista }));
  }

  /* ---------- Buscar ---------- */
  // Lo que va proponiendo SoundCloud al escribir, y los estilos con sus canciones del momento. Lo enseña la app
  let cliente = "";
  const publico = async (ruta) => {
    cliente ||= comentada?.cliente || (await datosDe("/trending-music-us"))("apiClient").id;
    return pedir(`${API}${ruta}${ruta.includes("?") ? "&" : "?"}client_id=${cliente}`);
  };
  async function sugerir(que) {
    const { collection } = await publico("search/queries?limit=9&q=" + encodeURIComponent(que));
    avisarApp("sugerencias:" + JSON.stringify({ que, lista: collection.map((c) => c.output) }));
  }
  async function contarEstilos() {
    const { id } = await publico("resolve?url=https%3A%2F%2Fsoundcloud.com%2Ftrending-music-us");
    const { collection } = await publico(`users/${id}/playlists?limit=40`), usadas = new Set();
    // De cada uno, la portada de una de sus canciones que no salga ya en otro
    avisarApp("estilos:" + JSON.stringify(collection.filter((l) => l.track_count > 5).map((l) => {
      const portadas = (l.tracks || []).map((t) => t.artwork_url).filter(Boolean), foto = portadas.find((p) => !usadas.has(p)) || portadas[0] || l.artwork_url || "";
      usadas.add(foto);
      return { ruta: new URL(l.permalink_url).pathname, titulo: l.title, foto: foto.replace("-large.", "-t300x300.") };
    })));
  }

  /* ---------- Tocar ---------- */
  // En una portada puede haber varias, una encima de otra: vale la que se ve
  function fotoALaVista(foto, { clientX, clientY }) {
    const conFoto = (el) => getComputedStyle(el).backgroundImage.match(/url\("?([^")]+)/)?.[1];
    const vista = document.elementsFromPoint(clientX, clientY).find((el) => foto.contains(el) && conFoto(el) && getComputedStyle(el).opacity > .5) || buscar("[style*='background-image']", foto);
    return vista && conFoto(vista);
  }
  // En cualquier parte de una canción se pone; si es la que suena, se abre en grande. Los clics del script no se tocan.
  window.addEventListener("click", (e) => {
    const { target } = e;
    const grande = target.closest?.(".fullHero")?.contains(target) && target.closest(".sc-button-play, [data-sl-go-lista]");
    if (grande && COMUN.playGrande?.(grande)) return parar(e);
    const tarjeta = target.closest?.(".sc-button-play");
    if (tarjeta && COMUN.playTarjeta?.(tarjeta)) return parar(e);
    if (!e.isTrusted || !target.closest) return;
    const deLista = target.closest(".addToPlaylistItem");
    if (deLista && !target.closest("button")) { parar(e); return buscar(".addToPlaylistButton", deLista)?.click(); }
    // La foto de un perfil o la portada de una lista, en grande: la enseña la app
    const foto = target.closest(".profileHeaderInfo__avatar, .fullHero__artwork"), url = foto && fotoALaVista(foto, e);
    if (url) { parar(e); return avisarApp("foto:" + url.replace(/-(?:t\d+x\d+|large|small|badge|tiny|mini)\.(jpg|png)/, "-t500x500.$1")); }
    const caja = target.closest(CAJA), cancion = caja && cancionDe(caja);
    // En las playlists, tocar el nombre del autor también abre la playlist
    if (caja && !cancion && target.closest(AUTOR) && buscar(TITULO, caja)) { parar(e); return buscar(TITULO, caja).click(); }
    if (!cancion) return;
    if (target.closest(".sc-button-more")) { parar(e); return abrirMenu(caja, cancion); }
    apuntar(caja, cancion);
    if (target.closest("button, input, textarea, .sc-button-play, .waveform")) return;
    const play = buscar(".sc-button-play", caja);
    if (!play) return;
    parar(e);
    if (cancion.corta !== laQueSuena()) return play.click();
    COMUN.tocadaLaMisma?.(caja);
    avisarApp("abrir");
    if (!deLaBarra(".playControls__play")?.classList.contains("playing")) play.click();
  }, true);

  // Con el dedo no hay ratón que pase por encima: así no salen la ficha del artista ni los carteles de los botones
  for (const tipo of ["mouseover", "mouseenter"]) {
    window.addEventListener(tipo, (e) => { if (e.isTrusted && e.target.closest?.(CAJA)) e.stopImmediatePropagation(); }, true);
  }

  // Mantener el dedo encima también abre el menú
  window.addEventListener("contextmenu", (e) => {
    const caja = e.target.closest?.(CAJA), cancion = caja && cancionDe(caja);
    if (cancion) { parar(e); abrirMenu(caja, cancion); }
  }, true);

  /* ---------- El menú de una canción: lo dibuja la app ---------- */
  let elegida = null;
  const enPlaylistTuya = () => {
    const perfil = camino(buscar(".header__userNavUsernameButton"));
    return perfil !== "/" && location.pathname.startsWith(perfil + "/sets/");
  };

  function abrirMenu(caja, cancion) {
    elegida = { caja, ...cancion };
    const autor = buscar(AUTOR, caja), corazon = buscar(".sc-button-like", caja);
    avisarApp("menu:" + JSON.stringify({
      titulo: letras(cancion.titulo) || cancion.titulo.title, artista: letras(autor), autor: autor ? camino(autor.closest("a")) : "", ruta: cancion.ruta,
      gusta: corazon ? (corazon.classList.contains("sc-button-selected") ? "si" : "no") : "",
      siguiente: !!buscar(".sl-next-up, .sc-button-more", caja),
      quitar: enPlaylistTuya() && caja.matches(".trackItem")
    }));
  }

  // Se usan las ventanas de SoundCloud, pero sin que se vean
  const aEscondidas = async (hacer) => {
    document.documentElement.setAttribute("data-sl-discreto", "");
    try { return await hacer(); } finally { setTimeout(() => document.documentElement.removeAttribute("data-sl-discreto"), 400); }
  };
  const cerrarVentana = () => buscar(".modal__closeButton")?.click();

  function ponerDespues({ caja }) {
    const propio = buscar(".sl-next-up", caja);
    if (propio) return propio.click(); // el botón del script, que también sirve para las de YouTube
    return aEscondidas(async () => {
      buscar(".sc-button-more", caja)?.click();
      (await esperar(() => buscar(".moreActions .addToNextUp:not([disabled])"), 15))?.click();
    });
  }

  // La página de canción, que SoundCloud tiene siempre preparada en un marco, sabe pedir la lista de playlists para cualquiera
  async function abrirPlaylists(ruta) {
    const ficha = await fetch("/oembed?format=json&url=" + encodeURIComponent(location.origin + ruta)).then((r) => r.json()).catch(() => null);
    const id = ficha?.html?.match(/tracks(?:%2F|%253A|%3A)(\d+)/i)?.[1];
    const marco = [...document.querySelectorAll("iframe.webiIframe")].find((m) => m.src.includes("webi_embed_id="));
    if (!id || !marco) return false;
    const mensaje = { kind: "open-add-to-playlist", trackUrns: ["soundcloud:tracks:" + id], webiEmbedId: new URL(marco.src).searchParams.get("webi_embed_id") };
    marco.contentWindow.setTimeout(`parent.postMessage(${JSON.stringify(mensaje)}, location.origin)`, 0);
    return !!await esperar(() => buscar(".addToPlaylistTabs"));
  }

  async function quitarDeEsta({ caja, ruta }) {
    const esta = sinClave(location.pathname), nombre = letras(buscar(".fullHero .soundTitle__title"));
    const fila = () => [...document.querySelectorAll(".addToPlaylistItem")].find((f) => sinClave(camino(buscar("a", f))) === esta);
    const quitada = await aEscondidas(async () => {
      if (!await abrirPlaylists(ruta)) return false;
      if (!await esperar(fila, 15)) { // solo carga las primeras: se busca por su nombre
        const filtro = buscar(".addToPlaylistList input");
        if (filtro) { filtro.value = nombre; for (const tipo of ["input", "keyup", "change"]) filtro.dispatchEvent(new Event(tipo, { bubbles: true })); }
        await esperar(fila);
      }
      const puesta = () => fila() && buscar(".addToPlaylistButton.sc-button-selected", fila());
      const boton = await esperar(puesta, 30);
      boton?.click();
      const hecho = !!boton && !!await esperar(() => fila() && !puesta(), 50);
      cerrarVentana();
      return hecho;
    });
    if (quitada) caja.closest("li")?.style.setProperty("display", "none");
    avisarApp(quitada ? "quitada" : "no-se-pudo");
  }

  document.addEventListener("sl-app-orden", async ({ detail }) => {
    const [, que, datos] = detail.match(/^(comentar|comentario-\w+):(.*)$/s) || [];
    if (que) enComentarios(que, JSON.parse(datos));
    else if (detail.startsWith("sugerir:")) sugerir(detail.slice(8)).catch(() => {});
    else if (detail.startsWith("estilos:")) contarEstilos().catch(() => {});
    else if (detail.startsWith("coche:")) contarAlCoche(detail.slice(6));
    else if (detail === "comentarios") traerComentarios();
    else if (detail === "menu-gusta") buscar(".sc-button-like", elegida?.caja)?.click();
    else if (detail === "menu-siguiente") ponerDespues(elegida);
    else if (detail === "menu-quitar") quitarDeEsta(elegida);
    else if (detail.startsWith("playlists:")) { if (!await abrirPlaylists(detail.slice(10))) avisarApp("no-se-pudo"); }
    else if (detail === "cerrar-ventana") cerrarVentana();
    else if (detail.startsWith("idioma:")) {
      const cual = detail.slice(7), tope = new Promise((listo) => setTimeout(listo, 8000)); // sin red no se espera para siempre
      await Promise.race([COMUN.guardarIdioma?.(cual), tope]).catch(() => avisarApp("no-se-pudo"));
      document.cookie = `sclocale=${cual}; domain=soundcloud.com; path=/; max-age=31536000; secure; samesite=lax`;
      location.reload();
    }
  });
}
