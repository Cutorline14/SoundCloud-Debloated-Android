const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8"), di = (...x) => console.log("MIRA", ...x);
const F = leer("fondo.js"), arreglar = new Function("return " + F.match(/const arreglar = (.*);\n/)[1])(), bar = leer("baraja.js"), gu = leer("guion.user.js"), fin = gu.lastIndexOf("})();");
const cuerpo = arreglar(gu.slice(0, fin)) + bar.replace("  /* ---------- En marcha ---------- */\n", "  buscarVideos = async () => [\"x\"]; window.motor = { toca: () => toca(), pm: () => pm };\n  /* ---------- En marcha ---------- */\n") + gu.slice(fin);
const codigo = `(() => { const ASPECTO = ${JSON.stringify(leer("movil.css"))}, ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "1.1.5";\n${["entorno.js", "panel.js", "inicio.js", "toques.js", "cancion.js"].map(leer).join("\n")}\n${cuerpo}\n})();`;
// puente.js, con una extensión de mentira que apunta lo que le llegaría a la app
const puente = `(() => { window.top === window && (window.dichos = []); const browser = { runtime: { sendMessage: async (m) => { window.dichos?.push([Math.round(performance.now()), "M", m]); return {}; }, connect: () => ({ postMessage: (e) => window.dichos.push([Math.round(performance.now()), "E", e]), onMessage: { addListener: (f) => { window.mandar = f; } } }) } };\n${leer("puente.js").replace('const ENTRAR = ".header', 'const ENTRAR = ".nada .header').replace(", .header__loginMenu, .header .signupButton\"", "\"")}\n})();`;
const FALSO = `<!doctype html><html><body style="margin:0;background:#121212;color:#fff"><h2>INICIO DE PRUEBA</h2><div id=f></div><button id=b style="height:60px">PONER</button><script>
 for (let i = 0; i < 8; i++) f.innerHTML += '<img width=120 height=120 src="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><rect width=%22120%22 height=%22120%22 fill=%22orange%22/></svg>">';
 window.sello = Math.random(); const di = (d) => parent.postMessage(d, location.origin); window.llegan = []; addEventListener("message", (e) => llegan.push(e.data?.kind)); setTimeout(() => { di({ kind: "ready" }); di({ kind: "set-height", height: 2400, totalHeight: 2500 }); }, 300); b.onclick = () => di({ kind: "play-source", source: { kind: "playlist", urn: window.urn } });</script></body></html>`;
