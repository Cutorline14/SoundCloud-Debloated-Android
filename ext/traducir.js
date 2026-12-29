/* ---------- Los comentarios traducidos en la página de una canción ---------- */
// La página principal lee los comentarios de la canción abierta y se los cuenta a la app, que los traduce si lo tienes
// encendido. Al volver, cada texto que se ve en la página y es uno de ellos se cambia por su traducción. Se reconocen por el
// propio texto, no por el sitio: así vale para la página de móvil, que va en un marco, y para la otra.
{
  const traducidos = new Map(), puestos = new Map(); // original → traducido; y nodo → lo que decía y lo que dice
  const junto = (texto) => texto.replace(/\s+/g, " ").trim();
  // Con los mismos espacios alrededor: detrás de una mención va uno
  const cambiado = (texto) => { const nuevo = traducidos.get(junto(texto)); return nuevo && texto.match(/^\s*/)[0] + nuevo + texto.match(/\s*$/)[0]; };
  const FUERA = "a, button, input, textarea, h1, h2, h3, header, nav, script, style, time, .playControls";

  function pintarTraducidos() {
    for (const [nodo, { antes, ahora }] of puestos) {
      if (nodo.isConnected && nodo.data === ahora) {
        if (cambiado(antes) === ahora) continue;
        nodo.data = antes; // ya no toca, o toca en otro idioma
      }
      puestos.delete(nodo);
    }
    if (!traducidos.size || !document.body) return;
    const andar = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (andar.nextNode()) {
      const nodo = andar.currentNode, ahora = !puestos.has(nodo) && cambiado(nodo.data);
      if (!ahora || nodo.parentElement.closest(FUERA)) continue;
      puestos.set(nodo, { antes: nodo.data, ahora });
      nodo.data = ahora;
    }
  }
  function recibir(pares) {
    traducidos.clear();
    for (const [original, traducido] of pares) traducidos.set(original, traducido);
    pintarTraducidos();
  }

  let espera = 0;
  new MutationObserver(() => { if (traducidos.size) espera ||= setTimeout(() => { espera = 0; pintarTraducidos(); }, 150); }).observe(document, { subtree: true, childList: true, characterData: true });

  if (EN_LA_PRINCIPAL) {
    let abierta = "", comentarios = [], pares = [];
    const repartir = () => {
      recibir(pares);
      for (const marco of document.querySelectorAll('iframe[src*="/n/"]')) marco.contentWindow?.postMessage(JSON.stringify({ sl: "traducidos", pares }), location.origin);
    };
    setInterval(async () => {
      const ruta = COMUN.esCancion(location.pathname) ? location.pathname : "";
      if (ruta === abierta) return;
      abierta = ruta;
      pares = [];
      repartir();
      if (!ruta) return avisarApp("pagina:{}");
      const lista = await COMUN.comentariosDe(ruta).catch(() => []);
      if (ruta !== abierta) return;
      comentarios = lista;
      avisarApp("pagina:" + JSON.stringify({ ruta, textos: lista.map((c) => c.texto) }));
    }, 500);
    document.addEventListener("sl-app-orden", ({ detail }) => {
      if (!detail.startsWith("traducidos:")) return;
      const { ruta, textos } = JSON.parse(detail.slice(11));
      if (ruta !== abierta) return;
      pares = comentarios.filter((c) => textos[c.texto]).flatMap(({ texto, antes }) => {
        const nuevo = textos[texto], lineas = texto.split("\n"), nuevas = nuevo.split("\n"); // cada línea puede ir en su párrafo
        return [[texto, nuevo], ...[antes, antes.replace(/^\s*@[\w-]+/, "")].filter((a) => a.trim()).map((a) => [a + texto, a.trimStart() + nuevo]), ...(lineas.length > 1 && lineas.length === nuevas.length ? lineas.map((l, i) => [l, nuevas[i]]) : [])];
      }).map(([original, traducido]) => [junto(original), traducido]).filter(([original]) => original);
      repartir();
    });
    // Un marco recién abierto saluda: se le da lo que haya
    window.addEventListener("message", ({ origin, data }) => { if (origin === location.origin && data === '{"sl":"hola"}') repartir(); });
  } else window.addEventListener("message", ({ origin, data }) => {
    if (origin === location.origin && typeof data === "string" && data.startsWith('{"sl":"traducidos"')) recibir(JSON.parse(data).pares);
  });
}
