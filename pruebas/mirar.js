const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
let motor = leer("baraja.js"); const marca = "  /* ---------- En marcha ---------- */\n"; if (motor.split(marca).length !== 2) throw new Error("marca");
motor = motor.replace(marca, marca + `  buscarVideos = async () => ["x"];
  { const r = setInterval(() => { if (!pm || !suyo) return; clearInterval(r); let q = null; window.webpackJsonp.push([["zz"], { zz: (m, e, x) => { q = x; } }, [["zz"]]]);
    window.pide = (que) => { const id = Object.keys(q.m).find((k) => String(q.m[k]).includes(que)); return id && q(id); };
    const si = () => { const d = { always: (f) => (f(), d), done: (f) => (f(), d), fail: () => d, then: (f) => (f(), d) }; return d; };
    for (const { exports: e } of Object.values(q.c)) for (const o of [e, e?.default]) if (o && typeof o.isLoggedIn === "function" && typeof o.login === "function") o.login = si; }, 50); }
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
  let cortar = 0; await ctx.route(/api-v2\.soundcloud\.com\/(playlists|system-playlists)\//, (x) => (cortar-- > 0 ? x.abort() : x.continue()));
  await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" }); await espera(9000);
  await p.evaluate(() => { document.documentElement.setAttribute("data-sl-sin-cuenta", ""); setInterval(() => document.querySelectorAll(".modal__closeButton").forEach((x) => x.click()), 800); });
  const cajas = await p.evaluate(() => [...document.querySelectorAll("#content .playableTile")].map((t) => t.querySelector("a")?.getAttribute("href"))); 
  // Las listas de verdad, preguntando a SoundCloud
  const verdad = await p.evaluate(async (us) => { const html = await (await fetch("/monstercat")).text(), c = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((d) => d.hydratable === "apiClient").data.id, api = async (x) => { const r = await fetch("https://api-v2.soundcloud.com/" + x + "&client_id=" + c); return r.ok ? r.json() : { fallo: r.status, x }; }, sale = [];
    for (const u of us) { const l = await api("resolve?url=" + encodeURIComponent("https://soundcloud.com" + u)); if (l.fallo) { sale.push({ u, fallo: l.fallo }); continue; } const ids = l.tracks.map((t) => t.id), de = new Map(); for (let i = 0; i < ids.length; i += 50) for (const t of await api("tracks?ids=" + ids.slice(i, i + 50).join())) de.set(t.id, t); sale.push({ u, kind: l.kind, urn: l.urn || "soundcloud:playlists:" + l.id, v: [...new Set(ids.map((i) => de.get(i)).filter((t) => t && t.policy !== "BLOCK").map((t) => new URL(t.permalink_url).pathname))], urns: ids.map((i) => de.get(i)).filter((t) => t && t.policy !== "BLOCK").map((t) => t.urn || "soundcloud:tracks:" + t.id), porUrn: Object.keys((await api("system-playlists/" + encodeURIComponent(l.urn || "") + "?limit=1"))).slice(0, 4).join() }); } return sale; }, [cajas[0], cajas[6], cajas[12], cajas[14], ...listas.map((l) => l.ruta)].filter(Boolean));
  for (const l of verdad) di("LISTA", l.u, l.kind, l.urn, l.v?.length, l.fallo || "", "por urn:", l.porUrn);
  const buenas = verdad.filter((l) => l.v?.length > 8);
  di("MARCO", await p.evaluate(() => { const M = pide("webiEmbeddedModuleIframe")?.a || pide("webiEmbeddedModuleIframe")?.default; const m = new M({ id: "prueba", initialPath: "/embeds/home-sdui", title: "t", initialHeight: 100 }), f = m.initializeWithContainer(); f.id = "prueba"; if (!f.isConnected) document.body.append(f); return [...m._messageHandlers.keys()].join(); }).catch((e) => String(e).slice(0, 300))); await espera(5000);
  const ver = () => p.evaluate(() => { const v = window.motor.ver(); return { ...v, otras: v.otras }; });
  const manda = (n) => p.evaluate((n) => document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "pasar:" + n })), n);
  const pide = (dato) => p.frames().find((f) => f.name() === "" && f.url().includes("/n/") && f !== p.mainFrame()).evaluate((d) => { const s = document.createElement("script"); s.textContent = "parent.postMessage(" + JSON.stringify(d) + ", '*')"; document.documentElement.append(s); }, dato);
  let bien = 0, mal = 0; const corta = (u) => (u || "-").split("/").pop().slice(0, 26);
  const mira = async (que, l, i, max = 14000) => { let e; for (let t = 0; t < max; t += 250) { e = await ver(); if (!e.objetivo && !e.pasos && !e.eleccion && !e.llegando && e.toca === l.v[i] && e.puesta === l.v[i] && e.urls.slice(e.va).join() === l.v.slice(i, i + 1000).join()) break; await espera(250); }
    const ok = e.toca === l.v[i] && e.puesta === l.v[i] && !e.otras && e.urls.slice(e.va).join() === l.v.slice(i).join(); if (ok) bien++; else { mal++; { const a = (e.urls || []).slice(e.va), b = l.v.slice(i), k = b.findIndex((x, j) => x !== a[j]); di("MAL", "[difiere en", k, corta(a[k]), "/", corta(b[k]), a.length, b.length, "primeras", (e.urls || []).slice(0, 2).join(" "), "]", que, "suena", corta(e.puesta), "toca", corta(e.toca), "debía", corta(l.v[i]), "ruta", e.ruta, "otras", e.otras, "lista", e.urls?.length, "llegando", e.llegando, "va", e.va, "detrás", (e.urls || []).slice(e.va, e.va + 4).map(corta).join(), "/", l.v.slice(i, i + 4).map(corta).join()); } } return ok; };
  let r = 7; const azar = (n) => { r = (r * 1103515245 + 12345) % 2147483648; return Math.floor(r / 2147483648 * n); };
  const track = (l, i, corto) => { const t = { trackUrn: l.urns[i], position: i }; return corto ? { trackUrn: l.urns[i] } : t; };
  for (let v = 0; v < 26; v++) {
    const l = buenas[v % buenas.length], i = v < buenas.length ? 0 : azar(Math.min(l.v.length - 6, 12)), n = 1 + azar(5), rapido = [0, 100, 700][v % 3], falla = v % 5 === 4; if (falla) cortar = 2;
    await pide({ kind: "play-source", source: { kind: "playlist", urn: l.urn }, startTrack: track(l, i, v % 2) }); await espera([100, 900, 3000][azar(3)]);
    for (let k = 0; k < n; k++) { await manda(1); if (rapido) await espera(rapido); }
    await mira(`Inicio ${l.u} desde ${i}, pasar ${n} cada ${rapido}${falla ? " sin red al principio" : ""}`, l, i + n, falla ? 24000 : 14000); cortar = 0;
    if (v % 4 === 1) { await manda(-1); await mira("  y una atrás", l, i + n - 1); }
  }
  for (const l of buenas) { await pide({ kind: "play-source", source: { kind: "playlist", urn: l.urn } }); await espera(3500); await mira("Inicio entera " + l.u, l, 0); await manda(1); await manda(1); await mira("  pasar 2", l, 2); }
  for (const i of [0, 12]) { const l = verdad.find((x) => x.u === cajas[i]); if (!l?.v) continue; await p.evaluate((i) => document.querySelectorAll("#content .playableTile")[i].querySelector(".sc-button-play")?.click(), i); await espera(4000); await mira("tarjeta " + l.u, l, 0); await manda(1); await mira("  pasar 1", l, 1); }
  for (const l of [verdad[2], verdad[0]]) if (l?.v) { await p.evaluate((x) => { document.querySelector("#prueba").style.display = "none"; const a = document.createElement("a"); a.href = x; document.body.append(a); a.click(); a.remove(); }, l.u); await espera(6000); await foto("lista" + verdad.indexOf(l)); await p.evaluate((u) => [...document.querySelectorAll("#content .trackItem")].find((x) => x.querySelector(`a[href^="${u}"]`))?.querySelector(".sc-button-play")?.click(), l.v[2]); await espera(3500); await mira("abierta " + l.u, l, 2); await manda(1); await manda(1); await mira("  pasar 2", l, 4); await foto("lista" + verdad.indexOf(l) + "b");
    di("CAJAS", await p.evaluate(() => { const c = document.querySelector("#content .trackItem"); return ["", ".trackItem__image", ".trackItem__content", ".trackItem__trackTitle", ".trackItem__username", ".trackItem__additional"].map((q) => { const e = q ? c.querySelector(q) : c, b = e.getBoundingClientRect(), g = getComputedStyle(e); return q + [b.left, b.width, b.height].map(Math.round) + " " + g.display + " " + g.position + " " + g.flex + " " + g.color; }).join(" || ") + " PADRE " + c.closest("ul").parentElement.className; })); }
  di("BOTONES", await p.evaluate(async (x) => { const a = document.createElement("a"); a.href = x; document.body.append(a); a.click(); a.remove(); await new Promise((r) => setTimeout(r, 5000)); const b = [...document.querySelectorAll("#content .sc-button-share, #content .sc-button-like")][0]; let c = b, s = ""; for (let i = 0; i < 5 && c; i++) { c = c.parentElement; s += " < " + c.className; } return b.outerHTML.replace(/<svg.*?<\/svg>/gs, "").slice(0, 300) + s; }, verdad[2].u));
  await ir2(); async function ir2() { await p.evaluate(() => { const a = document.createElement("a"); a.href = "/search/sounds?q=nino%20bravo"; document.body.append(a); a.click(); a.remove(); }); await espera(5000); await p.evaluate(() => [...document.querySelectorAll(".searchList__item .sc-button-play:not(.sc-button-disabled)")][0]?.click()); await espera(3000); await foto("z_buscar"); }
  di("RESUMEN bien", bien, "mal", mal);
  await nav.close();
})().catch((e) => { di("ERROR", e.stack); process.exit(0); });
