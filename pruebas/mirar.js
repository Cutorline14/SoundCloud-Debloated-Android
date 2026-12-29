// El aleatorio de la app en la web real: ¿se sale de la playlist?, ¿repite?, ¿qué hace al acabarse?
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
// Una de cada cuatro se hace pasar por Go+
let deck = leer("baraja.js"); { const a = "    if (pista.go) {\n"; if (deck.split(a).length !== 2) throw new Error("poner"); deck = deck.replace(a, "    if (pista.go = window.esGoDePega(url)) {\n"); }
const codigo = `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js").replace("if (vigilada.tuya ||", "if (true ||")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("cancion.js")}\n${g.slice(0, fin)}${deck.replace("  setInterval(() => {\n    if (!buscarGestor())", "  window.mirarBaraja = () => ({ orden: baraja?.orden, va: baraja?.va, otras: baraja?.otras, siguen: baraja?.siguen?.length, gos: baraja && [...baraja.pistas.values()].filter((p) => p.go).length, pm }); window.piezas = () => JSON.stringify({ acciones: !!acciones, MeGusta: !!MeGusta, dentro: sesion?.isLoggedIn(), datos: COMUN.deLaQueSuena()?.id, gustadas: !!gustadas, listas: gustadas?.listas }); window.directo = async (ruta) => { const datos = await datosDe(ruta), suyas = new MeGusta(), sale = []; suyas._fetchDefer = null; await suyas.fetch(); sale.push(!!suyas.get(datos.id)); for (const si of [true, false]) { await new Promise((ok, mal) => acciones.like(new Sonido(datos), !suyas.get(datos.id)).then(ok, mal)); sale.push(!!suyas.get(datos.id)); } return datos.title + String.fromCharCode(32) + sale.join(); }; window.quien = () => laQueSuena(); window.acabaYt = () => alTerminarYoutube(); window.ytPista = () => yt.pista; window.ytAhora = () => yt && { url: yt.pista.url, espera: yt.espera };\n  setInterval(() => {\n    if (!buscarGestor())")}${g.slice(fin)}\n})();`;
if (!codigo.includes("mirarBaraja")) throw new Error("sin chivato");
(async () => {
  const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), ctx = await nav.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", bypassCSP: true });
  const p = await ctx.newPage(), di = (...x) => console.log("MIRA", ...x);
  p.on("pageerror", (e) => !/aditude|NetworkError/.test(String(e.stack)) && di("ERROR", String(e.stack || e).slice(0, 300).replace(/\n/g, " ")));
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" });
  const listas = await p.evaluate(async () => {
    const html = await (await fetch("/monstercat")).text(), c = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((d) => d.hydratable === "apiClient").data.id;
    const api = async (r) => (await fetch("https://api-v2.soundcloud.com/" + r + "&client_id=" + c)).json(), v = [];
    for (const l of (await api("users/8553751/playlists_without_albums?limit=50")).collection) if (l.track_count >= 9 && l.track_count <= 16) v.push({ ruta: new URL(l.permalink_url).pathname, total: l.track_count });
    return v.slice(0, 5);
  });
  di("LISTAS", JSON.stringify(listas));
  const { ruta } = listas[0];
  await ctx.route((u) => u.hostname === "soundcloud.com" && u.pathname === ruta, async (r) => {
    if (r.request().resourceType() !== "document") return r.continue();
    const res = await r.fetch(), h = { ...res.headers() }; delete h["content-security-policy"]; delete h["content-length"]; delete h["content-encoding"];
    await r.fulfill({ status: res.status(), headers: h, body: (await res.text()).replace(/<head[^>]*>/i, (m) => m + "<script>" + codigo.replace(/<\/script/gi, "<\\/script") + "</script>") });
  });
  await p.goto("https://soundcloud.com" + ruta, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(8000);
  await p.evaluate(() => { window.esGoDePega = (u) => [...u].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7) % 3 === 0; });
  const estado = () => p.evaluate(() => { const seg = window.mirarBaraja?.()?.pm?.getCurrentSound?.()?.currentTime?.(); const b = window.mirarBaraja?.(), pm = b?.pm; return { seg: Math.round((seg || 0) / 1000), suena: window.quien?.(), va: b?.va, cuantas: b?.orden?.length, gos: b?.gos, otras: b?.otras, siguen: b?.siguen, repite: pm?.getQueueState().repeatMode, enBarra: document.querySelector(".playControls .playbackSoundBadge__titleLink")?.title, yt: !!document.querySelector(".playControls.sl-con-yt"), activo: document.querySelector(".playControls__play:not(.sl-yt)")?.classList.contains("playing") }; });
  const siguiente = () => p.evaluate(() => [...document.querySelectorAll(".playControls__next")].find((b) => b.getClientRects().length)?.click());
  for (let i = 0; i < 20 && !(await p.evaluate(() => window.piezas && JSON.parse(window.piezas()).acciones)); i++) await p.waitForTimeout(1000);
  await ctx.route(/track_likes/, async (r) => { di("PIDE", r.request().method(), r.request().url().replace(/client_id=\w+/, "").slice(0, 110)); await r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "https://soundcloud.com", "access-control-allow-credentials": "true", "access-control-allow-headers": "*,authorization,content-type", "access-control-allow-methods": "GET,PUT,DELETE,OPTIONS" }, body: r.request().method() === "GET" ? '{"collection":[],"next_href":null}' : '"ok"' }); });
  await p.evaluate(() => { let req; const id = "x" + Date.now(); window.webpackJsonp.push([[id], { [id]: (m, e, r) => { req = r; } }, [[id]]]); const c = req(18), g = req(4), get = g.get; c.isLoggedIn = () => true; c.currentUserId = () => 1; g.get = function (k) { return k === "me" ? new Proxy({ id: 1 }, { get: (o, n) => (n in o ? o[n] : () => false) }) : get.apply(this, arguments); }; });
  await p.evaluate(() => { let req; const id = "x" + Date.now(); window.webpackJsonp.push([[id], { [id]: (m, e, r) => { req = r; } }, [[id]]]); for (const { exports: e } of Object.values(req.c)) if (typeof e === "function" && e.prototype?.readEndpoint === "soundLikesIds") new e()._fetchDefer = null; });

  di("DIRECTO", await p.evaluate(() => window.directo("/monstercat/sullivan-king-wooli-let-me-go")).catch((e) => String(e).slice(0, 400)));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
