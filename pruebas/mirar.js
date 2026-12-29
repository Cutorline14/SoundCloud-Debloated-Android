// El aleatorio de la app en la web real: ¿se sale de la playlist?, ¿repite?, ¿qué hace al acabarse?
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
// Una de cada cuatro se hace pasar por Go+
let deck = leer("baraja.js"); { const a = "    if (pista.go) {\n"; if (deck.split(a).length !== 2) throw new Error("poner"); deck = deck.replace(a, "    if (pista.go = window.esGoDePega(url)) {\n"); }
const codigo = `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js").replace("if (vigilada.tuya ||", "if (true ||")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("cancion.js")}\n${g.slice(0, fin)}${deck.replace("  setInterval(() => {\n    if (!buscarGestor())", "  window.mirarBaraja = () => ({ orden: baraja?.orden, va: baraja?.va, otras: baraja?.otras, siguen: baraja?.siguen?.length, gos: baraja && [...baraja.pistas.values()].filter((p) => p.go).length, pm }); window.piezas = () => JSON.stringify({ acciones: !!acciones, MeGusta: !!MeGusta, dentro: sesion?.isLoggedIn(), datos: COMUN.deLaQueSuena()?.id, gustadas: !!gustadas, listas: gustadas?.listas }); window.quien = () => laQueSuena(); window.acabaYt = () => alTerminarYoutube(); window.ytPista = () => yt.pista; window.ytAhora = () => yt && { url: yt.pista.url, espera: yt.espera };\n  setInterval(() => {\n    if (!buscarGestor())")}${g.slice(fin)}\n})();`;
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
  for (let v = 0; v < 4 && !(await estado()).activo; v++) {
    if (v) { await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForTimeout(8000); await p.evaluate(() => { window.esGoDePega = () => false; }); }
    for (let i = 0; i < 5 && !(await estado()).activo; i++) { await p.evaluate(() => document.querySelectorAll(".sc-button-play")[1]?.click()); await p.waitForTimeout(3500); await p.evaluate(() => document.querySelector(".modal__closeButton")?.click()); await p.waitForTimeout(2000); }
  }
  await p.evaluate(() => setInterval(() => document.querySelector(".modal__closeButton")?.click(), 2500));
  di("INICIO", JSON.stringify(await estado()), await p.evaluate(() => [document.querySelectorAll(".trackItem").length, [...document.querySelectorAll(".sc-button-play")].slice(0, 3).map((b) => b.className).join(" / "), document.body.innerText.slice(0, 200).replace(/\n/g, " ")].join(" ## ")));
  // Lo que enseñaría la app en «A continuación»
  await p.evaluate(() => { window.pega = window.esGoDePega; window.esGoDePega = () => false; document.addEventListener("sl-app-avisa", ({ detail }) => { if (detail.startsWith("cola:")) window.laCola = JSON.parse(detail.slice(5)); else if (!/^(onda|comentarios)/.test(detail)) (window.avisos ||= []).push(detail.slice(0, 120)); }); });
  const orden = async (detail, t = 1200) => { await p.evaluate((detail) => document.dispatchEvent(new CustomEvent("sl-app-orden", { detail })), detail); await p.waitForTimeout(t); };
  const cola = () => p.evaluate(() => (window.laCola || []).map((x) => x.url)), corta = (u) => (u || "").split("/").pop().slice(0, 22);
  await orden("cola-mirar:si", 5000);
  let c = await cola(); di("COLA", c.length, c.map(corta).join(" | ")); di("UNA", JSON.stringify(await p.evaluate(() => window.laCola?.[0])));
  const toca = async (como, esperada, t = 4500) => { await siguiente(); await p.waitForTimeout(t); const e = await estado(); di(como, e.suena === esperada ? "BIEN" : "MAL", corta(e.suena), "esperada", corta(esperada), e.enBarra, e.yt ? "YT" : "SC", "activo", e.activo, "quedan", (await cola()).length); };
  await toca("SIN TOCAR", c[0]);
  c = await cola(); await orden("cola-mover:" + c[4]); await orden(`cola-mover:${c[0]} ${c[2]}`); await orden("cola-quitar:" + c[1]);
  const d = await cola(); di("MOVIDA", JSON.stringify(d) === JSON.stringify([c[4], c[2], c[0], c[3], ...c.slice(5)]) ? "BIEN" : "MAL", d.length, d.map(corta).join(" | "));
  await toca("1a", d[0]); await toca("2a", d[1]);
  await p.evaluate(() => [...document.querySelectorAll(".playControls__prev")].find((b) => b.getClientRects().length)?.click()); await p.waitForTimeout(4500); { const e = await estado(); di("ANTERIOR", e.suena === d[0] ? "BIEN" : "MAL", corta(e.suena)); }
  let f = await cola(); await orden("cola-poner:" + f[3], 5000); { const e = await estado(), q = await cola(); di("ELEGIDA", e.suena === f[3] ? "BIEN" : "MAL", corta(e.suena), "sigue", q[0] === f[4] ? "BIEN" : "MAL", q.length); }
  // Una de YouTube en medio
  f = await cola(); await p.evaluate((u) => { window.esGoDePega = (x) => x === u; }, f[0]); await toca("A YOUTUBE", f[0], 7000);
  f = await cola(); await toca("TRAS YOUTUBE", f[0], 6000);
  await p.evaluate(() => { window.esGoDePega = () => false; document.querySelector(".shuffleControl").click(); }); await p.waitForTimeout(5000);
  f = await cola(); di("ALEATORIO", f.length, f.map(corta).join(" | ")); await toca("BARAJADA", f[0]); f = await cola(); await orden(`cola-mover:${f[3]}`); await toca("BARAJADA MOVIDA", f[3]);
  await p.evaluate(() => document.querySelector(".shuffleControl").click()); await p.waitForTimeout(3000); f = await cola(); di("SIN ALEATORIO", corta((await estado()).suena), "->", f.length, f.map(corta).join(" | ")); await toca("SEGUIDA", f[0]);
  // El corazón, con una cuenta de mentira: ninguna petición sale de aquí
  p.on("request", (r) => /api|track_likes/.test(r.url()) && di("SALE", r.method(), r.url().slice(0, 120))); p.on("requestfailed", (r) => /api|track_likes/.test(r.url()) && di("FALLA", r.url().slice(0, 120), r.failure()?.errorText));
  await ctx.route(/track_likes/, async (r) => { di("PIDE", r.request().method(), r.request().url().replace(/client_id=\w+/, "").slice(0, 110)); await r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "https://soundcloud.com", "access-control-allow-credentials": "true", "access-control-allow-headers": "*,authorization,content-type", "access-control-allow-methods": "GET,PUT,DELETE,OPTIONS" }, body: r.request().method() === "GET" ? '{"collection":[],"next_href":null}' : '"ok"' }); });
  await p.evaluate(() => { let req; const id = "x" + Date.now(); window.webpackJsonp.push([[id], { [id]: (m, e, r) => { req = r; } }, [[id]]]); const c = req(18), g = req(4), get = g.get; c.isLoggedIn = () => true; c.currentUserId = () => 1; g.get = function (k) { return k === "me" ? { id: 1 } : get.apply(this, arguments); }; });
  f = await cola(); await p.evaluate((u) => { window.esGoDePega = (x) => x === u; }, f[0]); await toca("OTRA DE YOUTUBE", f[0], 5000);
  const gusta = () => p.evaluate(() => document.documentElement.dataset.slGusta);
  for (let i = 0; i < 8 && !(await gusta()); i++) await p.waitForTimeout(1000);
  di("CLASE", (await p.evaluate(() => { let req; const id = "x" + Date.now(); window.webpackJsonp.push([[id], { [id]: (m, e, r) => { req = r; } }, [[id]]]); let c; for (const { exports: e } of Object.values(req.c)) if (typeof e === "function" && e.prototype?.readEndpoint === "soundLikesIds") c = e; const q = c.prototype, x = new c(); return ["fetch", "read", "_fetch", "sync", "setRemote", "get", "url", "constructor", "getReadEndpointQueryParams"].map((n) => n + "=" + String(q[n]).slice(0, 900)).join(" ;; ") + " ESTADO " + Object.keys(x).map((k) => k + ":" + String(x[k]).slice(0, 60)).join(); })).replace(/\n/g, " "));
  di("PIEZAS", await p.evaluate(() => window.piezas?.()));
  di("CORAZON antes", await gusta(), JSON.stringify(await estado())); await orden("gusta-esta", 2500); di("CORAZON dado", await gusta()); await orden("gusta-esta", 2500); di("CORAZON quitado", await gusta());
  di("AVISOS", JSON.stringify(await p.evaluate(() => window.avisos)));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
