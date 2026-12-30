const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
let motor = leer("baraja.js"); const marca = "  /* ---------- En marcha ---------- */\n"; if (motor.split(marca).length !== 2) throw new Error("marca");
motor = motor.replace(marca, marca + `  buscarVideos = async () => ["x"];
  window.eventos = []; { const r = setInterval(() => { if (!pm || !suyo) return; clearInterval(r); const c = {}; window.webpackJsonp.push([["zz"], { zz: (m, e, q) => { Object.assign(c, q.c); } }, [["zz"]]]); for (const { exports: e } of Object.values(c)) for (const o of [e, e?.default]) if (typeof o?.playWithSignupWall === "function") { try { o.playWithSignupWall = (f) => f(); } catch (x) { window.eventos.push("muro " + x); } } const de = pm.playSource; pm.playSource = (f, x, ...z) => { let n = "?"; try { const g = f.getSounds?.() || []; n = g.length + " " + JSON.stringify(g.slice(0, 3).map((y) => [y.id, y.get("title"), y.get("permalink_url"), y.get("policy")])); } catch (e) { n = String(e); } window.eventos.push("PLAYSOURCE " + f.resource_type + " attrs=" + JSON.stringify(f.attributes || {}, (k, v) => (k === "tracks" ? "[" + v?.length + "]" : k === "user" ? v?.permalink : v)).slice(0, 700) + " permalink=" + f.get?.("permalink_url") + " RUTA=" + rutaDeFuente(f) + " SONIDO=" + x?.get?.("permalink_url") + " SONIDOS=" + n + " RESTO=" + JSON.stringify(z).slice(0, 200)); return de(f, x, ...z); }; }, 50); }
  window.motor = { ver: () => ({ toca: toca(), puesta: puesta(), yt: !!yt, va: orden?.va, n: orden?.urls.length, urls: orden?.urls, ruta: orden?.ruta, otras: orden?.otras, azar: orden?.azar, objetivo: objetivo?.url, pasos, eleccion: !!eleccion, barra: laQueSuena(), llegando: !!orden?.llegando, manda: RAIZ.dataset.slManda, lados: RAIZ.dataset.slLados, anuncio: RAIZ.dataset.slObjetivo, cola: pm?.getQueue().length, mias: pm?.getQueue().filter((x) => x.mio).length }), pm: () => pm, acabaYt: () => { yt.empezado = true; alTerminarYoutube(); }, Sonido: () => Sonido, olvidar: () => enteras.clear(), go: () => [...(orden?.pistas.values() || [])].filter((p) => p.go).map((p) => p.url) };\n`);
