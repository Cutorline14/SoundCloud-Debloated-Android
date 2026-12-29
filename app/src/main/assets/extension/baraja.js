/* ---------- Aleatorio de verdad, dentro de la lista ---------- */
// SoundCloud baraja solo su cola, y en ella no están las Go+: en una playlist con muchas se quedaba sin canciones enseguida
// y ponía recomendaciones. Con el aleatorio encendido, el orden lo lleva la app: la lista entera, normales y Go+ juntas, sin
// repetir ninguna. Al acabarse, con «repetir la lista» se vuelve a barajar; si no, sigue con canciones parecidas.
//
// fondo.js mete este archivo al final del script, dentro de él, porque usa y sustituye algunas de sus funciones. Si una
// versión nueva del script las cambia de nombre, esto no se pone en marcha y queda el aleatorio de siempre.
if (!EN_MARCO) (() => {
  const LARGA = 500, avisar = (texto) => document.dispatchEvent(new CustomEvent("sl-app-avisa", { detail: "baraja:" + texto }));
  try {
    if ([deLista, normalTras, seguir, volverAtras, lugarDe, laQueSuena, ponerYoutube, cerrarYoutube, cambiarYCerrar, cambiaSoundCloud, guardarLista, buscarVideos, irA].some((f) => typeof f !== "function") || !Array.isArray(lista.pistas) || !Array.isArray(cola)) throw 0;
  } catch { return avisar("no encaja con este script"); }

  /* El gestor de la cola de SoundCloud, que está entre sus módulos */
  let pm = null, Sonido = null, siguienteSuya = null;
  function buscarGestor() {
    if (pm || !window.webpackJsonp) return !!pm;
    let pedirModulo = null;
    const id = "sl-app-" + Date.now();
    window.webpackJsonp.push([[id], { [id]: (m, e, r) => { pedirModulo = r; } }, [[id]]]);
    for (const { exports: e } of Object.values(pedirModulo?.c || {})) {
      if (["toggleShuffle", "playNext", "playPrev", "setCurrentItem", "getQueueState"].every((n) => typeof e?.[n] === "function")) pm = e;
      const clase = e?.default || e;
      if (typeof clase === "function" && clase.prototype?.resource_type === "sound") Sonido = clase;
    }
    if (!pm || !Sonido) return !!(pm = null);
    const { playNext, playPrev } = pm;
    siguienteSuya = (como) => playNext.call(pm, como);
    // Por aquí pasan el botón, el final de cada canción y las que no se pueden poner
    pm.playNext = function (como = {}) {
      // Con una de YouTube puesta, SoundCloud no pinta nada: a veces avisa dos veces de que se acabó la suya
      if (yt && Date.now() - dada > 700 && manda()) return;
      if (!dentro() || (repite() === "one" && !como.userInitiated) || !pasar(1)) playNext.call(pm, como);
    };
    pm.playPrev = function (como = {}) {
      if (!dentro() || pm.getCurrentSound()?.currentTime() > 5000 || !pasar(-1)) playPrev.call(pm, como);
    };
    return true;
  }

  const encendido = () => !!uno(BARAJAR), repite = () => pm.getQueueState().repeatMode;
  const rutaDeSonido = (sonido) => soloRuta(sonido?.get("permalink_url"));

  /* La baraja: { ruta, pistas: url → pista, orden: [url], va: por dónde, otras: si ya son recomendaciones } */
  let baraja = null;
  const datos = new Map(); // url → lo que dice SoundCloud de ella. Aparte, porque el script guarda sus pistas en la memoria del navegador
  const mezclar = (cosas) => { for (let i = cosas.length; i > 1;) { const j = alAzar(i--); [cosas[i], cosas[j]] = [cosas[j], cosas[i]]; } return cosas; };
  const sirve = (pista) => !!pista.url && !!pista.titulo && (!pista.go || activa("youtube"));
  // Lo que has añadido tú a «A continuación» también cuenta como dentro: al acabar se sigue con la baraja
  const anadida = () => !!yt?.deCola || (!yt && !!pm?.getCurrentQueueItem()?.explicit);
  const manda = () => !!pm && encendido() && !!baraja && (anadida() || baraja.pistas.has(laQueSuena())); // lo mismo, sin repasar la lista
  const dentro = () => !!pm && encendido() && ponerAlDia();

  // En qué playlist está SoundCloud. El script lo apunta al tocar una canción de una lista, pero no si le das al play grande
  // o la pones desde Inicio
  function playlistDeSoundCloud() {
    const modelo = !yt && pm.getCurrentQueueItem()?.originalModel;
    return modelo?.resource_type === "playlist" ? soloRuta(modelo.get("permalink_url")) : "";
  }
  const sinClave = (ruta) => ruta.replace(/\/s-[^/]+$/, "");

  let vista = { url: "", desde: 0 }; // la que se ve sonar, y desde cuándo
  function ponerAlDia() {
    const actual = laQueSuena(), enLista = lugarDe(actual) >= 0, ahora = Date.now();
    if (actual !== vista.url) vista = { url: actual, desde: ahora };
    // Al cambiar de canción, o si se vuelve a intentar un vídeo, asoma un momento otra: no cuenta hasta que lleva un poco
    if (baraja && (ahora - vista.desde < 1500 || document.documentElement.hasAttribute("data-sl-reintento"))) return true;
    if (!actual) return false;
    const ruta = playlistDeSoundCloud() || (enLista ? lista.ruta : ""), mismaLista = baraja && (!enLista || lista.ruta === baraja.elegida);
    if (baraja && (anadida() || (baraja.pistas.has(actual) && mismaLista && (baraja.otras ? !enLista : !ruta || yt || sinClave(ruta) === sinClave(baraja.ruta))))) {
      if (lista.sitio?.isConnected) guardarLista(lista.sitio);
      if (baraja.ruta === lista.ruta && !baraja.otras) meter(lista.pistas);
      // Has elegido una que aún no tocaba: pasa a ser esta, y las que se ha saltado siguen pendientes
      const lugar = baraja.orden.indexOf(actual);
      if (lugar > baraja.va) { baraja.orden.splice(lugar, 1); baraja.orden.splice(++baraja.va, 0, actual); }
      return true;
    }
    if (!ruta) return !!(baraja = null);
    baraja = { ruta, elegida: lista.ruta, pistas: new Map(), orden: [], va: 0, otras: false, completa: null };
    const sonido = pm.getCurrentSound();
    meter([enLista ? lista.pistas[lugarDe(actual)] : { titulo: sonido.get("title"), artista: sonido.get("user")?.username || "", url: actual, urlArtista: "", portada: "", duracion: 0, go: false }]);
    if (ruta === lista.ruta) meter(lista.pistas);
    avisar(`nueva, ${baraja.orden.length} de ${ruta}`);
    const esta = baraja;
    esta.completa = completar(esta).finally(() => { esta.completa = null; });
    return true;
  }

  // Las nuevas caen al azar entre las que faltan por sonar
  function meter(pistas) {
    const nuevas = mezclar(pistas.filter((p) => sirve(p) && !baraja.pistas.has(p.url)));
    for (const pista of nuevas) {
      baraja.pistas.set(pista.url, pista);
      const desde = Math.min(baraja.va + 1, baraja.orden.length);
      baraja.orden.splice(desde + alAzar(baraja.orden.length - desde + 1), 0, pista.url);
    }
  }

  // La página solo tiene cargadas las primeras: las demás se le piden a SoundCloud
  const dePista = (t) => ({
    titulo: t.title, artista: t.publisher_metadata?.artist || t.user?.username || "", url: soloRuta(t.permalink_url), urlArtista: soloRuta(t.user?.permalink_url),
    portada: t.artwork_url ? `url("${t.artwork_url.replace("-large.", "-t500x500.")}")` : "", duracion: Math.round((t.full_duration || t.duration || 0) / 1000),
    go: t.policy === "SNIP", apagada: t.policy === "SNIP"
  });
  const deSoundCloud = (pistas) => pistas.filter((t) => t?.permalink_url && t.policy !== "BLOCK").map((t) => {
    const pista = dePista(t);
    datos.set(pista.url, t);
    return pista;
  });
  async function completar(esta) {
    if (!/\/sets\/|^\/you\/likes$/.test(esta.ruta)) return;
    try {
      const todas = deSoundCloud(await COMUN.listaDelCoche(esta.ruta, LARGA));
      if (baraja !== esta || esta.otras) return;
      meter(todas);
      avisar(`${esta.orden.length} canciones de ${esta.ruta}`);
    } catch { /* se sigue con las que hay en la página */ }
  }

  /* Cuando se acaba: canciones parecidas a la que suena, que no sean de la lista */
  let buscandoOtras = false;
  async function traerOtras() {
    if (buscandoOtras || !baraja || baraja.siguen?.length) return;
    buscandoOtras = true;
    const esta = baraja;
    try {
      const { id } = await datosDe(esta.orden[esta.va]);
      const { collection } = await COMUN.deTuCuenta(`tracks/${id}/related?limit=30`);
      esta.siguen = deSoundCloud(collection).filter((p) => sirve(p) && !esta.pistas.has(p.url));
    } catch { /* al acabar seguirá SoundCloud */ }
    buscandoOtras = false;
  }
  async function datosDe(url) {
    if (!datos.has(url)) datos.set(url, await COMUN.deTuCuenta("resolve?url=" + encodeURIComponent(location.origin + url)));
    return datos.get(url);
  }

  /* Pasar de canción. Devuelve si se encarga la baraja */
  let seguidas = 0, ultimoPaso = 0, dada = 0; // dada: cuándo se le pidió a SoundCloud que pusiera una
  function pasar(sentido) {
    // Si ninguna se deja poner, no se da vueltas sin parar
    seguidas = Date.now() - ultimoPaso < 400 ? seguidas + 1 : 0;
    ultimoPaso = Date.now();
    if (seguidas > 25) return false;
    if (sentido < 0) {
      if (anadida()) return poner(baraja.orden[baraja.va]);
      return baraja.va > 0 ? poner(baraja.orden[--baraja.va]) : (yt ? irA(yt.inicio) : pm.getCurrentSound()?.seek(0), true);
    }
    const tuya = pm.getQueue().at(pm.getQueueState().currentIndex + 1);
    if (tuya?.explicit && !tuya.deLaBaraja) return ponerElemento(tuya); // la has añadido tú a «A continuación»
    if (baraja.va + 1 >= baraja.orden.length && baraja.completa) { // aún está llegando la lista entera
      const esta = baraja;
      esta.completa.then(() => { if (baraja === esta && !pasar(1)) siguienteSuya({ userInitiated: true }); });
      return true;
    }
    if (baraja.va + 1 >= baraja.orden.length) {
      if (!baraja.otras && repite() === "all") {
        const ultima = baraja.orden[baraja.va];
        mezclar(baraja.orden);
        if (baraja.orden.length > 1 && baraja.orden[0] === ultima) baraja.orden.push(baraja.orden.shift()); // que no salga dos veces seguidas
        baraja.va = -1;
      } else {
        const { siguen } = baraja;
        if (!siguen?.length) return false;
        baraja.otras = true;
        baraja.siguen = null;
        for (const pista of siguen) { baraja.pistas.set(pista.url, pista); baraja.orden.push(pista.url); }
      }
    }
    return poner(baraja.orden[++baraja.va]);
  }

  function poner(url) {
    const pista = baraja.pistas.get(url);
    ultimoClic = { sentido: 1, cuando: 0 };
    if (pista.go) {
      pm.pauseCurrent();
      return ponerYoutube(pista, lugarDe(url)) !== false;
    }
    const enCola = pm.getQueue().find((x) => rutaDeSonido(x.sound) === url);
    if (enCola) return ponerElemento(enCola, url);
    const esta = baraja, crear = (dato) => {
      const sonido = new Sonido(dato), elemento = pm.createExplicitQueueItem(sonido, sonido);
      elemento.deLaBaraja = true;
      pm.getQueue().add(elemento, { at: pm.getQueueState().currentIndex + 1 });
      ponerElemento(elemento, url);
    };
    if (datos.has(url)) crear(datos.get(url));
    else datosDe(url).then((dato) => { if (baraja === esta && esta.orden[esta.va] === url) crear(dato); }).catch(() => pasar(1));
    return true;
  }

  function ponerElemento(elemento, url) {
    if (url && lugarDe(url) >= 0) ancla = url;
    const dar = () => { dada = Date.now(); cambiaSoundCloud(); pm.setCurrentItem(elemento, { userInitiated: true, seek: 0 }); };
    if (!yt) dar();
    else if (pm.getCurrentQueueItem() === elemento) { cerrarYoutube(); dar(); }
    else cambiarYCerrar(dar);
    return true;
  }

  /* Lo que cambia en el script mientras manda la baraja */
  const suyas = { deLista, normalTras, seguir, volverAtras };
  deLista = (base) => manda() ? [] : suyas.deLista(base);
  normalTras = (lugar) => manda() ? "" : suyas.normalTras(lugar);
  seguir = () => { if (cola.some((p) => !p.tras) || !dentro() || !pasar(1)) suyas.seguir(); };
  volverAtras = () => { if (yt.deCola || !dentro() || !pasar(-1)) suyas.volverAtras(); };

  /* De qué playlist sale lo que suena, para el botón que lleva a ella. puente.js lo lee de la página */
  const nombres = new Map(); // playlist → su nombre
  function apuntarLista() {
    const actual = laQueSuena(), modelo = !yt && pm.getCurrentQueueItem()?.originalModel;
    const suya = /playlist/.test(modelo?.resource_type) && modelo.get("permalink_url") ? soloRuta(modelo.get("permalink_url")) : "";
    let ruta = !actual ? "" : manda() ? (baraja.otras ? "" : baraja.ruta) : suya || (lugarDe(actual) >= 0 ? lista.ruta : "");
    if (!/\/sets\/|^\/you\/likes$/.test(ruta)) ruta = "";
    const cual = sinClave(ruta);
    if (suya) nombres.set(sinClave(suya), modelo.get("title"));
    else if (ruta.includes("/sets/") && !nombres.has(cual)) {
      const aqui = sinClave(location.pathname) === cual && uno(".fullHero .soundTitle__title")?.textContent.trim();
      nombres.set(cual, aqui || "");
      if (!aqui) COMUN.deTuCuenta("resolve?url=" + encodeURIComponent(location.origin + ruta)).then(({ title }) => nombres.set(cual, title)).catch(() => {});
    }
    const texto = ruta ? JSON.stringify({ ruta, nombre: nombres.get(cual) || "" }) : "";
    if (RAIZ.dataset.slLista !== texto) RAIZ.dataset.slLista = texto;
  }

  setInterval(() => {
    if (!buscarGestor()) return;
    apuntarLista();
    if (!encendido()) return void (baraja = null); // al volver a encenderlo se baraja de nuevo
    if (!dentro()) return;
    // SoundCloud apaga su botón de siguiente cuando se le acaba la cola, y aún quedan canciones
    const boton = uno(".playControls__next:not(.sl-yt)");
    if (boton?.disabled) { boton.disabled = false; boton.classList.remove("disabled", "m-disabled"); }
    if (baraja.va + 3 > baraja.orden.length && repite() !== "all") traerOtras();
    // La próxima de YouTube se deja buscada, para que empiece enseguida
    const proxima = baraja.pistas.get(baraja.orden[baraja.va + 1]);
    if (proxima?.go && baraja.buscada !== proxima.url) { baraja.buscada = proxima.url; buscarVideos(proxima); }
  }, 500);
})();
