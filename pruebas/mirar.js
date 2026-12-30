const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
let motor = leer("baraja.js"); const marca = "  /* ---------- En marcha ---------- */\n"; if (motor.split(marca).length !== 2) throw new Error("marca");
motor = motor.replace(marca, marca + `  buscarVideos = async () => ["x"];
  window.motor = { ver: () => ({ toca: toca(), puesta: puesta(), yt: !!yt, va: orden?.va, n: orden?.urls.length, urls: orden?.urls, ruta: orden?.ruta, otras: orden?.otras, azar: orden?.azar, objetivo: objetivo?.url, pasos, eleccion: !!eleccion, barra: laQueSuena(), llegando: !!orden?.llegando, manda: RAIZ.dataset.slManda, lados: RAIZ.dataset.slLados, anuncio: RAIZ.dataset.slObjetivo, cola: pm?.getQueue().length, mias: pm?.getQueue().filter((x) => x.mio).length }), pm: () => pm, acabaYt: () => { yt.empezado = true; alTerminarYoutube(); }, Sonido: () => Sonido, olvidar: () => enteras.clear(), go: () => [...(orden?.pistas.values() || [])].filter((p) => p.go).map((p) => p.url) };\n`);
const codigo = `(() => { const ASPECTO = ${JSON.stringify(leer("movil.css"))}, ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "1.1.5";\n${leer("entorno.js").replace("if (vigilada.tuya ||", "if (true ||")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("traducir.js")}\n${leer("cancion.js")}\n${g.slice(0, fin)}${motor}${g.slice(fin)}\n})();`;
const di = (...x) => console.log("MIRA", ...x);
(async () => {
  const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), ctx = await nav.newContext({ viewport: { width: 412, height: 700 }, deviceScaleFactor: 1, serviceWorkers: "block", bypassCSP: true }), p = await ctx.newPage(), espera = (t) => p.waitForTimeout(t);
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
  await p.goto("https://soundcloud.com/discover/sets/trending-by-genre:hip-hop", { waitUntil: "domcontentloaded" }); await espera(9000);
  di("CADENA", await p.evaluate(() => { let s = "", e = document.querySelector("#content .trackItem"); while (e && e !== document.body) { const b = e.getBoundingClientRect(), g = getComputedStyle(e); s += "\nMIRA .. " + e.tagName + "." + e.className.toString().slice(0, 80) + " x" + Math.round(b.left) + " w" + Math.round(b.width) + " " + g.display + " " + g.position + " f:" + g.float + " flex:" + g.flex + " wr:" + g.flexWrap + " dir:" + g.flexDirection + " p:" + g.padding; e = e.parentElement; } return s; }));
  const b = (await p.screenshot({ type: "jpeg", quality: 55 })).toString("base64"); console.log("FOTO a\n" + b + "\nFIN a");
  await nav.close();
})().catch((e) => { di("ERROR", e.stack); process.exit(0); });
