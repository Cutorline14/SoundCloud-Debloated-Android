/* ---------- El orden de las canciones ---------- */
// SoundCloud, el script y la app tienen cada uno su idea de qué canción va después, y ninguna de las dos primeras vale: SoundCloud
// se salta las Go+, y el script solo conoce lo que ha cargado la página y tarda en olvidar la lista anterior. Aquí manda uno solo:
// este archivo. Sabe de qué lista sale lo que suena, tiene la lista entera y decide todos los pasos; los demás solo ponen lo que
// se les dice.
//
//   elegir      Todo lo que pones tú pasa por pm.playSource (SoundCloud) o ponerYoutube (Go+): ahí se sabe la lista, sin adivinar.
//   orden       La lista en marcha, con todas sus canciones y por dónde va. Se puede ver y cambiar en «A continuación».
//   pasar       Mueve el sitio y nada más. Si pasas muchas seguidas se cuentan todas, y solo se pone la última.
//   vigilar     Comprueba que suena la que toca. Si no, la vuelve a poner.
//
// Al acabarse la lista sigue con canciones parecidas, o vuelve a empezar si está puesto «repetir». Una canción suelta es una lista
// de una. Con el aleatorio, la lista entera desordenada, sin repetir ninguna.
//
// fondo.js mete este archivo al final del script, dentro de él, porque usa y sustituye algunas de sus funciones. Si una versión
// nueva del script las cambia de nombre, esto no se pone en marcha y queda todo como sin él.
if (!EN_MARCO) (() => {
  const LARGA = 500, GUARDADO = "sl-app-orden", avisar = (texto) => avisarApp("orden:" + texto);
  try {
    if ([deLista, normalTras, seguir, volverAtras, intercalar, adelantar, retroceder, esperarTurno, ponerGo, anadirACola, lugarDe, laQueSuena, ponerYoutube, cerrarYoutube, alternarYoutube, buscarVideos, irA, enMarcha].some((f) => typeof f !== "function") || !Array.isArray(lista.pistas) || !Array.isArray(cola)) throw 0;
  } catch { return avisar("no encaja con este script"); }

  /* ---------- Lo de SoundCloud ---------- */
  let pm = null, Sonido = null; // el gestor de su cola, que está entre sus módulos, y la clase de sus canciones
  let servidor = null; // con lo que SoundCloud habla con sus servidores
  let acciones = null, MeGusta = null, sesion = null; // para el corazón: lo que hace al darlo, las que te gustan y tu cuenta
  let suyo = null; // sus funciones, antes de cambiarlas
  function buscarGestor() {
    if (pm || !window.webpackJsonp) return !!pm;
    let pedirModulo = null;
    const id = "sl-app-" + Date.now();
    window.webpackJsonp.push([[id], { [id]: (m, e, r) => { pedirModulo = r; } }, [[id]]]);
    for (const { exports: e } of Object.values(pedirModulo?.c || {})) {
      if (["playSource", "playCurrent", "playNext", "playPrev", "setCurrentItem", "getQueueState", "injectExplicitQueueItem"].every((n) => typeof e?.[n] === "function")) pm = e;
      if (["like", "follow", "repost"].every((n) => typeof e?.[n] === "function")) acciones = e;
      if (["isLoggedIn", "currentUserId"].every((n) => typeof e?.[n] === "function")) sesion = e;
      if (["callEndpoint", "getUrlForEndpoint"].every((n) => typeof e?.[n] === "function")) servidor = e;
      const clase = e?.default || e;
      if (typeof clase === "function" && clase.prototype?.readEndpoint === "soundLikesIds") MeGusta = clase;
      if (typeof clase === "function" && clase.prototype?.resource_type === "sound") Sonido = clase;
    }
    if (!pm || !Sonido) return !!(pm = null);
    suyo = Object.fromEntries(["playSource", "replaceQueue", "playCurrent", "playNext", "playPrev", "injectExplicitQueueItem"].map((n) => [n, pm[n].bind(pm)]));
    ponerseAlMando();
    return true;
  }
  // Con la cuenta abierta, el idioma que manda es el guardado en ella: si no se cambia ahí, al recargar vuelve el de antes
  COMUN.guardarIdioma = async (cual) => {
    buscarGestor();
    if (sesion?.isLoggedIn()) await servidor.callEndpoint("meUpdate", {}, {}, {}, { locale: cual });
  };
  const encendido = () => !!uno(BARAJAR), repite = () => pm.getQueueState().repeatMode;
  const rutaDeSonido = (sonido) => soloRuta(sonido?.get("permalink_url"));
  // La que está puesta de verdad. La barra tarda un poco en enterarse
  const puesta = () => (yt ? yt.pista.url : rutaDeSonido(pm?.getCurrentSound()));
  const pistaPuesta = () => (yt ? yt.pista : deSonido(pm.getCurrentSound()));
  const cerrado = () => !!pm.getState?.("globalPlayLock"); // SoundCloud no hace caso a nada mientras pone un anuncio
  const reintentando = () => RAIZ.hasAttribute("data-sl-reintento"); // entorno.js está volviendo a abrir el vídeo de la misma canción

  const datos = new Map(); // url → lo que dice SoundCloud de ella
  const dePista = (t) => ({
    id: t.id, titulo: t.title, artista: t.publisher_metadata?.artist || t.user?.username || "", url: soloRuta(t.permalink_url), urlArtista: soloRuta(t.user?.permalink_url),
    portada: t.artwork_url || t.user?.avatar_url ? `url("${(t.artwork_url || t.user.avatar_url).replace("-large.", "-t500x500.")}")` : "", duracion: Math.round((t.full_duration || t.duration || 0) / 1000),
    go: t.policy === "SNIP", apagada: t.policy === "SNIP"
  });
  const deSoundCloud = (pistas) => pistas.filter((t) => t?.permalink_url && t.policy !== "BLOCK").map((t) => {
    const pista = dePista(t);
    datos.set(pista.url, t);
    return pista;
  });
  const deSonido = (sonido) => dePista(Object.fromEntries(["title", "publisher_metadata", "user", "permalink_url", "artwork_url", "full_duration", "duration", "policy"].map((dato) => [dato, sonido.get(dato)])));
  async function datosDe(url) {
    if (!datos.has(url)) datos.set(url, await COMUN.deTuCuenta("resolve?url=" + encodeURIComponent(location.origin + url)));
    return datos.get(url);
  }
  const sirve = (pista) => !!pista?.url && !!pista.titulo && (!pista.go || activa("youtube"));
  const sinClave = quitarClave;
  const mezclar = (cosas) => { for (let i = cosas.length; i > 1;) { const j = alAzar(i--); [cosas[i], cosas[j]] = [cosas[j], cosas[i]]; } return cosas; };

  /* ---------- Las listas enteras ---------- */
  const conNombre = (ruta) => /\/sets\/|^\/you\/likes$/.test(ruta); // las que se le pueden pedir enteras a SoundCloud
  const enteras = new Map(); // ruta → { pistas, cuando, llegando }
  // Devuelve una promesa si la está pidiendo. Con unos segundos ya se vuelve a pedir, por si has añadido o quitado algo
  function pedirEntera(ruta, valen = 15000) {
    const cual = sinClave(ruta), esta = enteras.get(cual) || {};
    enteras.set(cual, esta);
    if (esta.llegando) return esta.llegando;
    if (Date.now() - esta.cuando < (esta.pistas ? valen : 3000)) return null;
    return esta.llegando = conTope(COMUN.listaDelCoche(ruta, LARGA), 12000)
      .then((todas) => { if (todas?.length) esta.pistas = deSoundCloud(todas); }).catch(() => {})
      .then(() => { esta.cuando = Date.now(); esta.llegando = null; });
  }

  // En Inicio no se sabe la dirección de la playlist, solo su número. Se vuelve a pedir si la conexión falla
  const NUMERO = /^soundcloud:(playlists|system-playlists):(.+)$/;
  async function porNumero(urn) {
    const [, tipo, id] = urn.match(NUMERO), datos = await COMUN.deTuCuenta(tipo === "playlists" ? `playlists/${id}?representation=full` : `system-playlists/${encodeURIComponent(urn)}?limit=1`);
    const ruta = soloRuta(datos.permalink_url), pistas = deSoundCloud((await COMUN.enterar(datos, LARGA)).filter(Boolean));
    if (!pistas.length) throw 0;
    if (datos.title) nombres.set(sinClave(ruta), datos.title);
    enteras.set(sinClave(ruta), { pistas, cuando: Date.now() });
    return { ruta, pistas };
  }

  /* ---------- El orden ---------- */
  /* { ruta: la lista de la que sale, urls: el orden, va: por dónde, pistas: url → pista, base: la lista tal cual, azar, numero: el de la playlist, si
       aún no se sabe la ruta, entera: ya se tiene la lista entera, manual: lo has cambiado tú, anadidas: las que has metido tú detrás, quitadas, otras: ya son recomendaciones, llegando: aún falta la lista } */
  let orden = null;
  let eleccion = null; // has elegido una y SoundCloud aún la está poniendo: { ruta, url, sonidos, desdeInicio, cuando }
  let pasos = 0, sentido = 1; // los que faltan por dar, y hacia dónde fue el último
  let objetivo = null; // la que tiene que sonar y aún no suena: { url, cuando, veces, otraVez }
  let mia = false; // esto lo está poniendo este archivo, no tú
  const toca = () => orden?.urls[orden.va] || "";

  // La lista de la página de la que se ha pulsado. El script la apunta justo antes, con las Go+ en su sitio
  const deLaPagina = (ruta, url) => (lugarDe(url) >= 0 && sinClave(lista.ruta || "") === sinClave(ruta) ? [...lista.pistas] : null);
  // Si en ella hay alguna en gris, que el script no apunta, no se sabe si es que no se puede nunca o solo ahora: mejor la entera
  const hayGrises = () => !!lista.sitio?.isConnected && todos(PISTA, lista.sitio).some((caja) => uno(".sc-button-play.sc-button-disabled:not([data-sl-go-play])", caja));

  function empezar(ruta, actual, { sonidos = null, desdeInicio = false, numero = "", cancion = "" } = {}) {
    const azar = encendido(), cual = sinClave(ruta);
    // Con el aleatorio, si eliges otra de la misma lista, pasa a ser esta y las demás siguen pendientes
    if (azar && orden?.azar && conNombre(ruta) && sinClave(orden.ruta) === cual && !orden.otras && orden.urls.includes(actual.url)) {
      const lugar = orden.urls.indexOf(actual.url);
      if (lugar !== orden.va) {
        orden.urls.splice(lugar, 1);
        if (lugar < orden.va) orden.va--;
        orden.urls.splice(++orden.va, 0, actual.url);
      }
      return cambiado();
    }
    const esta = orden = { ruta, numero, cancion, entera: false, intentos: 0, azar, manual: false, otras: false, base: null, pistas: new Map([[actual.url, actual]]), urls: [actual.url], va: 0, anadidas: new Set(), quitadas: new Set(), desdeInicio: desdeInicio && !azar && conNombre(ruta) ? Date.now() : 0 };
    const sabida = conNombre(ruta) && enteras.get(cual)?.pistas;
    esta.dudosa = !sabida && conNombre(ruta) && hayGrises();
    const primera = sabida || (!numero && deLaPagina(ruta, actual.url) || (sonidos?.length > 1 && sonidos.some((p) => p.url === actual.url) && sonidos.every((p) => p.titulo) ? sonidos : null));
    if (primera) colocar(esta, primera);
    if (sabida) desdeElPrincipio(esta);
    completar(esta, sonidos);
    avisar(`${esta.urls.length} de ${ruta || "una suelta"}`);
    cambiado();
  }

  // Trae lo que falte de la lista. Mientras llega, lo que pases más allá de lo que se sabe espera
  function completar(esta, sonidos) {
    esta.intentos++;
    esta.pedida = Date.now();
    const llega = (pistas) => {
      if (!pistas || orden !== esta) return;
      esta.entera = true;
      // La que pidió Inicio, por su número: si es Go+ o no se deja, SoundCloud puede haber puesto otra, o nada
      const pedida = esta.cancion && !esta.base && pistas.find((p) => p.id === +esta.cancion.split(":").pop());
      esta.cancion = "";
      if (!pedida && !toca()) { const { url, ...suya } = pistas.find((p) => p.url === puesta()) || pistas[0]; esta.urls = [url]; esta.pistas = new Map([[url, { url, ...suya }]]); }
      if (pedida && pedida.url !== toca()) { esta.urls = [pedida.url]; esta.va = 0; esta.pistas = new Map([[pedida.url, pedida]]); }
      colocar(esta, pistas);
      if (pedida && !objetivo && puesta() !== pedida.url) return pasos ? void 0 : ejecutar();
      if (esta.pistas.get(toca())?.go && !yt && !objetivo && !pasos) ejecutar(); // desde Inicio no se sabía que era Go+
    };
    if (conNombre(esta.ruta) && enteras.get(sinClave(esta.ruta))?.pistas) esta.entera = true;
    const llegar = conNombre(esta.ruta)
      ? pedirEntera(esta.ruta)?.then(() => llega(enteras.get(sinClave(esta.ruta)).pistas))
      : esta.numero ? porNumero(esta.numero).then(({ ruta, pistas }) => { esta.ruta = ruta; llega(pistas); }, () => {})
      : !esta.base && sonidos?.length > 1 && deIds(sonidos).then((pistas) => { if (orden === esta && pistas.some((p) => p.url === toca())) colocar(esta, pistas); }).catch(() => {});
    if (!llegar) return desdeElPrincipio(esta);
    esta.llegando = conTope(llegar, 12000).then(() => { esta.llegando = null; if (orden === esta) { desdeElPrincipio(esta); darPasos(); } });
  }
  // Es una playlist, pero aún no se ha podido traer: se insiste antes que rellenar con otras
  const seEspera = (esta) => !esta.entera && !esta.otras && (!!esta.numero || conNombre(esta.ruta)) && esta.intentos < 8;
  // Las filas de Inicio llegan solo con los números de sus canciones
  async function deIds(sonidos) {
    const ids = sonidos.map((s) => s.id).filter(Boolean).slice(0, 100), trozos = [];
    for (let i = 0; i < ids.length; i += 50) trozos.push(COMUN.deTuCuenta("tracks?ids=" + ids.slice(i, i + 50).join()));
    const llegadas = new Map((await Promise.all(trozos)).flat().map((t) => [t.id, t]));
    return deSoundCloud(ids.map((id) => llegadas.get(id)));
  }
  // Con el play grande de una playlist se empieza por la primera, aunque sea Go+ y SoundCloud se la haya saltado
  function desdeElPrincipio(esta) {
    if (!esta.desdeInicio || !esta.base) return;
    const aTiempo = Date.now() - esta.desdeInicio < 8000 && !pasos && !esta.manual && !esta.anadidas.size;
    esta.desdeInicio = 0;
    if (aTiempo && esta.va > 0) { esta.va = 0; ejecutar(); }
  }

  /** Pone el orden según la lista [pistas], alrededor de la que suena. */
  function colocar(esta, pistas) {
    const vistas = new Set(), buenas = pistas.filter((p) => sirve(p) && !esta.quitadas.has(p.url) && !vistas.has(p.url) && vistas.add(p.url));
    if (!buenas.length) return;
    esta.base = pistas;
    for (const p of buenas) if (!esta.pistas.get(p.url)?.go) esta.pistas.set(p.url, p); // la que se haya pasado a YouTube, se queda
    if (esta.otras) return;
    const nuevas = buenas.map((p) => p.url).filter((url) => !esta.urls.includes(url));
    if (esta.manual) esta.urls.push(...nuevas);
    else if (esta.azar) for (const url of mezclar(nuevas)) esta.urls.splice(esta.va + 1 + alAzar(esta.urls.length - esta.va), 0, url);
    else {
      const actual = esta.urls[esta.va], enOrden = buenas.map((p) => p.url), extra = esta.urls.slice(esta.va + 1).filter((url) => esta.anadidas.has(url));
      // Si la que suena no está en la lista (la has añadido tú, o ya no se puede poner), se sigue desde la de antes
      let desde = enOrden.indexOf(actual);
      const esDeAqui = desde >= 0 && !esta.anadidas.has(actual);
      if (!esDeAqui) {
        const antes = [...lista.pistas.slice(0, Math.max(lugarDe(actual), 0)).map((p) => p.url), ...esta.urls.slice(0, esta.va)].filter((url) => !esta.anadidas.has(url));
        desde = -1;
        while (antes.length && desde < 0) desde = enOrden.indexOf(antes.pop());
      }
      const ya = new Set([actual, ...extra]), quedan = (urls) => urls.filter((url) => !ya.has(url));
      const antes = quedan(enOrden.slice(0, esDeAqui ? desde : desde + 1));
      esta.urls = [...antes, actual, ...extra, ...quedan(enOrden.slice(desde + 1))];
      esta.va = antes.length;
    }
    cambiado();
  }

  // Al encender el aleatorio se desordena la lista entera; al apagarlo se vuelve al suyo desde la que suena
  function cambiarAzar() {
    orden.azar = encendido();
    if (orden.azar) {
      const actual = toca(), resto = orden.otras ? orden.urls.slice(orden.va + 1) : orden.urls.filter((url) => url !== actual);
      if (orden.otras) orden.urls = [...orden.urls.slice(0, orden.va + 1), ...mezclar(resto)];
      else { orden.urls = [actual, ...mezclar(resto)]; orden.va = 0; }
    } else if (orden.base && !orden.otras) { orden.manual = false; colocar(orden, orden.base); }
    cambiado();
  }

  // Lo añades tú: va detrás de la que suena, y después de lo que ya hubieras añadido
  function anadir(pista) {
    if (!orden || !sirve(pista) || pista.url === toca()) return;
    const lugar = orden.urls.indexOf(pista.url);
    if (lugar >= 0) { orden.urls.splice(lugar, 1); if (lugar < orden.va) orden.va--; }
    let sitio = orden.va + 1;
    while (orden.anadidas.has(orden.urls[sitio])) sitio++;
    orden.urls.splice(sitio, 0, pista.url);
    orden.pistas.set(pista.url, pista);
    orden.anadidas.add(pista.url);
    cambiado();
  }

  /* Canciones parecidas, para cuando se acabe la lista */
  function traerOtras() {
    const esta = orden;
    if (!esta || seEspera(esta) || esta.trayendo || esta.siguen?.length || Date.now() < (esta.otraVez || 0)) return;
    let llegaron = false;
    esta.trayendo = conTope((async () => {
      // De la que suena; si ya han salido todas las suyas, de la última o de la primera
      for (const url of new Set([toca(), esta.urls.at(-1), esta.urls[0]])) try {
        const { id } = await datosDe(url), { collection } = await COMUN.deTuCuenta(`tracks/${id}/related?limit=30`);
        const nuevas = deSoundCloud(collection).filter((p) => sirve(p) && !esta.pistas.has(p.url));
        if (!nuevas.length) continue;
        esta.siguen = nuevas;
        llegaron = true;
        if (esta.otras || (!esta.base && !esta.llegando)) seguirConOtras(esta); // una suelta: se ven ya detrás
        return;
      } catch { /* se prueba con otra */ }
    })(), 12000).then(() => {
      if (!llegaron) esta.otraVez = Date.now() + 5000;
      esta.trayendo = null;
      if (orden === esta) darPasos();
    });
  }
  function seguirConOtras(esta) {
    for (const pista of esta.siguen) { esta.pistas.set(pista.url, pista); esta.urls.push(pista.url); }
    esta.siguen = null;
    esta.otras = true;
    if (orden === esta) cambiado();
  }

  /* ---------- Pasar ---------- */
  function pasar(cuantos) {
    if (!orden && !eleccion && !restaurar()) return false;
    pasos += cuantos;
    darPasos();
    return true;
  }
  // Un paso. Devuelve si se ha movido, o nada si hay que esperar a que llegue algo
  function unPaso(hacia) {
    if ((orden.dudosa && orden.llegando) || falta()) return null;
    if (hacia < 0) { if (orden.va > 0) orden.va--; else return "principio"; return true; }
    if (orden.va + 1 < orden.urls.length) { orden.va++; return true; }
    if (orden.llegando || seEspera(orden)) return null;
    if (repite() === "all" && !orden.otras) {
      const ultima = toca();
      if (orden.azar) { mezclar(orden.urls); if (orden.urls.length > 1 && orden.urls[0] === ultima) orden.urls.push(orden.urls.shift()); } // que no salga dos veces seguidas
      orden.va = 0;
      return orden.urls.length > 1 || "principio";
    }
    if (orden.siguen?.length) { seguirConOtras(orden); orden.va++; return true; }
    traerOtras();
    return orden.trayendo ? null : false;
  }
  function darPasos() {
    if (eleccion || !orden || !pasos) return;
    let movido = false, principio = false;
    orden.desdeInicio = 0;
    while (pasos) {
      const hacia = Math.sign(pasos), dado = unPaso(hacia);
      if (dado === null) break; // se queda pendiente
      pasos -= hacia;
      if (dado === false) { pasos = 0; break; }
      sentido = hacia;
      orden.anadidas.delete(toca());
      if (dado === "principio") principio = !movido; else { movido = true; principio = false; }
    }
    if (movido || principio) ejecutar(principio);
  }

  /* Poner la que toca. Si vienen muchas seguidas, solo la primera y la última: las de en medio ni se piden */
  let ultimaVez = 0, espera = 0;
  function ejecutar(otraVez = false) {
    orden.dormida = false;
    objetivo = { url: toca(), cuando: Date.now(), veces: 0, otraVez };
    cambiado();
    anunciar();
    clearTimeout(espera);
    const falta = ultimaVez + 300 - Date.now();
    if (falta <= 0) ponerYa(); else espera = setTimeout(ponerYa, falta);
  }
  function ponerYa() {
    if (!objetivo || !orden) return;
    ultimaVez = objetivo.cuando = Date.now();
    const { url, otraVez } = objetivo, pista = orden.pistas.get(url);
    ultimoClic = { sentido: 1, cuando: 0 };
    if (puesta() === url && !!yt === !!pista.go && !reintentando()) {
      if (yt) { if (otraVez) irA(yt.inicio); if (yt.pausada) alternarYoutube(); }
      else ponerElemento(pm.getCurrentQueueItem(), otraVez ? 0 : undefined);
      return;
    }
    if (pista.go) {
      pm.pauseCurrent(); // y así se olvida también de lo que tuviera a medias
      mia = true;
      try { ponerYoutube(pista, lugarDe(url)); } finally { mia = false; }
      return;
    }
    const enCola = pm.getQueue().find((x) => rutaDeSonido(x.sound) === url);
    if (enCola) return ponerElemento(enCola, 0);
    const crear = (dato) => {
      const sonido = new Sonido(dato), elemento = pm.createExplicitQueueItem(sonido, sonido);
      elemento.mio = true;
      // SoundCloud avisa de «añadida a Next up» con las que pones tú. Esta la pone la app al pasar: que no lo parezca
      elemento.explicit = false;
      pm.getQueue().add(elemento, { at: pm.getQueueState().currentIndex + 1 });
      elemento.explicit = true;
      ponerElemento(elemento, 0);
    };
    if (datos.has(url)) crear(datos.get(url));
    else datosDe(url).then((dato) => { if (objetivo?.url === url) crear(dato); }, () => { if (objetivo?.url === url) noSePuede(true); });
  }
  let poniendo = false, rechazada = false, dandoAlPlay = false;
  function ponerElemento(elemento, seek) {
    poniendo = true;
    rechazada = false;
    try {
      if (seek === 0) pm.pauseCurrent();
      pm.setCurrentItem(elemento, { userInitiated: true, seek });
    } finally { poniendo = false; }
    if (yt) cerrarYoutube();
    // Las que se crearon para antes ya no hacen falta
    for (const vieja of pm.getQueue().filter((x) => x.mio && x !== elemento)) pm.removeItem(vieja);
    if (rechazada) noSePuede();
  }
  // SoundCloud no la deja poner (falta un permiso, no está en tu país…). No se salta: se pone con YouTube, como las Go+. Solo si
  // tampoco se puede, se va a la siguiente en el sentido en el que ibas
  let seguidas = 0, ultimoFallo = 0;
  function noSePuede(rendirse = false) {
    const url = toca(), pista = orden.pistas.get(url);
    if (pista.go && !yt && !rendirse) return; // ya se está poniendo con YouTube
    avisar("no se puede poner " + url);
    if (!pista.go && pista.titulo && activa("youtube")) {
      orden.pistas.set(url, { ...pista, go: true, apagada: true });
      return ejecutar();
    }
    seguidas = Date.now() - ultimoFallo < 5000 ? seguidas + 1 : 0;
    ultimoFallo = Date.now();
    objetivo = null;
    if (seguidas > 15) return; // si ninguna se deja, no se dan vueltas sin parar
    const hacia = sentido < 0 && orden.va > 0 ? -1 : 1;
    setTimeout(() => { pasos += hacia; darPasos(); }, 0);
  }

  /* ---------- Al mando ---------- */
  // Inicio ha pedido una playlist y aún no ha llegado: todavía no se sabe ni la dirección de la canción
  const falta = () => !!orden?.cancion && (!!orden.llegando || seEspera(orden));
  // De dónde sale lo que pones con SoundCloud
  function rutaDeFuente(fuente) {
    if (/playlist/.test(fuente?.resource_type)) {
      const ruta = soloRuta(fuente.get("permalink_url"));
      if (fuente.get("title")) nombres.set(sinClave(ruta), fuente.get("title"));
      return ruta;
    }
    return conNombre(location.pathname) && location.pathname !== "/you/likes" ? "" : location.pathname;
  }
  // El marco de Inicio, y el de la página de una canción, dicen con un mensaje qué lista quieren poner y desde cuál. SoundCloud
  // cambia entonces su cola por esa canción sola, y lo demás lo rellena después
  let delMarco = null; // { numero, cancion, cuando, ahora: se está atendiendo en este momento }
  window.addEventListener("message", ({ origin, data }) => {
    if (origin !== location.origin || !/^play-(source|track-urn)$/.test(data?.kind)) return;
    const { source, startTrack, trackUrn } = data, este = delMarco = { numero: NUMERO.test(source?.urn) ? source.urn : "", cancion: startTrack?.trackUrn || trackUrn || "", cuando: Date.now(), ahora: true };
    tocado = true;
    setTimeout(() => { este.ahora = false; }, 0);
  }, true);
  const urnDe = (cosa) => { try { return cosa?.getUrn?.() || cosa?.get?.("urn") || ""; } catch { return ""; } };
  // De una que ha empezado a sonar sin pasar por aquí: su playlist, por lo que sepa SoundCloud o por lo último que pidió el marco
  function procedencia() {
    const elemento = pm.getCurrentQueueItem(), s = elemento?.sound;
    const lista = [elemento?.originalModel, s?.playlist, s?.systemPlaylist, s?._playlist, s?._systemPlaylist].find((m) => /playlist/.test(m?.resource_type));
    const ruta = lista ? rutaDeFuente(lista) : "", numero = NUMERO.test(urnDe(lista)) ? urnDe(lista) : delMarco?.cancion && delMarco.cancion === urnDe(s) ? delMarco.numero : "";
    return { ruta: conNombre(ruta) ? ruta : "", numero };
  }
  function olvidarLoPendiente() { clearTimeout(espera); pasos = 0; objetivo = null; anunciar(); }

  function ponerseAlMando() {
    // Todo lo que eliges de SoundCloud pasa por aquí: una fila, una playlist, algo de Inicio…
    pm.playSource = (fuente, sonido, ...resto) => {
      if (cerrado()) return suyo.playSource(fuente, sonido, ...resto);
      // Al cargar la página de una playlist, a veces SoundCloud le da al play sola a la primera. Si no has tocado nada, no vale
      if (!tocado && Date.now() - arranque < 10000 && conNombre(location.pathname) && restaurar()) { orden.dormida = true; return void anunciar(); }
      olvidarLoPendiente();
      const sonidos = (() => { try { return (fuente.getSounds?.() || []).map((s) => ({ ...deSonido(s), id: s.id })); } catch { return []; } })();
      // Una lista entera: se empieza por su primera, sin esperar a que SoundCloud la cargue
      const suRuta = rutaDeFuente(fuente);
      // Con el play de una tarjeta, SoundCloud pide la canción por la que ibas la última vez que la pusiste, no la primera
      const tarjeta = playGrande && Date.now() - playGrande < 15000;
      if ((!sonido || tarjeta) && /playlist/.test(fuente?.resource_type) && conNombre(suRuta)) {
        playGrande = 0;
        if (tarjeta && enMarchaYa(suRuta) && !sonandoYa()) return void continuar();
        return void ponerEntera(suRuta, () => suyo.playSource(fuente, sonido, ...resto));
      }
      const urn = /playlist/.test(fuente?.resource_type) ? urnDe(fuente) : "";
      eleccion = { ruta: suRuta, numero: NUMERO.test(urn) ? urn : "", url: rutaDeSonido(sonido), pista: sonido && deSonido(sonido), sonidos, desdeInicio: !sonido || Date.now() - playGrande < 4000, cuando: Date.now(), antes: pm.getCurrentQueueItem() };
      if (yt) cerrarYoutube();
      delMarco = null;
      const salida = suyo.playSource(fuente, sonido, ...resto);
      mirarEleccion();
      return salida;
    };
    pm.replaceQueue = (elementos, cual, ...resto) => {
      const { numero, ahora } = delMarco || {}, elemento = elementos[cual];
      if (!ahora || !elemento || cerrado()) return suyo.replaceQueue(elementos, cual, ...resto);
      olvidarLoPendiente();
      const pista = deSonido(elemento.sound);
      // Manda la lista que ha pedido, aunque a SoundCloud aún le falten los datos de la canción
      if (numero) {
        eleccion = null;
        if (yt) cerrarYoutube();
        const salida = suyo.replaceQueue(elementos, cual, ...resto);
        empezar("", pista, { numero, cancion: delMarco.cancion });
        return salida;
      }
      eleccion = { ruta: "", numero, cancion: "", url: pista.url, pista, sonidos: [], desdeInicio: false, cuando: Date.now(), antes: null };
      if (yt) cerrarYoutube();
      const salida = suyo.replaceQueue(elementos, cual, ...resto);
      mirarEleccion();
      return salida;
    };
    // Darle al play a una que no se deja hace que SoundCloud pase a otra, como si hubieras pulsado siguiente. Eso no es pasar
    pm.playCurrent = (como) => { if (!poniendo && (orden?.dormida || deLaUltimaVez())) return void despertar(); const antes = dandoAlPlay; dandoAlPlay = true; try { return suyo.playCurrent(como); } finally { dandoAlPlay = antes; } };
    // El botón, las teclas, los auriculares, el final de cada canción y las que no se pueden poner
    pm.playNext = (como = {}) => {
      if (poniendo) return void (rechazada = true);
      if (orden && !eleccion && dandoAlPlay) return void (!yt && puesta() === toca() && noSePuede());
      if (deLaUltimaVez()) return void despertar();
      if (!orden || eleccion) return suyo.playNext(como); // SoundCloud busca la primera que se pueda poner
      // Con YouTube puesto, o esperando la lista, esto solo es SoundCloud queriendo saltarse la suya, que no se puede poner. A veces
      // tarda en darse cuenta y lo dice como si hubieras pulsado siguiente
      if (yt || falta()) return;
      if (como.userInitiated === true && pm.getCurrentSound()?.isPlayable()) return void pasar(1);
      if ((objetivo && objetivo.url !== puesta())) return; // un aviso atrasado de otra
      if (!pm.getCurrentSound()?.isPlayable()) return void (puesta() === toca() && noSePuede());
      if (repite() === "one") return suyo.playNext(como);
      pasar(1);
    };
    pm.playPrev = (como = {}) => {
      if (poniendo) return void (rechazada = true);
      if (!orden || eleccion) return suyo.playPrev(como);
      atras();
    };
    pm.injectExplicitQueueItem = (elemento) => {
      suyo.injectExplicitQueueItem(elemento);
      anadir(deSonido(elemento.sound));
    };
  }
  // El botón de anterior: si ya lleva un rato, empieza la canción de nuevo
  function atras() {
    const segundos = yt ? yt.tiempo - yt.inicio : (pm.getCurrentSound()?.currentTime() || 0) / 1000;
    if (segundos > 5 && !objetivo && !pasos) return ejecutar(true);
    pasar(-1);
  }
  // SoundCloud ya ha puesto lo que elegiste
  function mirarEleccion() {
    if (!eleccion || eleccion.propia) return;
    const ahora = yt ? "" : puesta(), lleva = Date.now() - eleccion.cuando;
    if (lleva > 12000) { pasos = 0; return void (eleccion = null); }
    if (!ahora || (ahora !== eleccion.url && pm.getCurrentQueueItem() === eleccion.antes && lleva < 2500)) return;
    const { ruta, numero, cancion, url, pista, sonidos, desdeInicio } = eleccion, otra = !!url && ahora !== url && !!pista.titulo;
    eleccion = null;
    // Si la que elegiste está en gris o es Go+, SoundCloud pone otra en su lugar: se pone la tuya con YouTube
    empezar(ruta, otra ? pista : pistaPuesta(), { sonidos, desdeInicio, numero, cancion });
    if (!otra && !yt && !pasos && orden.pistas.get(toca())?.go) return ejecutar(); // una Go+ de Inicio: a YouTube
    if (!otra || pasos || toca() !== url) return darPasos();
    if (pista.go) ejecutar(); else noSePuede();
  }

  /* Lo que cambia en el script: ya no decide nada */
  const delScript = { ponerYoutube, ponerGo };
  const alMando = () => !!pm;
  for (const [como, cambiar] of Object.entries({
    deLista: (f) => { deLista = (base) => (alMando() ? [] : f(base)); },
    normalTras: (f) => { normalTras = (lugar) => (alMando() ? "" : f(lugar)); },
    intercalar: (f) => { intercalar = (...x) => (alMando() ? false : f(...x)); },
    adelantar: (f) => { adelantar = () => (alMando() ? false : f()); },
    retroceder: (f) => { retroceder = () => (alMando() ? false : f()); },
    esperarTurno: (f) => { esperarTurno = (selector) => (alMando() ? false : f(selector)); },
    anadirACola: (f) => { anadirACola = (pista) => (orden ? anadir(pista) : f(pista)); },
    seguir: (f) => { seguir = () => { if (!alMando() || !pasar(!yt.empezado && sentido < 0 && orden?.va > 0 ? -1 : 1)) f(); }; }, // si no ha llegado a empezar, en el sentido en el que ibas
    volverAtras: (f) => { volverAtras = () => { if (!alMando() || !orden) f(); else atras(); }; }
  })) cambiar({ deLista, normalTras, intercalar, adelantar, retroceder, esperarTurno, anadirACola, seguir, volverAtras }[como]);
  // Las Go+ que eliges tú
  const rutaDeCaja = (caja) => { const tarjeta = caja.closest(".sound.playlist"); return tarjeta ? soloRuta(uno("a.soundTitle__title", tarjeta)?.getAttribute("href")) : location.pathname; };
  let enCaja = null, playGrande = 0, tocado = false; // tocado: ya has pulsado algo en esta página
  ponerGo = (caja, parte) => { enCaja = caja; try { return delScript.ponerGo(caja, parte); } finally { enCaja = null; } };
  ponerYoutube = (pista, lugar, ...resto) => {
    if (mia || !buscarGestor() || pista.url === toca()) return delScript.ponerYoutube(pista, lugar, ...resto);
    if (reintentando()) return true; // era otro intento de una que ya has dejado atrás
    const ruta = enCaja ? rutaDeCaja(enCaja) : "";
    olvidarLoPendiente();
    eleccion = null;
    pm.pauseCurrent();
    const bien = delScript.ponerYoutube(pista, lugar, ...resto);
    if (bien !== false && !(guardada?.url === pista.url && !enCaja && restaurar())) empezar(ruta, pista);
    return bien;
  };

  // Si tocas en una playlist la misma que ya suena, no se vuelve a poner, pero desde ahora se sigue por esa playlist
  COMUN.tocadaLaMisma = (caja) => {
    const ruta = rutaDeCaja(caja);
    if (!pm || eleccion || !conNombre(ruta) || rutaDe(caja) !== puesta() || (sinClave(orden?.ruta || "") === sinClave(ruta) && !orden.otras)) return;
    olvidarLoPendiente();
    if (!yt) guardarLista(sitioDe(caja));
    empezar(ruta, pistaPuesta());
  };
  // El play grande de la página de una playlist. Si es la que ya suena, SoundCloud y el script saben pausarla y seguirla; si no, se
  // empieza por su primera canción, sea normal o Go+
  let sinMi = false;
  COMUN.playGrande = (boton) => {
    const ruta = location.pathname;
    if (sinMi || !pm || cerrado() || !conNombre(ruta) || (orden && !orden.otras && sinClave(orden.ruta) === sinClave(ruta))) return false;
    ponerEntera(ruta, () => { sinMi = true; boton.click(); sinMi = false; });
    return true;
  };
  // El play de la tarjeta de una playlist, como en la biblioteca. Pone siempre la primera, sin mirar por cuál ibas otra vez. Si es la que
  // está puesta: sonando se pausa y en pausa sigue por donde iba, como en SoundCloud
  const enMarchaYa = (ruta) => !!orden && !orden.otras && !eleccion && sinClave(orden.ruta) === sinClave(ruta);
  const sonandoYa = () => (yt ? !yt.pausada : pm.isPlaying());
  const continuar = () => (orden.dormida ? despertar() : yt ? alternarYoutube() : suyo.playCurrent({ userInitiated: true }));
  const playlistDe = (boton) => {
    const caja = boton.closest(".playableTile, .sound.playlist, .soundBadge"), dentro = boton.closest(".trackItem, .compactTrackList__item");
    const enlace = caja && !(dentro && caja.contains(dentro)) && uno('a[href*="/sets/"]', caja)?.getAttribute("href");
    return enlace ? new URL(enlace, location.origin).pathname : ""; // con su clave, si es privada
  };
  COMUN.playTarjeta = (boton) => {
    const ruta = playlistDe(boton);
    if (sinMi || !pm || cerrado() || !conNombre(ruta)) return false;
    tocado = true;
    if (!enMarchaYa(ruta)) ponerEntera(ruta, () => { sinMi = true; boton.click(); sinMi = false; });
    else if (!sonandoYa()) continuar();
    else if (yt) alternarYoutube();
    else pm.pauseCurrent({ userInitiated: true });
    setTimeout(marcarTarjetas, 60);
    return true;
  };
  // La tarjeta de la que suena enseña la pausa: SoundCloud no sabe que lo que ha puesto la app es de esa playlist. El dibujo, en movil.css
  function marcarTarjetas() {
    const suena = !!orden && !orden.dormida && sonandoYa();
    for (const boton of todos("#content :is(.playableTile, .sound.playlist, .soundBadge) .sc-button-play")) {
      const ruta = playlistDe(boton);
      if (!ruta) continue;
      boton.toggleAttribute("data-sl-lista-suena", suena && enMarchaYa(ruta));
      // SoundCloud apaga el play si por donde ibas es Go+. Aquí siempre se puede
      if (boton.matches("[disabled], .sc-button-disabled")) { boton.disabled = false; boton.classList.remove("sc-button-disabled"); }
    }
  }
  function ponerEntera(ruta, siNo) {
    olvidarLoPendiente();
    const esta = eleccion = { ruta, propia: true, cuando: Date.now() };
    conTope(Promise.resolve(pedirEntera(ruta)), 8000).then(() => {
      if (eleccion !== esta) return;
      eleccion = null;
      const buenas = (enteras.get(sinClave(ruta))?.pistas || []).filter(sirve), primera = buenas[encendido() ? alAzar(buenas.length) : 0];
      if (!primera) return void siNo();
      empezar(ruta, primera);
      if (pasos) darPasos(); else ejecutar(true);
    });
  }
  for (const tipo of ["pointerdown", "keydown"]) window.addEventListener(tipo, () => { tocado = true; }, true);
  window.addEventListener("click", ({ target }) => {
    tocado = true;
    const caja = target.closest?.(".sc-button-play") && target.closest(PISTA);
    if (caja) COMUN.tocadaLaMisma(caja);
    // El play de una playlist entera, no el de una de sus canciones
    playGrande = target.closest?.(".sc-button-play") && (!caja || /\/sets\//.test(rutaDe(caja))) && !target.closest(".playControls") ? Date.now() : 0;
  }, true);

  /* ---------- Vigilar ---------- */
  let ajena = { url: "", desde: 0 };
  const arranque = Date.now();
  // Recién abierta, si SoundCloud va a arrancar por su cuenta con otra, se sigue con la que dejaste
  const deLaUltimaVez = () => !orden && !eleccion && !!guardada && guardada.url !== puesta() && restaurar();
  function despertar() { orden.dormida = false; ejecutar(); }
  function vigilar() {
    mirarEleccion();
    if (eleccion || reintentando() || falta()) return;
    const ahora = puesta();
    if (objetivo) {
      if (cerrado()) objetivo.cuando = Date.now() - 2200; // en cuanto se pueda
      else if (ahora === objetivo.url && !!yt === !!orden.pistas.get(objetivo.url)?.go) objetivo = null;
      else if (Date.now() - objetivo.cuando > 2500 && navigator.onLine) { if (objetivo.veces++ < 2) ponerYa(); else noSePuede(true); }
      return;
    }
    // Al volver a abrir, SoundCloud a veces trae otra, o ninguna: se enseña la que dejaste, en pausa, hasta que le des al play
    if (orden?.dormida && !yt && !pm.isPlaying()) return;
    if (!orden && guardada && guardada.url !== ahora && !yt && !pm.isPlaying()) {
      if (localStorage.getItem("sl-app-ultima")) return; // la de YouTube la guarda y la enseña puente.js, con su minuto
      if (Date.now() - arranque > 2500 && restaurar()) { orden.dormida = true; anunciar(); }
      return;
    }
    if (!ahora || ahora === toca()) { if (orden) orden.dormida = false; return void (ajena.url = ""); }
    // Suena otra que no se ha pedido aquí, como al volver a abrir la app: es la que manda
    if (ajena.url !== ahora) ajena = { url: ahora, desde: Date.now() };
    if (orden && Date.now() - ajena.desde < 600) return;
    if (!orden && guardada?.url === ahora && restaurar()) return;
    const { ruta, numero } = yt ? { ruta: "", numero: "" } : procedencia();
    empezar(ruta, pistaPuesta(), { numero });
  }

  /* ---------- Para la próxima vez que se abra ---------- */
  let guardada = null, guardando = 0;
  try { guardada = JSON.parse(localStorage.getItem(GUARDADO)); } catch { /* no hay */ }
  function guardar() {
    guardando ||= setTimeout(() => {
      guardando = 0;
      if (!toca()) return;
      const desde = Math.max(orden.va - 50, 0), urls = orden.urls.slice(desde, orden.va + 250);
      const pistas = urls.map((url) => { const { titulo, artista, urlArtista, portada, duracion, go, apagada } = orden.pistas.get(url) || {}; return { url, titulo, artista, urlArtista, portada, duracion, go, apagada }; });
      const { ruta, azar, manual, otras } = orden;
      try { localStorage.setItem(GUARDADO, JSON.stringify({ url: toca(), ruta, azar, manual, otras, va: orden.va - desde, pistas })); } catch { /* sin espacio */ }
    }, 800);
  }
  function restaurar() {
    if (orden || !guardada?.pistas?.[guardada.va]) return false;
    const { ruta, azar, manual, otras, va, pistas } = guardada;
    guardada = null;
    orden = { ruta, numero: "", entera: false, intentos: 0, azar, manual, otras, va, urls: pistas.map((p) => p.url), pistas: new Map(pistas.map((p) => [p.url, p])), base: pistas.length > 1 && !otras ? pistas : null, anadidas: new Set(), quitadas: new Set(), desdeInicio: 0 };
    if (!otras) completar(orden);
    cambiado();
    return true;
  }

  /* ---------- Lo que se cuenta a la app ---------- */
  // La que toca se enseña ya, aunque a SoundCloud o a YouTube aún les falte un poco. Lo lee puente.js
  const enlaceDePortada = (portada) => portada?.match(/url\("?([^")]+)/)?.[1] || "";
  let anunciada = null;
  const apuntar = (dato, texto) => { if (RAIZ.dataset[dato] !== texto) { RAIZ.dataset[dato] = texto; return true; } };
  function anunciar() {
    const pista = orden?.pistas.get(objetivo?.url || (orden.dormida ? toca() : ""));
    apuntar("slDormida", orden?.dormida ? "si" : "");
    anunciada = pista ? { url: pista.url, desde: Date.now() } : null;
    const texto = pista ? JSON.stringify({ cancion: pista.url, titulo: pista.titulo, artista: pista.artista, autor: pista.urlArtista || "", portada: enlaceDePortada(pista.portada), duracion: pista.duracion || 0, youtube: !!pista.go, suena: !orden.dormida, cargando: !orden.dormida }) : "";
    if (apuntar("slObjetivo", texto) && texto) document.dispatchEvent(new CustomEvent("sl-app-ya"));
  }
  // Por dónde va de verdad, al milisegundo, y si suena ya o aún está cargando. Lo pide puente.js cada vez que cuenta lo que pasa
  document.addEventListener("sl-app-reloj", () => {
    const sonido = !yt && !objetivo && pm?.getCurrentSound();
    let dato = "";
    try { if (sonido) dato = JSON.stringify({ de: rutaDeSonido(sonido), exacto: Math.round(sonido.currentTime()), total: Math.round((sonido.get("full_duration") || sonido.get("duration") || 0) / 1000), cargando: !!sonido.isPlaying() && !sonido.isActuallyPlaying() }); } catch { /* sin él, el de la barra */ }
    RAIZ.dataset.slReloj = dato;
  });
  function quitarAnuncio() {
    if (anunciada && !orden?.dormida && ((!objetivo && laQueSuena() === anunciada.url) || Date.now() - anunciada.desde > 12000)) { anunciada = null; apuntar("slObjetivo", ""); }
  }

  const nombres = new Map(); // playlist → su nombre
  function cambiado() {
    if (!orden) return;
    const portada = (lugar) => enlaceDePortada(orden.pistas.get(orden.urls[lugar])?.portada);
    apuntar("slLados", JSON.stringify({ de: toca(), antes: portada(orden.va - 1), despues: portada(orden.va + 1) }));
    contarCola();
    guardar();
  }
  // De qué playlist sale lo que suena, para el botón que lleva a ella
  function apuntarLista() {
    const ruta = orden && conNombre(orden.ruta) && !orden.otras ? orden.ruta : "", cual = sinClave(ruta);
    if (ruta.includes("/sets/") && !nombres.has(cual)) {
      const aqui = sinClave(location.pathname) === cual && uno(".fullHero .soundTitle__title")?.textContent.trim();
      nombres.set(cual, aqui || "");
      if (!aqui) COMUN.deTuCuenta("resolve?url=" + encodeURIComponent(location.origin + ruta)).then(({ title }) => nombres.set(cual, title)).catch(() => {});
    }
    apuntar("slLista", ruta ? JSON.stringify({ ruta, nombre: nombres.get(cual) || "" }) : "");
  }

  /* «A continuación», como en la app de SoundCloud: la enseña la app, y aquí se cambia */
  const lugarDetras = (url) => orden.urls.indexOf(url, orden.va + 1);
  const enLaCola = {
    poner(url) { // las que se salta se dan por pasadas
      const lugar = lugarDetras(url);
      if (lugar < 0) return;
      pasos = 0;
      sentido = 1;
      orden.va = lugar;
      orden.anadidas.delete(url);
      ejecutar();
    },
    quitar(url) {
      const lugar = lugarDetras(url);
      if (lugar < 0) return;
      orden.urls.splice(lugar, 1);
      orden.anadidas.delete(url);
      orden.quitadas.add(url);
      cambiado();
    },
    mover(datos) { // «canción detrás-de-cuál»; sin la segunda, la primera
      const [url, tras] = datos.split(" "), lugar = lugarDetras(url);
      if (lugar < 0) return;
      orden.manual = true;
      orden.urls.splice(lugar, 1);
      orden.urls.splice((tras ? lugarDetras(tras) : orden.va) + 1 || orden.va + 1, 0, url);
      cambiado();
    }
  };
  let mirando = false, contada = "";
  function contarCola() {
    if (!mirando) return;
    const detras = orden ? orden.urls.slice(orden.va + 1).map((url) => orden.pistas.get(url)) : [];
    const texto = JSON.stringify(detras.map(({ url, titulo, artista, portada }) => ({ url, titulo, artista, foto: enlaceDePortada(portada).replace(/-(?:t\d+x\d+|large|small|badge|tiny|mini)\.(jpg|png)/, "-t120x120.$1") })));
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

  /* ---------- Lo que pide la app ---------- */
  document.addEventListener("sl-app-orden", ({ detail }) => {
    if (!pm) return;
    if (detail === "salir") { // la app borra después las cookies
      for (const clave of ["sl-lista", "sl-app-ultima", "sl-app-cuenta", "sl-app-marco", "sl-app-inicio-nuevo", GUARDADO]) localStorage.removeItem(clave);
      return void sesion?.logout?.();
    }
    if (detail === "gusta-esta") return darGusta();
    if (detail === "despertar") return void (orden?.dormida && despertar());
    if (detail === "atras") return void (orden ? atras() : pasar(-1));
    const [, que, datos] = detail.match(/^(pasar|cola-\w+):(.*)$/) || [];
    tocado = true;
    if (que === "pasar") return void pasar(+datos);
    if (que === "cola-mirar") { mirando = datos === "si"; contada = ""; return contarCola(); }
    if (que && orden) enLaCola[que.slice(5)]?.(datos);
  });

  /* ---------- La portada de arriba de la playlist ---------- */
  // Mientras suena YouTube, SoundCloud pone ahí la de otra canción, la que tiene preparada. Se tapa en cuanto aparece la
  // cabecera, antes de que se pinte, y también al pasar de canción. El dibujo está en movil.css
  function vestirCabecera() {
    const hero = uno(".fullHero");
    if (!hero) return;
    const suya = orden && !orden.otras && (yt || objetivo) && sinClave(orden.ruta) === sinClave(location.pathname);
    const portada = suya ? enlaceDePortada(orden.pistas.get(toca())?.portada) : "";
    if ((hero.dataset.slCabecera || "") === portada) return;
    if (!portada) return void hero.removeAttribute("data-sl-cabecera");
    hero.dataset.slCabecera = portada;
    // La pequeña ya está bajada de la lista: se ve mientras llega la grande
    hero.style.setProperty("--sl-cabecera", `${enGrande(`url("${portada}")`)}, url("${portada}")`);
  }
  new MutationObserver(vestirCabecera).observe(document, { childList: true, subtree: true });

  /* ---------- En marcha ---------- */
  setInterval(() => { if (buscarGestor()) { vigilar(); quitarAnuncio(); vestirCabecera(); } }, 150);
  let abierta = "", mirada = 0;
  setInterval(() => {
    if (!pm) return;
    // La playlist que abres se trae ya, para saberla entera antes de que pongas nada
    if (location.pathname !== abierta) { abierta = location.pathname; if (conNombre(abierta) && !/\/sets\/?$/.test(abierta)) pedirEntera(abierta); }
    apuntar("slArrancado", orden || !guardada ? "si" : ""); // antes, el play pondría lo que trae SoundCloud y no lo que dejaste
    apuntar("slManda", orden || eleccion || guardada ? "si" : "");
    apuntarLista();
    apuntarGusta();
    marcarTarjetas();
    if (!orden || eleccion) return;
    if (encendido() !== orden.azar) cambiarAzar();
    // Las listas sin nombre, como una búsqueda, crecen al bajar por la página
    if (!orden.otras && !conNombre(orden.ruta) && lista.ruta === orden.ruta && lista.sitio?.isConnected && Date.now() - mirada > 3000) { mirada = Date.now(); guardarLista(lista.sitio); }
    if (!orden.otras && orden.base && !conNombre(orden.ruta) && lista.ruta === orden.ruta && lista.pistas.length > orden.base.length && lugarDe(orden.base[0]?.url) === 0) colocar(orden, [...lista.pistas]);
    if (!orden.llegando && seEspera(orden) && Date.now() - orden.pedida > 2500) completar(orden);
    if (!orden.llegando && orden.va + 3 > orden.urls.length && repite() !== "all") traerOtras();
    // SoundCloud apaga su botón de siguiente cuando se le acaba la cola, y aún quedan canciones
    const boton = uno(".playControls__next:not(.sl-yt)");
    if (boton?.disabled) { boton.disabled = false; boton.classList.remove("disabled", "m-disabled"); }
    // La próxima de YouTube se deja buscada, para que empiece enseguida
    const proxima = orden.pistas.get(orden.urls[orden.va + 1]);
    if (proxima?.go && !objetivo && orden.buscada !== proxima.url) { orden.buscada = proxima.url; buscarVideos(proxima); }
  }, 500);
})();
