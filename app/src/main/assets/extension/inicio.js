/* ---------- Inicio, siempre a mano ---------- */
// Inicio es una página dentro de un marco. SoundCloud lo pide cuando ya ha arrancado entero, que en el móvil son varios segundos, y
// lo tira al cambiar de sección, así que cada vez se carga desde cero. Aquí el marco es nuestro: se pide nada más abrir la app,
// vive fuera de la página de SoundCloud y al volver a Inicio ya está puesto. SoundCloud lo usa como si lo hubiera hecho él.
if (EN_LA_PRINCIPAL) {
  const RECUERDO = GUARDADO + "marco", ID = "sl-app-marco", CADUCA = 30 * 60000; // al volver más tarde, se le piden novedades
  const enInicio = () => /^\/(discover)?$/.test(location.pathname);
  const medidas = { arriba: 0, alto: 1600, total: 1600 };
  let caja = null, marco = null, hueco = null, puesto = 0;
  let gestor = null, listo = false, recados = []; // lo que dice el marco antes de que SoundCloud lo escuche

  function crear(direccion) {
    const nuevo = document.createElement("iframe"), sello = crypto.randomUUID(), url = new URL(direccion, location.origin);
    url.searchParams.set("webi_embed_id", sello);
    nuevo.setAttribute("data-webi-embed-id", sello);
    nuevo.allow = "clipboard-write; downloads; forms;";
    nuevo.src = url.href;
    montar(nuevo);
  }
  function montar(nuevo) {
    caja?.remove();
    caja = document.createElement("div");
    caja.id = "sl-app-inicio";
    marco = nuevo;
    marco.id = ID;
    listo = false;
    recados = [];
    puesto = Date.now();
    caja.append(marco);
    document.body.append(caja);
    medir();
    colocar();
    const este = marco;
    // Si no contesta, se intenta otra vez; y si tampoco, se deja como lo haga SoundCloud
    setTimeout(() => { if (este === marco && !listo) este.src = este.src; }, 12000);
    setTimeout(() => { if (este === marco && !listo) { soltar(); localStorage.removeItem(RECUERDO); } }, 30000);
  }
  function soltar() { caja?.remove(); caja = marco = hueco = gestor = null; }

  function medir() {
    if (!marco) return;
    marco.height = medidas.total;
    caja.style.height = medidas.alto + "px";
    if (hueco) hueco.style.height = medidas.alto + "px";
  }
  /** Se pone encima del hueco que le deja SoundCloud, o donde estuvo la última vez si aún no hay. */
  function colocar() {
    if (!caja) return;
    if (!caja.isConnected) return void soltar();
    const antiguo = document.querySelector("#content .mixedSelectionModule")?.getClientRects().length; // a esta cuenta le toca el Inicio de antes
    const visible = enInicio() && !antiguo;
    caja.toggleAttribute("data-sl-visto", visible);
    if (!visible || !hueco?.isConnected) return;
    const arriba = Math.max(0, Math.round(hueco.getBoundingClientRect().top + scrollY));
    if (arriba !== medidas.arriba && hueco.offsetWidth) { medidas.arriba = arriba; recordar(); }
    caja.style.top = medidas.arriba + "px";
  }
  function recordar() { if (marco) localStorage.setItem(RECUERDO, JSON.stringify({ direccion: marco.src, ...medidas })); }

  window.addEventListener("message", ({ source, origin, data }) => {
    if (!marco || source !== marco.contentWindow || origin !== location.origin || !data?.kind) return;
    if (data.kind === "set-height") {
      Object.assign(medidas, { alto: data.height, total: data.totalHeight || data.height });
      medir();
      recordar();
    } else if (data.kind === "ready") { listo = true; recordar(); }
    else if (!gestor) recados.push(data);
  });

  // SoundCloud tiene una pieza que hace el marco y habla con él. Al crearla se le da el nuestro
  Object.defineProperty(Object.prototype, "initializeWithContainer", {
    configurable: true,
    set(suya) {
      delete Object.prototype.initializeWithContainer;
      const nuestra = function () {
        if (this._options?.id !== "home-sdui-embed") return suya.call(this);
        try {
          if (marco) this._options.preRenderedIframeId = ID; // lo busca por su nombre y no hace otro
          const viejo = !!marco && Date.now() - puesto > CADUCA, este = this.initialize();
          if (este !== marco) montar(este);
          gestor = this;
          hueco = document.createElement("div");
          hueco.style.position = "relative";
          this._containerElement = hueco;
          medir();
          const decir = (data) => this._handleMessageEvent({ data, origin: location.origin, source: marco.contentWindow });
          if (listo) decir({ kind: "ready" });
          for (const recado of recados.splice(0)) decir(recado);
          if (viejo) { puesto = Date.now(); this.refresh?.(0); }
          requestAnimationFrame(colocar);
          return hueco;
        } catch (e) {
          soltar();
          avisarApp("inicio:" + e);
          return suya.call(this);
        }
      };
      Object.defineProperty(this, "initializeWithContainer", { value: nuestra, configurable: true, writable: true, enumerable: true });
    }
  });
  // Para saber qué Inicio toca, SoundCloud pregunta fuera, y si tardan en contestarle pone el de antes. Si esta cuenta ya ha tenido el nuevo, no hay duda
  Object.defineProperty(Object.prototype, "showHomeSduiEmbed", {
    configurable: true,
    set(si) { Object.defineProperty(this, "showHomeSduiEmbed", { value: si || (!!localStorage.getItem(RECUERDO) && COMUN.conCuenta()), configurable: true, writable: true, enumerable: true }); }
  });

  // Se pide en cuanto hay dónde ponerlo. Si la app se abre en otra página, un poco después, para no estorbarle
  let guardado = null;
  try { guardado = JSON.parse(localStorage.getItem(RECUERDO)); } catch { /* no hay */ }
  if (guardado?.direccion && COMUN.conCuenta()) {
    const { direccion, ...antes } = guardado;
    Object.assign(medidas, antes);
    const pedirlo = () => { if (!marco) crear(direccion); };
    const alHaberSitio = () => (enInicio() ? pedirlo() : setTimeout(pedirlo, 5000));
    if (document.body) alHaberSitio();
    else new MutationObserver((_, ojo) => { if (document.body) { ojo.disconnect(); alHaberSitio(); } }).observe(document.documentElement, { childList: true });
  }
  setInterval(colocar, 100);
}
