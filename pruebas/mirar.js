// El aleatorio de la app en la web real: ¿se sale de la playlist?, ¿repite?, ¿qué hace al acabarse?
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
const codigo = `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("cancion.js")}\n${g.slice(0, fin)}${leer("baraja.js").replace("  setInterval(() => {\n    if (!buscarGestor())", "  window.mirarBaraja = () => ({ orden: baraja?.orden, va: baraja?.va, otras: baraja?.otras, siguen: baraja?.siguen?.length, gos: baraja && [...baraja.pistas.values()].filter((p) => p.go).length, pm }); window.quien = () => laQueSuena();\n  setInterval(() => {\n    if (!buscarGestor())")}${g.slice(fin)}\n})();`;
if (!codigo.includes("mirarBaraja")) throw new Error("sin chivato");
(async () => {
  const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), ctx = await nav.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", bypassCSP: true });
  const p = await ctx.newPage(), di = (...x) => console.log("MIRA", ...x);
  p.on("pageerror", (e) => di("ERROR", String(e.stack || e).slice(0, 400)));
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" });
  const listas = await p.evaluate(async () => {
    const html = await (await fetch("/monstercat")).text(), c = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((d) => d.hydratable === "apiClient").data.id;
    const api = async (r) => (await fetch("https://api-v2.soundcloud.com/" + r + "&client_id=" + c)).json(), v = [];
    for (const q of ["hardstyle remix", "techno mix 2025", "remixes", "drum and bass", "house bootleg", "nino bravo remix", "makina", "phonk", "bass boosted", "trance classics", "monstercat", "nocopyrightsounds", "edm"]) for (const l of (await api("search/playlists?limit=50&q=" + encodeURIComponent(q))).collection) {
      if (l.track_count < 7 || l.track_count > 40) continue;
      const t = l.tracks.filter((x) => x.policy), faltan = l.tracks.filter((x) => !x.policy).map((x) => x.id);
      if (faltan.length) t.push(...await api("tracks?ids=" + faltan.join()));
      const go = t.filter((x) => x.policy === "SNIP").length, nn = t.filter((x) => /MONETIZE|ALLOW/.test(x.policy)), libres = nn.filter((x) => x.media?.transcodings?.some((m) => !/encrypted/.test(m.format.protocol))).length, normal = nn.length, protegidas = normal - libres;
      if (go >= 1 && libres >= 5 && protegidas <= 3) v.push({ ruta: new URL(l.permalink_url).pathname, go, normal, libres, total: l.track_count });
    }
    return v.sort((a, b) => (a.normal - a.libres) - (b.normal - b.libres) || a.total - b.total).slice(0, 5);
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
  for (let i = 0; i < 4 && !(await estado()).suena; i++) { await p.evaluate(() => [...document.querySelectorAll(".trackItem .sc-button-play:not(.sc-button-disabled)")][0]?.click()); await p.waitForTimeout(4000); }
  di("INICIO", JSON.stringify(await estado()));
  await p.evaluate(() => document.querySelector(".shuffleControl").click()); await p.waitForTimeout(4000);
  const e0 = await estado(); di("BARAJADA", JSON.stringify(e0));
  const deLista = new Set(await p.evaluate(() => window.mirarBaraja().orden)), vistas = [e0.suena];
  const paso = async (como, espera = 2500) => { await siguiente(); await p.waitForTimeout(espera); const e = await estado(); vistas.push(e.suena); di(como, JSON.stringify([e.suena, e.enBarra, e.yt ? "YT" : "SC", e.activo, e.va + "/" + e.cuantas, e.otras ? "OTRAS" : "", deLista.has(e.suena) ? "dentro" : "FUERA"])); return e; };
  for (let i = 1; i < e0.cuantas; i++) await paso("PASO");
  di("ESPERADAS", listas[0].go + listas[0].libres, "de SoundCloud", new Set(vistas).size); di("RESUMEN sonaron", vistas.length, "distintas", new Set(vistas).size, "de", deLista.size, "fuera", vistas.filter((u) => !deLista.has(u)).length);
  await p.waitForTimeout(2500); for (let i = 0; i < 3; i++) await paso("ACABADA");
  // Vuelta a empezar, repitiendo la lista
  await p.evaluate(() => window.mirarBaraja().pm.setRepeatMode("all")); await p.evaluate(() => { document.querySelector(".shuffleControl").click(); });
  await p.evaluate(() => [...document.querySelectorAll(".trackItem .sc-button-play:not(.sc-button-disabled)")][1]?.click()); await p.waitForTimeout(3000); await p.evaluate(() => document.querySelector(".shuffleControl").click()); await p.waitForTimeout(3000);
  di("OTRA VEZ", JSON.stringify(await estado())); const v2 = [(await estado()).suena]; for (let i = 0; i < e0.cuantas + 2; i++) v2.push((await paso("BUCLE", 1500)).suena);
  di("RESUMEN bucle: primera vuelta distintas", new Set(v2.slice(0, e0.cuantas)).size, "fuera", v2.filter((u) => !deLista.has(u)).length);
  // Anterior, y que una canción se acabe sola
  const antes = v2.at(-2); await p.evaluate(() => window.mirarBaraja().pm.getCurrentSound()?.seek(0)); await p.evaluate(() => [...document.querySelectorAll(".playControls__prev")].find((b) => b.getClientRects().length)?.click()); await p.waitForTimeout(2500); di("ANTERIOR", (await estado()).suena === antes, (await estado()).suena, antes);
  for (let i = 0; i < 8 && (await estado()).yt; i++) await paso("BUSCO NORMAL", 1500);
  const a = await estado(); await p.evaluate(() => { const s = window.mirarBaraja().pm.getCurrentSound(); s.seek(s.duration() - 2500); }); await p.waitForTimeout(9000); const b = await estado(); di("SE ACABA SOLA", a.suena, "->", b.suena, b.yt ? "YT" : "SC", deLista.has(b.suena) ? "dentro" : "FUERA", "activo", b.activo, b.va);
  for (let i = 0; i < 8 && (await estado()).yt; i++) await paso("BUSCO NORMAL", 1500);
  await p.evaluate(() => window.mirarBaraja().pm.setRepeatMode("one")); const c = await estado(); await p.evaluate(() => { const s = window.mirarBaraja().pm.getCurrentSound(); s.seek(s.duration() - 2500); }); await p.waitForTimeout(8000); di("REPETIR UNA", (await estado()).suena === c.suena, c.suena);
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