const codigo = `(() => { const ASPECTO = ${JSON.stringify(leer("movil.css"))}, ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "1.1.5";\n${leer("entorno.js").replace("if (vigilada.tuya ||", "if (true ||")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("traducir.js")}\n${leer("cancion.js")}\n${g.slice(0, fin)}${motor}${g.slice(fin)}\n})();`;
const di = (...x) => console.log("MIRA", ...x);
(async () => {
  const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), ctx = await nav.newContext({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 1, serviceWorkers: "block", bypassCSP: true }), p = await ctx.newPage(), espera = (t) => p.waitForTimeout(t);
  p.on("pageerror", (e) => { if (!/aditude|NetworkError|AbortError|prebid|ytembeds|amazon|criteo|adswizz/.test(String(e.stack))) di("ERROR", String(e.stack || e).slice(0, 300).replace(/\n/g, " ")); });
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" });
  // Listas públicas con canciones normales y Go+ mezcladas
  const listas = await p.evaluate(async () => {
    const html = await (await fetch("/monstercat")).text(), c = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((d) => d.hydratable === "apiClient").data.id;
    const api = async (x) => (await fetch("https://api-v2.soundcloud.com/" + x + "&client_id=" + c)).json(), salen = [];
    for (const q of ["estopa", "rock en español", "melendi", "fiesta verano", "rumba"]) for (const l of (await api("search/playlists?limit=20&q=" + encodeURIComponent(q))).collection) {
      if (salen.length >= 4 || l.track_count < 12 || l.track_count > 45 || /\/s-/.test(l.permalink_url)) continue;
      const ids = l.tracks.map((t) => t.id), todas = []; if (ids.length < l.track_count) continue;
      for (let i = 0; i < ids.length; i += 50) todas.push(...await api("tracks?ids=" + ids.slice(i, i + 50).join()));
      const de = new Map(todas.map((t) => [t.id, t])), v = [...new Set(ids.map((i) => de.get(i)).filter((t) => t && t.policy !== "BLOCK").map((t) => new URL(t.permalink_url).pathname + (t.policy === "SNIP" ? "*" : "")))];
      const gos = v.filter((x) => x.endsWith("*")).length; if (gos >= 3 && v.length - gos >= 4) salen.push({ ruta: new URL(l.permalink_url).pathname, v: v.map((x) => x.replace("*", "")), gos: v.filter((x) => x.endsWith("*")).map((x) => x.slice(0, -1)) });
    }
    return salen;
  });
  di("LISTAS", listas.map((l) => `${l.ruta} ${l.v.length} (${l.gos.length} Go+)`).join(" || ")); if (listas.length < 2) return nav.close();
  await ctx.route((u) => u.hostname === "soundcloud.com" , async (x) => {
    if (x.request().resourceType() !== "document") return x.continue();
    const res = await x.fetch(), h = { ...res.headers() }; for (const k of ["content-security-policy", "content-length", "content-encoding"]) delete h[k];
    await x.fulfill({ status: res.status(), headers: h, body: (await res.text()).replace(/<head[^>]*>/i, (m) => m + "<script>" + codigo.replace(/<\/script/gi, "<\\/script") + "</script>") });
  });
  await ctx.route(/audio-ads|adswizz|doubleclick|securepubads|aditude|criteo|amazon-adsystem|prebid/, (x) => x.abort());
  if (fs.existsSync("pruebas/lento.txt")) await ctx.route(/api-v2\.soundcloud\.com|playback\.media/, async (x) => { await new Promise((t) => setTimeout(t, 800 + Math.random() * 2500)); await x.continue().catch(() => {}); });
  const foto = async (n) => { const b = (await p.screenshot({ type: "jpeg", quality: 55 })).toString("base64"); console.log("FOTO " + n + "\n" + b + "\nFIN " + n); };
  await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" }); await espera(9000);
  await p.evaluate(() => { document.documentElement.setAttribute("data-sl-sin-cuenta", ""); setInterval(() => document.querySelectorAll(".modal__closeButton").forEach((x) => x.click()), 800); });
  const zlib = require("zlib"), urls = await p.evaluate(() => [...document.scripts].map((x) => x.src).filter((x) => /sndcdn.*assets.*js/.test(x)));
  for (const u of urls) if (/\/(56|15|2|0)-/.test(u)) { const t = await p.evaluate(async (u) => (await fetch(u)).text(), u), b = zlib.gzipSync(t, { level: 9 }).toString("base64"); console.log("ARCHIVO " + u.split("/").pop()); for (let i = 0; i < b.length; i += 20000) console.log("ZZ" + b.slice(i, i + 20000)); console.log("FINARCHIVO"); }
  const cajas = await p.evaluate(() => [...document.querySelectorAll("#content .playableTile")].map((t) => t.querySelector("a")?.getAttribute("href")));
  const cuenta = async (q) => di(q, JSON.stringify(await p.evaluate(() => { const v = window.motor.ver(); return { ruta: v.ruta, n: v.n, va: v.va, otras: v.otras, toca: v.toca, puesta: v.puesta, llegando: v.llegando, eleccion: v.eleccion, urls: v.urls?.slice(0, 6), eventos: window.eventos.splice(0) }; })));
  const pasa = async (n) => { for (let k = 0; k < n; k++) { await p.evaluate(() => document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "pasar:1" }))); await espera(1500); } };
  for (const i of [0, 7, 12]) { if (!cajas[i]) break; await p.evaluate((i) => document.querySelectorAll("#content .playableTile")[i].querySelector(".sc-button-play")?.click(), i); await espera(4500); await cuenta("PLAY EN INICIO " + cajas[i]); await pasa(3); await cuenta("  PASO 3"); }
  for (const i of [0, 12]) { const u = cajas[i]; await p.evaluate((x) => { const a = document.createElement("a"); a.href = x; document.body.append(a); a.click(); a.remove(); }, u); await espera(5000); di("ABIERTA", u, "verdad:", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("#content .trackItem .trackItem__trackTitle")].slice(0, 6).map((x) => x.getAttribute("href"))))); await foto("pagina" + i); await p.evaluate(() => document.querySelectorAll("#content .trackItem .sc-button-play")[1]?.click()); await espera(3500); await cuenta("ABIERTA " + u); await pasa(3); await cuenta("  PASO 3"); }
  di("FILA", await p.evaluate(() => document.querySelector("#content .trackItem, #content .systemPlaylistTrackList__item, #content [class*=rackList] li")?.outerHTML.replace(/<svg.*?<\/svg>/gs, "").replace(/\s+/g, " ").slice(0, 2500)));
  await nav.close();
})().catch((e) => { di("ERROR", e.stack); process.exit(0); });