(async () => {
  const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), esp = (t) => new Promise((r) => setTimeout(r, t));
  const c = await nav.newContext({ serviceWorkers: "block", bypassCSP: true, viewport: { width: 411, height: 850 }, locale: "en-US", hasTouch: true, colorScheme: "dark" }), p = await c.newPage(), foto = async (n) => console.log("FOTO " + n + "\n" + (await p.screenshot({ type: "jpeg", quality: 50 })).toString("base64") + "\nFIN " + n);
  p.on("pageerror", (e) => { if (!/aditude|NetworkError|AbortError|prebid|amazon|criteo|adswizz|Minified/.test(String(e.stack))) di("ERROR", String(e.stack || e).slice(0, 260).replace(/\n/g, " ")); });
  await c.route((u) => u.hostname === "soundcloud.com", async (x) => {
    const u = x.request().url(); if (u.includes("/n/embeds/home-sdui")) return x.fulfill({ contentType: "text/html", body: FALSO });
    if (x.request().resourceType() !== "document") return x.continue();
    const res = await x.fetch(), h = { ...res.headers() }; for (const k of ["content-security-policy", "content-length", "content-encoding"]) delete h[k];
    await x.fulfill({ status: res.status(), headers: h, body: (await res.text()).replace(/<head[^>]*>/i, (m) => m + "<script>" + (codigo + "\n" + puente).replace(/<\/script/gi, "<\\/script") + "</script>") }); });
  await c.route(/audio-ads|adswizz|doubleclick|securepubads|aditude|criteo|amazon-adsystem|prebid/, (x) => x.abort());
  await p.goto("https://soundcloud.com/robots.txt").catch(() => {});
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" }); await esp(3000);
  const lista = await p.evaluate(async () => { const html = await (await fetch("/monstercat")).text(), c = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((d) => d.hydratable === "apiClient").data.id, r = await (await fetch("https://api-v2.soundcloud.com/resolve?url=https://soundcloud.com/monstercat/sets/sullivan-king-thrones-of-blood-1&client_id=" + c)).json(); return "soundcloud:playlists:" + r.id; }); di("LISTA", lista);
  const como = () => p.evaluate(() => { const k = document.querySelector("#sl-app-inicio"), m = k?.querySelector("iframe"), r = k?.getBoundingClientRect(); return { ruta: location.pathname, visto: k?.hasAttribute("data-sl-visto"), caja: r && [r.left, r.top, r.width, r.height].map(Math.round).join(), marco: m && [m.width, m.height, m.isConnected].join(), sello: m?.contentWindow.sello, llegan: m?.contentWindow.llegan?.join("|").slice(0, 160), embed: !!document.querySelector(".homeSduiEmbed"), hueco: document.querySelector(".homeSduiEmbed .webiEmbeddedModuleContainer > div")?.style.height, marcos: document.querySelectorAll('iframe[src*="home-sdui"]').length, alto: document.documentElement.scrollHeight }; });
  const cuando = () => p.evaluate(() => { const e = window.dichos.filter((d) => d[1] === "E"), l = e.find((d) => d[2].listo), i = e.find((d) => d[2].pintada && /^\/(discover)?$/.test(d[2].ruta)), s = e.find((d) => d[2].sesion); return { listo: l?.[0], pintada: i?.[0], sesion: s && s[0] + s[2].sesion, app: Math.round(performance.getEntriesByType("resource").find((r) => /\/56-/.test(r.name))?.responseEnd || 0) }; });
  // Como quien ya la ha usado: hay cuenta y ya se ha visto el Inicio nuevo
  const recordar = () => p.evaluate(() => { localStorage.setItem("sl-app-cuenta", "si"); localStorage.setItem("sl-app-recorrido", "si"); localStorage.setItem("sl-app-marco", JSON.stringify({ direccion: "https://soundcloud.com/n/embeds/home-sdui?crossfade=true&embedded=module&webi_embed_id=x&theme=dark", arriba: 0, alto: 1600, total: 1600 })); });
  await recordar();
  await p.goto("https://soundcloud.com/discover", { waitUntil: "commit" });
  for (const t of [400, 800, 1500, 3000, 6000]) { await esp(t === 400 ? 400 : t / 2); di("A LOS", t, JSON.stringify(await como().catch((e) => String(e).slice(0, 80)))); if (t === 800 || t === 6000) await foto("ini" + t); }
  di("CUANDO", JSON.stringify(await cuando()));
  await p.evaluate(() => { document.documentElement.setAttribute("data-sl-sin-cuenta", ""); setInterval(() => document.querySelectorAll(".modal__closeButton").forEach((x) => x.click()), 500); });
  const ir = (r) => p.evaluate((r) => window.mandar({ orden: "ir", ruta: r }), r), va = async (r, n) => { const t = Date.now(); await ir(r); for (;;) { const e = await p.evaluate(() => window.dichos.filter((d) => d[1] === "E").at(-1)[2]); if ((e.ruta === r && e.pintada) || Date.now() - t > 9000) { di("IR", r, Date.now() - t, "ms", e.ruta, e.pintada); break; } await esp(50); } if (n) await foto(n); };
  await va("/monstercat", "perfil"); di("FUERA", JSON.stringify(await como())); await va("/search"); await va("/marshmellomusic", "perfil2"); await va("/monstercat/sets/sullivan-king-thrones-of-blood-1", "lista"); await va("/monstercat/sullivan-king-thrones-of-blood");
  await va("/discover", "vuelta"); di("VUELTA", JSON.stringify(await como())); await esp(2500); di("VUELTA 2", JSON.stringify(await como()));
  // Poner una lista desde Inicio
  await p.evaluate((u) => { const m = document.querySelector("#sl-app-inicio iframe").contentWindow; m.urn = u; m.document.querySelector("#b").click(); }, lista); await esp(5000);
  di("SUENA", await p.evaluate(() => window.motor.toca())); await p.evaluate(() => { window.dichos.length = 0; window.mandar({ orden: "siguiente" }); }); await esp(6000);
  di("RELOJ", await p.evaluate(() => window.dichos.filter((d) => d[1] === "E").map(([t, , e]) => [t, e.cancion.slice(-14), e.tiempo, e.exacto, e.duracion, e.suena ? "S" : "-", e.cargando ? "C" : ""].join(" ")).join(" || ")));
  // Recién abierta otra vez, el play
  await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" }); await esp(7000); await p.evaluate(() => { document.documentElement.setAttribute("data-sl-sin-cuenta", ""); setInterval(() => document.querySelectorAll(".modal__closeButton").forEach((x) => x.click()), 500); }); await esp(1500);
  di("REABIERTA", JSON.stringify(await cuando()), await p.evaluate(() => { const e = window.dichos.filter((d) => d[1] === "E").at(-1)[2]; return [e.cancion, e.titulo, e.tiempo, e.duracion, e.suena, e.exacto].join(" | "); }));
  await p.evaluate(() => { window.dichos.length = 0; window.mandar({ orden: "play" }); }); await esp(6000);
  di("PLAY", await p.evaluate(() => window.dichos.filter((d) => d[1] === "E").map(([t, , e]) => [t, e.cancion.slice(-14), e.tiempo, e.exacto, e.duracion, e.suena ? "S" : "-", e.cargando ? "C" : ""].join(" ")).join(" || ")));
  await p.evaluate(() => window.mandar({ orden: "opciones" })); await esp(800); await foto("panel");
  di("AVISOS", await p.evaluate(() => window.dichos.filter((d) => d[1] === "M").map((d) => JSON.stringify(d[2]).slice(0, 120)).slice(0, 12).join(" ")));
  await nav.close();
})().catch((e) => { di("ERROR", e.stack); process.exit(0); });
