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
  const ir = (ruta) => p.evaluate((x) => { const a = document.createElement("a"); a.href = x; document.body.append(a); a.click(); a.remove(); scrollTo(0, 0); }, ruta);
  // Cada fotograma: qué se ve de verdad. Solo se apunta lo que cambia
  await ctx.addInitScript(() => {
    const corta = (u) => (u || "").match(/([\w-]+)-(?:t\d+x\d+|large|original)\./)?.[1]?.slice(-12) || (u ? "?" : "-");
    if (window.top === window) {
      window.apuntes = []; let antes = "";
      window.addEventListener("message", (e) => { if (typeof e.data === "string" && e.data.startsWith("OJO")) window.apuntes.push([Math.round(performance.now()), "MARCO " + e.data.slice(3)]); });
      const mirar = () => {
        const h = document.querySelector(".fullHero__artwork"), r = h?.getBoundingClientRect(); let foto = "sin";
        if (r?.width) { foto = "nada"; const y = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1); if (r.bottom > 0) for (const el of document.elementsFromPoint(r.left + r.width / 2, y)) { const s = getComputedStyle(el); let op = 1; for (let x = el; x; x = x.parentElement) op *= +getComputedStyle(x).opacity; if (s.backgroundImage.includes("url") && s.visibility === "visible" && op > .05) { foto = corta(s.backgroundImage) + (op < .95 ? "~" : ""); break; } } }
        const v = document.querySelector("#content"), t = [location.pathname.split("/").pop().slice(0, 16), "y" + Math.round(scrollY), "alto" + Math.round(document.documentElement.scrollHeight / 100), "filas" + document.querySelectorAll("#content .trackItem").length, "hero:" + foto, "op" + (v ? getComputedStyle(v).opacity : "") ].join(" ");
        if (t !== antes) { antes = t; window.apuntes.push([Math.round(performance.now()), t]); } requestAnimationFrame(mirar); };
      requestAnimationFrame(mirar);
    } else if (location.pathname.startsWith("/n/")) {
      let antes = "";
      const mirar = () => { const ve = [...document.querySelectorAll("main *")].filter((el) => /Go\+/.test((el.getAttribute("aria-label") || "") + [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(""))).filter((el) => { let op = 1; for (let x = el; x; x = x.parentElement) op *= +getComputedStyle(x).opacity; const s = getComputedStyle(el), r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && op > .05 && s.visibility === "visible" && s.display !== "none"; }).map((el) => el.tagName + (el.getAttribute("aria-label") || el.textContent).slice(0, 40) + (getComputedStyle(el).backgroundImage.includes("url") ? "[icono]" : "") + (el.matches("[data-sl-play-app]") ? "[play]" : "") + (el.querySelector("svg") && getComputedStyle(el.querySelector("svg")).visibility === "visible" ? "[dibujo]" : ""));
        const t = location.pathname.slice(-20) + " sl=" + (document.documentElement?.dataset.sl ? 1 : 0) + " h1=" + !!document.querySelector("main h1") + " " + ve.join(" | "); if (t !== antes) { antes = t; parent.postMessage("OJO" + t, "*"); } requestAnimationFrame(mirar); };
      requestAnimationFrame(mirar);
    }
  });
  const saca = async (que, desde = 0) => { di("== " + que); const v = await p.evaluate(() => window.apuntes.splice(0)); const t0 = v[0]?.[0] || 0; for (const [t, x] of v.slice(0, 45)) di(String(t - t0).padStart(6), x); };
  const foto = async (n) => { const b = (await p.screenshot({ type: "jpeg", quality: 55 })).toString("base64"); console.log("FOTO " + n + "\n" + b + "\nFIN " + n); };
  const l = listas.find((x) => x.v.length > 14) || listas[0]; di("LISTA", l.ruta, l.gos.length);
  await p.goto("https://soundcloud.com" + l.ruta, { waitUntil: "domcontentloaded" }); await espera(9000);
  await p.evaluate(() => document.documentElement.setAttribute("data-sl-sin-cuenta", "")); await p.evaluate(() => setInterval(() => { document.querySelector(".modal__closeButton")?.click(); }, 1500)); await espera(2500);
  const normal = l.v.find((u) => !l.gos.includes(u));
  const toca = (u) => p.evaluate((u) => { const f = [...document.querySelectorAll("#content .trackItem")].find((x) => x.querySelector(`a[href^="${u}"]`)); f?.querySelector(".sc-button-play")?.click(); return !!f; }, u);
  for (let i = 0; i < 3; i++) { di("toca normal", await toca(normal)); await espera(3000); }
  di("toca Go+", l.gos[0], await toca(l.gos[0])); await espera(4000);
  di("ESTADO", JSON.stringify(await p.evaluate(() => { const v = window.motor.ver(); delete v.urls; return { v, clase: document.documentElement.className.slice(0, 80), hero: document.querySelector(".fullHero__artwork")?.outerHTML.replace(/<svg.*?<\/svg>/gs, "").slice(0, 1800) }; })));
  await p.evaluate(() => { window.avisos = []; document.addEventListener("sl-app-avisa", ({ detail }) => window.avisos.push(detail.slice(0, 700))); });
  await ir("/search/sounds?q=nino%20bravo"); await espera(5000); di("LISTA", await p.evaluate(() => [...document.querySelectorAll(".searchList .lazyLoadingList__list > *")].slice(0, 5).map((x) => x.outerHTML.replace(/<svg.*?<\/svg>/gs, "").replace(/\s+/g, " ").slice(0, 260) + " ALTO " + x.offsetHeight).join("\nMIRA ... "))); di("CABEZA", await p.evaluate(() => [...document.querySelectorAll(".searchList, .search__resultsContainer, .l-main")].map((x) => x.className + " > " + [...x.children].map((y) => y.className + ":" + y.innerText.slice(0, 30)).join(" | ")).join(" || ").slice(0, 900)));
  await p.evaluate(() => [...document.querySelectorAll(".searchList__item .sc-button-play:not(.sc-button-disabled)")][2]?.click()); await espera(3500); await foto("4_buscar");
  await ir("/search/go?q=nino%20bravo"); await espera(5000); await foto("5_go");
  di("CAJAS", await p.evaluate(() => { const c = document.querySelector(".searchList__item .sound"), q = (x) => { const e = c.querySelector(x); if (!e) return x; const r = e.getBoundingClientRect(), g = getComputedStyle(e); return x + " " + [r.left, r.top, r.width, r.height].map(Math.round) + " " + g.position + " " + g.display + " m" + g.margin + " p" + g.padding; }; return [".sound__content", ".sound__header", ".sound__footer", ".sound__footerRight", ".sound__soundStats", ".soundStats", ".sc-ministats-item", ".sc-ministats-plays"].map(q).join("\nMIRA .. ") + "\nMIRA GO " + (document.querySelector(".l-main").innerHTML.match(/<[^>]*>[^<]*<[^>]*>[^<]*Found[^<]*/)?.[0] || ""); }));
  const deGo = await p.evaluate(() => [...document.querySelectorAll(".searchList__item .soundTitle__title")].slice(0, 2).map((x) => x.getAttribute("href"))); await ir("/search?q=nino%20bravo"); await espera(5000); await foto("6_todo"); await saca("");
  di("MARCOS", await p.evaluate(() => [...document.querySelectorAll("iframe")].map((m) => m.className + " " + m.src.slice(0, 260)).join("\nMIRA ... ")));
  await p.evaluate(() => { window.apuntes.length = 0; document.querySelector("#content").style.display = "none"; });
  for (const [i, u] of [...deGo, "/marshmellomusic/alone"].entries()) { await p.evaluate((u) => { document.querySelector("#prueba")?.remove(); const m = document.createElement("iframe"); m.id = "prueba"; m.className = "webiIframe"; m.src = "/n" + u + "?webi_embed_id=prueba"; document.body.append(m); }, u); await espera(9000); await saca("marco " + u); await foto("9_marco" + i); const f = p.frames().find((x) => x.url().includes("webi_embed_id=prueba")); di("DENTRO", f?.url(), await f?.evaluate(() => document.documentElement.outerHTML.length + " solo-leer=" + document.documentElement.hasAttribute("data-sl-solo-leer") + " " + [...document.querySelectorAll('[aria-label*="Go+"], [data-sl-insignia], [data-sl-fuera]')].map((x) => x.outerHTML.slice(0, 200)).join(" || ")).catch((e) => String(e))); }
  await nav.close();
})().catch((e) => { di("ERROR", e.stack); process.exit(0); });
