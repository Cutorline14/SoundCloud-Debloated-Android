// El idioma con cuenta: un SoundCloud de verdad con una cuenta de mentira que se acuerda del suyo y lo impone al cargar cada página
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8"), di = (...x) => console.log("MIRA", ...x);
const arreglar = new Function("return " + leer("fondo.js").match(/const arreglar = (.*);\n/)[1])(), gu = leer("guion.user.js"), fin = gu.lastIndexOf("})();");
const CUENTA = `{ const r = setInterval(() => { if (!window.webpackJsonp || !window.conCuenta) return; let q = null; const z = "zz" + Math.random(); window.webpackJsonp.push([[z], { [z]: (m, e, x) => { q = x; } }, [[z]]]); for (const { exports: e } of Object.values(q?.c || {})) if (typeof e?.isLoggedIn === "function" && typeof e?.currentUserId === "function") { e.isLoggedIn = () => true; window.fingida = true; clearInterval(r); } }, 50); }`;
const codigoDe = (v) => `(() => { const ASPECTO = ${JSON.stringify(leer("movil.css"))}, ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "1.1.5";\n${["entorno.js", "inicio.js", `toques${v}.js`, "cancion.js"].map(leer).join("\n")}\n${arreglar(gu.slice(0, fin))}\n${leer(`baraja${v}.js`)}\n${gu.slice(fin)}\n})();`;
const puente = `(() => { window.top === window && (window.dichos = []); const browser = { runtime: { sendMessage: async (m) => { window.dichos?.push(["M", m]); return {}; }, connect: () => ({ postMessage: (e) => window.dichos.push(["E", e]), onMessage: { addListener: (f) => { window.mandar = f; } } }) } };\n${leer("puente.js")}\n})();`;
(async () => {
  const nav = await firefox.launch(), esp = (t) => new Promise((r) => setTimeout(r, t)); let bien = 0, mal = 0;
  for (const [v, con, falla] of [["_vieja", true], ["", true], ["", false], ["", true, true]]) {
    let guardado = "en", pedidos = []; const caso = `${v ? "ANTES" : "AHORA"} ${con ? "con" : "sin"} cuenta${falla ? " y sin red" : ""}`;
    const c = await nav.newContext({ serviceWorkers: "block", bypassCSP: true, viewport: { width: 411, height: 850 }, locale: "en-US", hasTouch: true, colorScheme: "dark" }), p = await c.newPage(), foto = async (n) => console.log("FOTO " + n + "\n" + (await p.screenshot({ type: "jpeg", quality: 50 })).toString("base64") + "\nFIN " + n);
    p.on("pageerror", (e) => { if (!/aditude|NetworkError|AbortError|prebid|amazon|criteo|adswizz|Minified/.test(String(e.stack))) di("ERROR", String(e.stack || e).slice(0, 260).replace(/\n/g, " ")); });
    await c.route((u) => u.hostname === "soundcloud.com", async (x) => {
      if (x.request().resourceType() !== "document" || x.request().frame().parentFrame()) return x.continue();
      if (con) await c.addCookies([{ name: "sclocale", value: guardado, domain: ".soundcloud.com", path: "/" }]);
      const pide = { ...(await x.request().allHeaders()) }; if (con) pide.cookie = (pide.cookie || "").replace(/(^|; )sclocale=[^;]*/g, "") + "; sclocale=" + guardado;
      const res = await x.fetch({ headers: pide }), h = { ...res.headers() }; for (const k of ["content-security-policy", "content-length", "content-encoding"]) delete h[k];
      await x.fulfill({ status: res.status(), headers: h, body: (await res.text()).replace(/<head[^>]*>/i, (m) => m + "<script>window.conCuenta = " + con + "; " + (CUENTA + codigoDe(v) + "\n" + puente).replace(/<\/script/gi, "<\\/script") + "</script>") }); });
    await c.route(/audio-ads|adswizz|doubleclick|securepubads|aditude|criteo|amazon-adsystem|prebid/, (x) => x.abort());
    await c.route((u) => /api.*soundcloud\.com$/.test(u.hostname) && /\/me(\b|\?|$)/.test(u.pathname), async (x) => { const q = x.request(); if (["GET", "OPTIONS"].includes(q.method())) return x.continue(); if (!(q.postData() || "").includes('"locale":"') || (q.postData() || "").includes('"batch"')) return x.abort(); pedidos.push(q.method() + " " + q.url().split("?")[0] + " " + q.postData()); if (falla) return x.abort(); try { guardado = JSON.parse(q.postData()).locale || guardado; } catch {} await x.fulfill({ status: 200, headers: { "access-control-allow-origin": "https://soundcloud.com", "access-control-allow-credentials": "true" }, contentType: "application/json", body: "{}" }); });
    const como = () => p.evaluate(() => ({ cookie: document.cookie.match(/sclocale=(\w+)/)?.[1], html: document.documentElement.lang, buscar: document.querySelector(".headerSearch__input")?.placeholder, fingida: !!window.fingida, dice: window.dichos.filter((d) => d[0] === "E" && "idioma" in d[1]).map((d) => d[1].idioma).filter((x, i, l) => x !== l[i - 1]).join() }));
    await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" }); await esp(9000); di(caso, "antes", JSON.stringify(await como()));
    for (const cual of ["de", "pt_BR", "es"]) { await p.evaluate((i) => window.mandar({ orden: "idioma", ruta: i }), cual); await esp(falla ? 11000 : 9000); const e = await como(), ok = v || falla ? e.cookie === "en" : e.cookie === cual; ok ? bien++ : mal++; di(ok ? "BIEN" : "MAL", caso, "→", cual, JSON.stringify(e), pedidos.splice(0).join(" | ")); if (!falla) await foto(`${v ? "antes" : "ahora"}_${con}_${cual}`); if (v || falla) break; }
    await c.close();
  }
  di("TOTAL bien", bien, "mal", mal); await nav.close();
})().catch((e) => { di("ERROR", e.stack); process.exit(0); });
