/* ---------- El orden de las canciones: aleatorio, «A continuación» y el corazón de las de YouTube ---------- */
// SoundCloud baraja solo su cola, y en ella no están las Go+: en una playlist con muchas se quedaba sin canciones enseguida
// y ponía recomendaciones. Con el aleatorio encendido, el orden lo lleva la app: la lista entera, normales y Go+ juntas, sin
// repetir ninguna. Al acabarse, con «repetir la lista» se vuelve a barajar; si no, sigue con canciones parecidas.
//
// Sin aleatorio pasa algo parecido: el script solo pone las Go+ que la página de la playlist había llegado a cargar, y las demás
// se las saltaba. Por eso en una playlist o en tus Me gusta el orden también lo lleva la app, con la lista entera, y es el
// mismo que se ve y se cambia en «A continuación». Y una canción suelta, como las de Inicio, llega sin nada detrás: se sigue
// con las que SoundCloud recomienda a partir de ella.
//
// fondo.js mete este archivo al final del script, dentro de él, porque usa y sustituye algunas de sus funciones. Si una
// versión nueva del script las cambia de nombre, esto no se pone en marcha y queda el aleatorio de siempre.
if (!EN_MARCO) (() => {
  const LARGA = 500, avisar = (texto) => avisarApp("baraja:" + texto);
  try {
    if ([deLista, normalTras, seguir, volverAtras, lugarDe, laQueSuena, ponerYoutube, cerrarYoutube, cambiarYCerrar, cambiaSoundCloud, guardarLista, buscarVideos, irA].some((f) => typeof f !== "function") || !Array.isArray(lista.pistas) || !Array.isArray(cola)) throw 0;
  } catch { return avisar("no encaja con este script"); }

  /* El gestor de la cola de SoundCloud, que está entre sus módulos */
  let pm = null, Sonido = null, siguienteSuya = null;
  let acciones = null, MeGusta = null, sesion = null; // para el corazón: lo que hace SoundCloud al darlo, las que te gustan y tu cuenta
  function buscarGestor() {
    if (pm || !window.webpackJsonp) return !!pm;
    let pedirModulo = null;
    const id = "sl-app-" + Date.now();
    window.webpackJsonp.push([[id], { [id]: (m, e, r) => { pedirModulo = r; } }, [[id]]]);
    for (const { exports: e } of Object.values(pedirModulo?.c || {})) {
      if (["toggleShuffle", "playNext", "playPrev", "setCurrentItem", "getQueueState"].every((n) => typeof e?.[n] === "function")) pm = e;
      if (["like", "follow", "repost"].every((n) => typeof e?.[n] === "function")) acciones = e;
      if (["isLoggedIn", "currentUserId"].every((n) => typeof e?.[n] === "function")) sesion = e;
      const clase = e?.default || e;
      if (typeof clase === "function" && clase.prototype?.readEndpoint === "soundLikesIds") MeGusta = clase;
      if (typeof clase === "function" && clase.prototype?.resource_type === "sound") Sonido = clase;
    }
    if (!pm || !Sonido) return !!(pm = null);
    const { playNext, playPrev } = pm;
    siguienteSuya = (como) => playNext.call(pm, como);
    // Por aquí pasan el botón, el final de cada canción y las que no se pueden poner
    pm.playNext = function (como = {}) {
      // Con una de YouTube puesta, SoundCloud no pinta nada: a veces avisa dos veces de que se acabó la suya
      if (yt && Date.now() - dada > 700 && manda()) return;
      const laSuya = () => playNext.call(pm, como), desde = laQueSuena();
      if (repite() === "one" && !como.userInitiated) return void laSuya();
      if (yaDentro()) return void (pasar(1) || laSuya());
      // Si aún está llegando la playlist se espera un momento: puede tocar una Go+, y SoundCloud se la saltaría
      const falta = porLlegar();
      if (!falta) return void (seguirSuelta() || laSuya());
      if (esperandola) return;
      esperandola = true;
      falta.then(() => { esperandola = false; if (laQueSuena() === desde && !(yaDentro() && pasar(1))) laSuya(); });
    };
    pm.playPrev = function (como = {}) {
      if (!yaDentro() || pm.getCurrentSound()?.currentTime() > 5000 || !pasar(-1)) playPrev.call(pm, como);
    };
    return true;
  }

  const encendido = () => !!uno(BARAJAR), repite = () => pm.getQueueState().repeatMode;
  const rutaDeSonido = (sonido) => soloRuta(sonido?.get("permalink_url"));

  /* La baraja: { ruta, pistas: url → pista, orden: [url], va: por dónde, otras: si ya son recomendaciones,
     fija: en orden, el de la playlist o el tuyo de «A continuación», no uno al azar } */
  let baraja = null;
  const datos = new Map(); // url → lo que dice SoundCloud de ella. Aparte, porque el script guarda sus pistas en la memoria del navegador
  const mezclar = (cosas) => { for (let i = cosas.length; i > 1;) { const j = alAzar(i--); [cosas[i], cosas[j]] = [cosas[j], cosas[i]]; } return cosas; };
  const sirve = (pista) => !!pista.url && !!pista.titulo && (!pista.go || activa("youtube"));
  // Lo que has añadido tú a «A continuación» también cuenta como dentro: al acabar se sigue con la baraja
  const anadida = () => !!yt?.deCola || (!yt && !!pm?.getCurrentQueueItem()?.explicit);
  const llevaElOrden = () => encendido() || !!baraja?.fija;
  const deFuera = () => (yt ? !!yt.deCola : !!pm.getCurrentQueueItem()?.explicit && !pm.getCurrentQueueItem().deLaBaraja); // añadida por ti, y no de la baraja
  const manda = () => !!pm && llevaElOrden() && !!baraja && (anadida() || baraja.pistas.has(laQueSuena())); // lo mismo, sin repasar la lista
  const dentro = () => !!pm && llevaElOrden() && ponerAlDia();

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
    if (baraja && ((ahora - vista.desde < 1500 && (!baraja.fija || ahora - ultimoPaso < 3000)) || document.documentElement.hasAttribute("data-sl-reintento"))) return true;
    if (!actual) return false;
    // Si eliges otra canción por ahí, el orden se hace de nuevo desde ella. Al pasar de una a otra, la de antes tarda en irse
    if (baraja?.fija) return actual === baraja.orden[baraja.va] || deFuera() || (actual === dejada && ahora - ultimoPaso < 6000) || !!(baraja = null);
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
    portada: t.artwork_url || t.user?.avatar_url ? `url("${(t.artwork_url || t.user.avatar_url).replace("-large.", "-t500x500.")}")` : "", duracion: Math.round((t.full_duration || t.duration || 0) / 1000),
    go: t.policy === "SNIP", apagada: t.policy === "SNIP"
  });
  const deSoundCloud = (pistas) => pistas.filter((t) => t?.permalink_url && t.policy !== "BLOCK").map((t) => {
    const pista = dePista(t);
    datos.set(pista.url, t);
    return pista;
  });
  const conNombre = (ruta) => /\/sets\/|^\/you\/likes$/.test(ruta); // las que se le pueden pedir enteras a SoundCloud
  const enteras = new Map(); // playlist → todas sus canciones, en su orden
  const pedidas = new Map(); // playlist → { cuando, llegando: la petición, hasta que termina }
  async function traerEntera(ruta) {
    const todas = deSoundCloud(await COMUN.listaDelCoche(ruta, LARGA));
    enteras.set(sinClave(ruta), todas);
    return todas;
  }
  // La vuelve a pedir si han pasado unos minutos, por si has añadido algo; si falla, enseguida
  function tenerEntera(ruta) {
    const cual = sinClave(ruta), antes = pedidas.get(cual);
    if (antes && (antes.llegando || Date.now() - antes.cuando < (enteras.has(cual) ? 300000 : 15000))) return;
    const esta = { cuando: Date.now() };
    pedidas.set(cual, esta);
    esta.llegando = traerEntera(ruta).catch(() => {}).then(() => { esta.llegando = null; });
  }
  // Sin aleatorio: se coge la playlist en su orden, desde la que suena
  function asumir() {
    const ruta = deQueLista();
    if (!ruta) return;
    tenerEntera(ruta);
    if (enteras.get(sinClave(ruta))?.some((p) => p.url === laQueSuena())) quedarmela(ruta);
  }
  const yaDentro = () => { if (dentro()) return true; if (pm && !encendido() && !baraja) asumir(); return !!baraja; };
  /* Una canción suelta */
  // Si no queda ninguna detrás, ni en SoundCloud ni en la lista de la que ha salido
  function sola() {
    const actual = laQueSuena(), ruta = deQueLista(), pedida = pedidas.get(sinClave(ruta));
    if (!actual || cola.length || (ruta && !encendido() && (!pedida || pedida.llegando))) return false; // la playlist aún puede llegar
    if (yt) return !yt.espera && !deLista(ancla).length && !normalTras(lugarDe(actual));
    const faltan = pm.getQueue().length - 1 - pm.getQueueState().currentIndex;
    return faltan <= 0 && !deLista(actual).length;
  }
  // Desde aquí también lleva el orden la app. Con «repetir» puesto se queda dando vueltas a lo que hay
  function recomendar() {
    const actual = laQueSuena(), antes = yt ? [] : pm.getQueue().slice(0, Math.max(pm.getQueueState().currentIndex, 0)).map((x) => deSonido(x.sound)).filter((p) => p.url !== actual);
    const pistas = new Map([...antes, yt ? yt.pista : deSonido(pm.getCurrentSound())].map((p) => [p.url, p]));
    baraja = { fija: !encendido(), ruta: "", elegida: lista.ruta, pistas, orden: [...pistas.keys()], va: pistas.size - 1, otras: repite() !== "all", completa: null };
    traerOtras();
  }
  const tieneMas = () => !yt && !!pm.hasMoreAhead?.(); // SoundCloud sabe seguir él, pero no las trae hasta que hacen falta
  const seguirSuelta = () => { if (baraja || !sola() || tieneMas()) return false; recomendar(); return pasar(1); };
  let solaDesde = 0;
  let esperandola = false;
  function porLlegar() {
    const llegando = !encendido() && pedidas.get(sinClave(deQueLista()))?.llegando;
    return llegando && Promise.race([llegando, new Promise((sigue) => setTimeout(sigue, 5000))]);
  }
  async function completar(esta) {
    if (!conNombre(esta.ruta)) return;
    try {
      const todas = await traerEntera(esta.ruta);
      if (baraja !== esta || esta.otras) return;
      meter(todas);
      avisar(`${esta.orden.length} canciones de ${esta.ruta}`);
    } catch { /* se sigue con las que hay en la página */ }
  }

  /* Cuando se acaba: canciones parecidas a la que suena, que no sean de la lista */
  function traerOtras() {
    if (!baraja || baraja.trayendo || baraja.siguen?.length || Date.now() < (baraja.otraVez || 0)) return;
    const esta = baraja;
    esta.trayendo = (async () => {
      // De la que suena; si ya han salido todas las suyas, de la última o de la primera
      for (const url of new Set([esta.orden[esta.va], esta.orden.at(-1), esta.orden[0]])) try {
        const { id } = await datosDe(url), { collection } = await COMUN.deTuCuenta(`tracks/${id}/related?limit=30`);
        const nuevas = deSoundCloud(collection).filter((p) => sirve(p) && !esta.pistas.has(p.url));
        if (!nuevas.length) continue;
        if (!esta.otras) return void (esta.siguen = nuevas);
        for (const pista of nuevas) { esta.pistas.set(pista.url, pista); esta.orden.push(pista.url); }
        return;
      } catch { /* se prueba con otra */ }
      esta.otraVez = Date.now() + 5000;
    })().finally(() => { esta.trayendo = null; });
  }
  async function datosDe(url) {
    if (!datos.has(url)) datos.set(url, await COMUN.deTuCuenta("resolve?url=" + encodeURIComponent(location.origin + url)));
    return datos.get(url);
  }

  /* Pasar de canción. Devuelve si se encarga la baraja */
  let seguidas = 0, ultimoPaso = 0, dejada = "", dada = 0; // dejada: la que sonaba al pasar; dada: cuándo se le pidió a SoundCloud que pusiera una
  function pasar(sentido) {
    // Si ninguna se deja poner, no se da vueltas sin parar
    seguidas = Date.now() - ultimoPaso < 400 ? seguidas + 1 : 0;
    ultimoPaso = Date.now();
    dejada = laQueSuena();
    if (seguidas > 25) return false;
    if (sentido < 0) {
      if (deFuera()) return poner(baraja.orden[baraja.va]);
      return baraja.va > 0 ? poner(baraja.orden[--baraja.va]) : (yt ? irA(yt.inicio) : pm.getCurrentSound()?.seek(0), true);
    }
    const go = cola.findIndex((p) => !p.tras); // una Go+ que has añadido tú
    if (go >= 0) { pm.pauseCurrent(); return ponerYoutube(cola.splice(go, 1)[0], -1, "", { deCola: true }) !== false; }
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
        if (!baraja.fija) mezclar(baraja.orden);
        if (!baraja.fija && baraja.orden.length > 1 && baraja.orden[0] === ultima) baraja.orden.push(baraja.orden.shift()); // que no salga dos veces seguidas
        baraja.va = -1;
      } else {
        const { siguen } = baraja, esta = baraja, { va } = baraja;
        if (!siguen?.length) {
          traerOtras();
          if (!esta.trayendo) return false;
          esta.trayendo.then(() => { if (baraja === esta && esta.va === va && !pasar(1)) { if (yt) suyas.seguir(); else siguienteSuya({ userInitiated: true }); } });
          return true;
        }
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
  seguir = () => { if (cola.some((p) => !p.tras) || !((yaDentro() && pasar(1)) || seguirSuelta())) suyas.seguir(); };
  volverAtras = () => { if (yt.deCola || !yaDentro() || !pasar(-1)) suyas.volverAtras(); };

  /* De qué playlist sale lo que suena, para el botón que lleva a ella. puente.js lo lee de la página */
  const nombres = new Map(); // playlist → su nombre
  function deQueLista() {
    const actual = laQueSuena(), modelo = !yt && pm.getCurrentQueueItem()?.originalModel;
    const suya = /playlist/.test(modelo?.resource_type) && modelo.get("permalink_url") ? soloRuta(modelo.get("permalink_url")) : "";
    if (suya) nombres.set(sinClave(suya), modelo.get("title"));
    const ruta = !actual ? "" : manda() ? (baraja.otras ? "" : baraja.ruta) : suya || (lugarDe(actual) >= 0 ? lista.ruta : "");
    return conNombre(ruta) ? ruta : "";
  }
  function apuntarLista() {
    const ruta = deQueLista(), cual = sinClave(ruta);
    if (ruta.includes("/sets/") && !nombres.has(cual)) {
      const aqui = sinClave(location.pathname) === cual && uno(".fullHero .soundTitle__title")?.textContent.trim();
      nombres.set(cual, aqui || "");
      if (!aqui) COMUN.deTuCuenta("resolve?url=" + encodeURIComponent(location.origin + ruta)).then(({ title }) => nombres.set(cual, title)).catch(() => {});
    }
    const texto = ruta ? JSON.stringify({ ruta, nombre: nombres.get(cual) || "" }) : "";
    if (RAIZ.dataset.slLista !== texto) RAIZ.dataset.slLista = texto;
  }

  /* «A continuación», como en la app de SoundCloud: la enseña la app, y aquí se sabe qué toca y se cambia */
  // Las portadas de los lados, para verlas al deslizar. Las lee puente.js
  function apuntarLados() {
    const portada = (lugar) => baraja.pistas.get(baraja.orden[lugar])?.portada || "";
    const texto = manda() && !deFuera() ? JSON.stringify({ de: laQueSuena(), antes: portada(baraja.va - 1), despues: portada(baraja.va + 1) }) : "";
    if (RAIZ.dataset.slLados !== texto) RAIZ.dataset.slLados = texto;
  }
  const deSonido = (sonido) => dePista(Object.fromEntries(["title", "publisher_metadata", "user", "permalink_url", "artwork_url", "full_duration", "duration", "policy"].map((dato) => [dato, sonido.get(dato)])));
  // Las de antes, para poder volver, y las que quedan: primero lo que has añadido tú y después la lista
  function queToca(ruta = deQueLista()) {
    const actual = laQueSuena(), enCola = pm.getQueue(), va = pm.getQueueState().currentIndex;
    // Con una de YouTube, a veces SoundCloud ya tiene puesta y en pausa la que va detrás
    const faltan = enCola.slice(va + (yt?.espera ? 0 : 1)), tuyas = [...cola.filter((p) => !p.tras), ...faltan.filter((x) => x.explicit && !x.deLaBaraja).map((x) => deSonido(x.sound))];
    let antes, resto;
    if (manda()) [antes, resto] = [baraja.orden.slice(0, baraja.va), baraja.orden.slice(baraja.va + 1)].map((urls) => urls.map((url) => baraja.pistas.get(url)));
    else {
      const todas = (!encendido() && ruta && enteras.get(sinClave(ruta))) || [], sitio = (url) => todas.findIndex((p) => p.url === url);
      const lugar = sitio(actual) >= 0 ? sitio(actual) : sitio(ancla);
      const conLasGo = (x) => { const pista = deSonido(x.sound); return [pista, ...cola.filter((p) => p.tras === pista.url), ...deLista(pista.url)]; };
      if (lugar >= 0) { antes = todas.slice(0, lugar); resto = todas.slice(lugar + 1); }
      else { antes = enCola.slice(0, Math.max(va, 0)).map((x) => deSonido(x.sound)); resto = [...deLista(ancla), ...faltan.filter((x) => !x.explicit).flatMap(conLasGo)]; }
    }
    const vistas = new Set([actual]), sinRepetir = (pistas) => pistas.filter((p) => p && sirve(p) && !vistas.has(p.url) && vistas.add(p.url));
    const quedan = sinRepetir([...tuyas, ...resto]);
    return { antes: sinRepetir(antes), quedan };
  }
  // A partir de aquí el orden lo lleva la app, con todo lo que se ve en la pantalla
  function quedarmela(ruta) {
    const { antes, quedan } = queToca(ruta), actual = laQueSuena();
    if (!manda()) {
      baraja = { fija: true, ruta: ruta || deQueLista(), elegida: lista.ruta, pistas: new Map(), orden: [...antes.map((p) => p.url), actual], va: antes.length, otras: false, completa: null };
      for (const pista of [...antes, yt ? yt.pista : deSonido(pm.getCurrentSound())]) baraja.pistas.set(pista.url, pista);
    }
    for (const elemento of pm.getQueue().slice(pm.getQueueState().currentIndex + 1)) if (elemento.explicit) elemento.deLaBaraja = true;
    cola.length = 0;
    for (const pista of quedan) baraja.pistas.set(pista.url, pista);
    const urls = quedan.map((p) => p.url), sonadas = baraja.orden.slice(0, baraja.va + 1).filter((url) => !urls.includes(url));
    baraja.orden = [...sonadas, ...urls];
    baraja.va = sonadas.length - 1;
    baraja.siguen = null;
  }
  const quitarDelOrden = (url) => { const lugar = baraja.orden.indexOf(url, baraja.va + 1); if (lugar > 0) baraja.orden.splice(lugar, 1); return lugar > 0; };
  const enLaCola = {
    mirar(si) { mirando = si === "si"; contada = ""; },
    poner(url) { // las que se salta se dan por pasadas
      const lugar = baraja.orden.indexOf(url, baraja.va + 1);
      if (lugar < 0) return;
      baraja.va = lugar;
      ultimoPaso = Date.now();
      dejada = laQueSuena();
      poner(url);
    },
    quitar: quitarDelOrden,
    mover(datos) { // «canción detrás-de-cuál»; sin la segunda, la primera
      const [url, tras] = datos.split(" ");
      if (quitarDelOrden(url)) baraja.orden.splice((tras ? baraja.orden.indexOf(tras, baraja.va + 1) : baraja.va) + 1 || baraja.va + 1, 0, url);
    }
  };
  let mirando = false, contada = "";
  function contarCola() {
    if (!mirando) return;
    const texto = JSON.stringify(queToca().quedan.map(({ url, titulo, artista, portada }) => ({ url, titulo, artista, foto: (portada?.match(/url\("?([^")]+)/)?.[1] || "").replace(/-(?:t\d+x\d+|large|small|badge|tiny|mini)\.(jpg|png)/, "-t120x120.$1") })));
    if (texto !== contada) avisarApp("cola:" + (contada = texto));
  }

  /* El corazón de las que suenan por YouTube: SoundCloud no lo pinta, pero la canción es suya y se le puede dar igual */
  let gustadas = null, otraVez = 0; // cuándo se puede volver a preguntar, si ha fallado
  function apuntarGusta() {
    const datos = yt && acciones && MeGusta && sesion?.isLoggedIn() && COMUN.deLaQueSuena();
    if (datos && !gustadas && Date.now() > otraVez) {
      const suyas = gustadas = new MeGusta();
      suyas.fetch().then(() => { suyas.listas = true; }, () => { gustadas = null; otraVez = Date.now() + 30000; });
    }
    const texto = datos && gustadas?.listas ? `${laQueSuena()} ${gustadas.get(datos.id) ? "si" : "no"}` : "";
    if (RAIZ.dataset.slGusta !== texto) RAIZ.dataset.slGusta = texto;
  }
  function darGusta() {
    const datos = COMUN.deLaQueSuena();
    if (datos && gustadas?.listas) acciones.like(new Sonido(datos), !gustadas.get(datos.id)).fail(() => avisarApp("no-se-pudo"));
  }

  document.addEventListener("sl-app-orden", ({ detail }) => {
    if (!pm) return;
    if (detail === "salir") { // la app borra después las cookies
      for (const clave of ["sl-lista", "sl-app-ultima"]) localStorage.removeItem(clave);
      return void sesion?.logout?.();
    }
    if (detail === "gusta-esta") return darGusta();
    const [, que, datos] = detail.match(/^cola-(\w+):(.*)$/) || [];
    if (!enLaCola[que] || (que !== "mirar" && !laQueSuena())) return;
    if (que !== "mirar") quedarmela();
    enLaCola[que](datos);
    contarCola();
  });

  setInterval(() => {
    if (!buscarGestor()) return;
    apuntarLista();
    apuntarGusta();
    contarCola();
    // Al encender el aleatorio se baraja de nuevo. Al apagarlo se sigue desde la que suena, en el orden de la playlist
    if (baraja && encendido() === !!baraja.fija) {
      const { ruta, otras, fija } = baraja;
      baraja = null;
      if (!fija && !otras && enteras.get(sinClave(ruta))?.some((p) => p.url === laQueSuena())) quedarmela(ruta);
    }
    if (!encendido() && !baraja) asumir();
    // Al ponerla, SoundCloud tarda un momento en llenar su cola
    if (baraja || !sola()) solaDesde = 0;
    else if (!solaDesde) { solaDesde = Date.now(); if (tieneMas()) pm.pullNext(10); } // que las traiga ya, para verlas en «A continuación»
    else if (Date.now() - solaDesde > (tieneMas() ? 3000 : 1000)) recomendar();
    apuntarLados();
    if (!llevaElOrden()) return;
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
