// El aleatorio de la app en la web real: ¿se sale de la playlist?, ¿repite?, ¿qué hace al acabarse?
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
// Una de cada cuatro se hace pasar por Go+
let deck = leer("baraja.js"); { const a = "    if (pista.go) {\n"; if (deck.split(a).length !== 2) throw new Error("poner"); deck = deck.replace(a, "    if (pista.go = window.esGoDePega(url)) {\n"); }
const codigo = `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js").replace("if (vigilada.tuya ||", "if (true ||")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("traducir.js")}\n${leer("cancion.js")}\n${g.slice(0, fin)}${deck.replace("  setInterval(() => {\n    if (!buscarGestor())", "  window.mirarBaraja = () => ({ orden: baraja?.orden, va: baraja?.va, otras: baraja?.otras, siguen: baraja?.siguen?.length, gos: baraja && [...baraja.pistas.values()].filter((p) => p.go).length, pm }); window.piezas = () => JSON.stringify({ acciones: !!acciones, MeGusta: !!MeGusta, dentro: sesion?.isLoggedIn(), datos: COMUN.deLaQueSuena()?.id, gustadas: !!gustadas, listas: gustadas?.listas }); window.quien = () => laQueSuena(); window.acabaYt = () => alTerminarYoutube(); window.ytPista = () => yt.pista; window.ytAhora = () => yt && { url: yt.pista.url, espera: yt.espera };\n  setInterval(() => {\n    if (!buscarGestor())")}${g.slice(fin)}\n})();`;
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
  const LISTA = await p.evaluate(async () => { const d = JSON.parse((await (await fetch(location.pathname)).text()).match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]), c = d.find((x) => x.hydratable === "apiClient").data.id, l = d.find((x) => x.hydratable === "playlist").data.tracks.map((t) => t.id); const t = await (await fetch(`https://api-v2.soundcloud.com/tracks?ids=${l.join()}&client_id=${c}`)).json(); return l.map((id) => new URL(t.find((x) => x.id === id).permalink_url).pathname); });
  const corta = (u) => (u || "").split("/").pop().slice(0, 24), pega = (...n) => p.evaluate((us) => { window.esGoDePega = (x) => us.includes(x); }, n.map((x) => LISTA[x]));
  await pega(2, 3, 7);
  const toca1 = (n) => p.evaluate((n) => document.querySelectorAll(".trackItem")[n]?.querySelector(".sc-button-play")?.click(), n);
  for (let v = 0; v < 6 && !(await estado()).activo; v++) { if (v) { await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForTimeout(8000); await pega(2, 3, 7); } for (let i = 0; i < 5 && !(await estado()).activo; i++) { await toca1(0); await p.waitForTimeout(3500); await p.evaluate(() => document.querySelector(".modal__closeButton")?.click()); await p.waitForTimeout(2000); } }
  await p.evaluate(() => setInterval(() => document.querySelector(".modal__closeButton")?.click(), 2500));
  di("INICIO", JSON.stringify(await estado()).slice(0, 260));
  const es = async (como, n, yt) => { const e = await estado(), b = await p.evaluate(() => document.documentElement.dataset.slLados); di(como, e.suena === LISTA[n] && e.yt === !!yt ? "BIEN" : "MAL", corta(e.suena), "esperada", n, corta(LISTA[n]), e.yt ? "YT" : "SC", "activo", e.activo, "lados", (b || "").length); };
  const sig = async (como, n, yt, t = 4500) => { await siguiente(); await p.waitForTimeout(t); await es(como, n, yt); };
  const atras = async (como, n, yt) => { await p.evaluate(() => { const m = window.mirarBaraja(); if (!window.ytAhora()) m.pm.getCurrentSound()?.seek(0); [...document.querySelectorAll(".playControls__prev")].find((b) => b.getClientRects().length)?.click(); }); await p.waitForTimeout(4500); await es(como, n, yt); };
  await sig("0 a 1", 1); await sig("1 a GO 2", 2, 1); await sig("GO 2 a GO 3", 3, 1); await sig("GO 3 a 4", 4); await atras("ATRAS a GO 3", 3, 1); await atras("ATRAS a GO 2", 2, 1); await atras("ATRAS a 1", 1);
  await p.evaluate(() => { const s = window.mirarBaraja().pm.getCurrentSound(); s.seek(s.duration() - 3000); }); await p.waitForTimeout(9000); await es("1 SE ACABA, a GO 2", 2, 1);
  await toca1(6); await p.waitForTimeout(4500); await es("ELIGES LA 6", 6); await sig("6 a GO 7", 7, 1); await sig("GO 7 a 8", 8);
  await toca1(1); await p.waitForTimeout(900); await sig("ELIGES 1 Y PASAS ENSEGUIDA, a GO 2", 2, 1); await sig("a GO 3", 3, 1);
  // Recién puesta, sin que haya llegado aún la playlist
  await ctx.route(/api-v2.*resolve\?url/, async (r) => { await new Promise((s) => setTimeout(s, 2500)); await r.continue(); });
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForTimeout(8000); await pega(2, 3, 7);
  for (let i = 0; i < 8 && (await estado()).suena !== LISTA[1]; i++) { await toca1(1); for (let k = 0; k < 12 && (await estado()).suena !== LISTA[1]; k++) await p.waitForTimeout(250); if ((await estado()).suena === LISTA[1]) break; await p.evaluate(() => document.querySelector(".modal__closeButton")?.click()); await p.waitForTimeout(700); }
  await p.waitForTimeout(600); await sig("RECIÉN PUESTA LA 1, a GO 2", 2, 1, 6500);
  di("AVISOS", JSON.stringify(await p.evaluate(() => window.avisos)));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
