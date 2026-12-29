// El aleatorio de la app en la web real: ¿se sale de la playlist?, ¿repite?, ¿qué hace al acabarse?
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
// Una de cada cuatro se hace pasar por Go+
let deck = leer("baraja.js"); { const a = "    if (pista.go) {\n"; if (deck.split(a).length !== 2) throw new Error("poner"); deck = deck.replace(a, "    if (pista.go = window.esGoDePega(url)) {\n"); }
const codigo = `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("cancion.js")}\n${g.slice(0, fin)}${deck.replace("  setInterval(() => {\n    if (!buscarGestor())", "  window.mirarBaraja = () => ({ orden: baraja?.orden, va: baraja?.va, otras: baraja?.otras, siguen: baraja?.siguen?.length, gos: baraja && [...baraja.pistas.values()].filter((p) => p.go).length, pm }); window.quien = () => laQueSuena(); window.acabaYt = () => alTerminarYoutube(); window.ytPista = () => yt.pista; window.ytAhora = () => yt && { url: yt.pista.url, espera: yt.espera };\n  setInterval(() => {\n    if (!buscarGestor())")}${g.slice(fin)}\n})();`;
if (!codigo.includes("mirarBaraja")) throw new Error("sin chivato");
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
  await p.evaluate(() => { window.esGoDePega = (u) => [...u].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7) % 3 === 0; });
  await p.evaluate(() => setInterval(() => document.querySelector(".auth-modal .modal__closeButton")?.click(), 400));
  const estado = () => p.evaluate(() => { const seg = window.mirarBaraja?.()?.pm?.getCurrentSound?.()?.currentTime?.(); const b = window.mirarBaraja?.(), pm = b?.pm; return { seg: Math.round((seg || 0) / 1000), suena: window.quien?.(), va: b?.va, cuantas: b?.orden?.length, gos: b?.gos, otras: b?.otras, siguen: b?.siguen, repite: pm?.getQueueState().repeatMode, enBarra: document.querySelector(".playControls .playbackSoundBadge__titleLink")?.title, yt: !!document.querySelector(".playControls.sl-con-yt"), activo: document.querySelector(".playControls__play:not(.sl-yt)")?.classList.contains("playing") }; });
  const siguiente = () => p.evaluate(() => [...document.querySelectorAll(".playControls__next")].find((b) => b.getClientRects().length)?.click());
  for (let i = 0; i < 9 && !(await estado()).activo; i++) { await p.evaluate(() => { [...document.querySelectorAll(".modal__closeButton")].forEach((b) => b.click()); document.querySelector(".fullHero .sc-button-play, .soundTitle .sc-button-play")?.click(); }); await p.waitForTimeout(4000); }
  di("INICIO", JSON.stringify(await estado()));
  await p.evaluate(() => document.querySelector(".shuffleControl").click()); await p.waitForTimeout(700); await siguiente(); await p.waitForTimeout(4500);
  const e0 = await estado(); di("BARAJADA", JSON.stringify(e0));
  await p.evaluate(() => { const pm = window.mirarBaraja().pm; window.apuntes = []; const ver = (x) => x && x.get("title").slice(0, 30) + " pl=" + x.isPlayable() + " t=" + Math.round(x.currentTime() / 1000) + "/" + Math.round(x.duration() / 1000); const o = pm.playNext; pm.playNext = function (c) { window.apuntes.push((c?.userInitiated ? "TU " : "SOLO ") + ver(pm.getCurrentSound())); return o.call(this, c); }; });
  const deLista = new Set(await p.evaluate(() => window.mirarBaraja().orden)), vistas = [e0.suena];
  const paso = async (como, espera = 3500) => { await siguiente(); await p.waitForTimeout(espera); const e = await estado(); vistas.push(e.suena); di(como, JSON.stringify([e.suena, e.enBarra, e.yt ? "YT" : "SC", e.activo, e.seg + "s", e.va + "/" + e.cuantas, e.otras ? "OTRAS" : "", deLista.has(e.suena) ? "dentro" : "FUERA"])); return e; };
  // Las de YouTube que se acaban solas, y las normales que se acaban solas
  await p.evaluate(() => { window.mirarBaraja().pm.setRepeatMode("all"); document.querySelector(".shuffleControl").click(); }); await p.waitForTimeout(1500); await p.evaluate(() => document.querySelector(".shuffleControl").click()); await p.waitForTimeout(3500);
  const orden = []; for (let i = 0; i < e0.cuantas; i++) {
    const e = await estado(); orden.push(e.suena);
    if (e.yt) { await p.evaluate(async () => { const m = window.mirarBaraja(), va = m.va; const f = [...document.querySelectorAll("#sl-youtube .sl-cabecera button")][0]; const pista = JSON.parse(JSON.stringify(window.ytPista())); pista.go = pista.apagada = true; document.documentElement.setAttribute("data-sl-reintento", ""); f.click(); await new Promise((s) => setTimeout(s, 300)); window.postMessage(JSON.stringify({ sl: "saltar", pista, parte: 0 }), location.origin); setTimeout(() => document.documentElement.removeAttribute("data-sl-reintento"), 400); }); await p.waitForTimeout(2500); const r = await estado(); di("  REINTENTO", r.suena === e.suena, r.va === e.va); await p.evaluate(() => window.acabaYt()); } else await p.evaluate(() => { const x = window.mirarBaraja().pm.getCurrentSound(); x.seek(x.duration() - 4000); });
    for (let n = 0; n < 40 && (await estado()).suena === e.suena; n++) await p.waitForTimeout(500); await p.waitForTimeout(3500); const d = await estado(); di("SOLA", e.yt ? "YT" : "SC", "->", d.yt ? "YT" : "SC", d.suena, d.enBarra, "activo", d.activo, d.seg + "s", d.va + "/" + d.cuantas, deLista.has(d.suena) ? "dentro" : "FUERA");
  }
  di("RESUMEN solas: distintas", new Set(orden).size, "de", e0.cuantas);
  const ant = await estado(); await siguiente(); await p.waitForTimeout(3000); await p.evaluate(() => { const b = window.mirarBaraja(); if (!window.ytAhora()) b.pm.getCurrentSound()?.seek(0); [...document.querySelectorAll(".playControls__prev")].find((b) => b.getClientRects().length)?.click(); }); await p.waitForTimeout(4000); di("ANTERIOR", (await estado()).suena === ant.suena, JSON.stringify([ant.suena, (await estado()).suena]));
  await p.evaluate(() => document.querySelector(".shuffleControl").click()); await p.waitForTimeout(1500); const q = await estado(); await siguiente(); await p.waitForTimeout(4500); di("SIN ALEATORIO", q.suena, "->", JSON.stringify(await estado()));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
