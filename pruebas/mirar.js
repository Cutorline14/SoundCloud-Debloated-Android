// El aleatorio de la app en la web real: ¿se sale de la playlist?, ¿repite?, ¿qué hace al acabarse?
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const SIN = !!process.env.SIN, g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
// Una de cada cuatro se hace pasar por Go+
let deck = leer("baraja.js"); { const a = "    for (const pista of nuevas) {\n"; if (!deck.includes(a)) throw new Error("meter"); deck = deck.replace(a, a + "      if ([...pista.url].reduce((n, c) => n + c.charCodeAt(0), 0) % 4 === 0) pista.go = pista.apagada = true;\n"); }
const codigo = `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("cancion.js")}\n${g.slice(0, fin)}${SIN ? "" : deck.replace("  setInterval(() => {\n    if (!buscarGestor())", "  window.mirarBaraja = () => ({ orden: baraja?.orden, va: baraja?.va, otras: baraja?.otras, siguen: baraja?.siguen?.length, gos: baraja && [...baraja.pistas.values()].filter((p) => p.go).length, pm }); window.quien = () => laQueSuena();\n  setInterval(() => {\n    if (!buscarGestor())")}${g.slice(fin)}\n})();`;
if (!SIN && !codigo.includes("mirarBaraja")) throw new Error("sin chivato");
(async () => {
  const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), ctx = await nav.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", bypassCSP: true });
  const p = await ctx.newPage(), di = (...x) => console.log("MIRA", ...x);
  p.on("pageerror", (e) => di("ERROR", String(e.stack || e).slice(0, 400)));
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
  await p.evaluate(() => setInterval(() => document.querySelector(".auth-modal .modal__closeButton")?.click(), 400));
  const estado = () => p.evaluate(() => { const b = window.mirarBaraja?.(), pm = b?.pm; return { suena: window.quien?.(), va: b?.va, cuantas: b?.orden?.length, gos: b?.gos, otras: b?.otras, siguen: b?.siguen, repite: pm?.getQueueState().repeatMode, enBarra: document.querySelector(".playControls .playbackSoundBadge__titleLink")?.title, yt: !!document.querySelector(".playControls.sl-con-yt"), activo: document.querySelector(".playControls__play:not(.sl-yt)")?.classList.contains("playing") }; });
  const siguiente = () => p.evaluate(() => [...document.querySelectorAll(".playControls__next")].find((b) => b.getClientRects().length)?.click());
  const chivar = () => p.evaluate(() => {
    let r; const id = "m" + Date.now(); window.webpackJsonp.push([[id], { [id]: (m, e, q) => { r = q; } }, [[id]]]);
    const pm = Object.values(r.c).map((m) => m.exports).find((e) => typeof e?.toggleShuffle === "function" && typeof e.playNext === "function"); window.gestor = pm; window.apuntes = [];
    const ver = (s) => s && [s.get("title"), "pl=" + s.isPlayable(), "motivo=" + JSON.stringify(s.getUnavailableReason?.()), "t=" + Math.round(s.currentTime()) + "/" + s.duration(), s.get("policy"), "encr=" + (s.get("media")?.transcodings || []).map((t) => t.format.protocol + (t.snipped ? "!" : "")).join("+")].join(" ");
    for (const n of ["playNext", "setCurrentItem"]) { const o = pm[n]; pm[n] = function (...x) { window.apuntes.push(Math.round(performance.now()) + " " + n + " " + (n === "playNext" ? JSON.stringify(x[0]?.userInitiated) + " estando " + ver(pm.getCurrentSound()) + " <- " + new Error().stack.split("\n").slice(1, 6).map((l) => l.replace(/@.*\/(?=[^/]*$)/, "@").slice(0, 60)).join(" < ") : "a " + ver(x[0].sound))); return o.apply(this, x); }; }
  });
  const contar = async (t) => { for (const x of await p.evaluate(() => window.apuntes.splice(0))) di("  ", t, x); };
  await chivar();
  for (let i = 0; i < 5 && !(await p.evaluate(() => window.gestor.isPlaying())); i++) { await p.evaluate(() => [...document.querySelectorAll(".trackItem .sc-button-play:not(.sc-button-disabled)")][0]?.click()); await p.waitForTimeout(4000); }
  await contar("inicio"); di("INICIO", JSON.stringify(await estado()));
  if (process.env.SIN) di("SIN BARAJA");
  await p.evaluate(() => document.querySelector(".shuffleControl").click()); await p.waitForTimeout(5000); await contar("barajar"); di("BARAJADA", JSON.stringify(await estado()));
  for (let i = 0; i < 5; i++) { await siguiente(); await p.waitForTimeout(6000); await contar("paso"); di("PASO", JSON.stringify(await estado())); }
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
