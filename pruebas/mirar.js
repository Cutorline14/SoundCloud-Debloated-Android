const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
const hacer = (deck) => `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js")}\n${leer("toques.js")}\n${leer("cancion.js")}\n${g.slice(0, fin)}${deck}${g.slice(fin)}\n})();`;
(async () => {
  const di = (...x) => console.log("MIRA", ...x), ruta = "/monstercat/sets/sullivan-king-thrones-of-blood-1";
  for (const [como, codigo] of [["SOLO LA WEB", ""]]) {
    const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), ctx = await nav.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", bypassCSP: true }), p = await ctx.newPage();
    p.on("pageerror", (e) => di("ERROR", String(e.stack || e).slice(0, 300))); if (0) p.on("console", (m) => m.type() === "error" && di("CONSOLA", m.text().slice(0, 200)));
    p.on("response", (r) => { if (r.status() >= 400 && /soundcloud|sndcdn/.test(r.url())) di("RESP", r.status(), r.url().slice(0, 140)); });
    await ctx.route((u) => u.hostname === "soundcloud.com" && u.pathname === ruta, async (r) => { if (r.request().resourceType() !== "document") return r.continue(); const res = await r.fetch(), h = { ...res.headers() }; for (const k of ["content-security-policy", "content-length", "content-encoding"]) delete h[k]; await r.fulfill({ status: res.status(), headers: h, body: (await res.text()).replace(/<head[^>]*>/i, (m) => m + "<script>" + codigo.replace(/<\/script/gi, "<\\/script") + "</script>") }); });
    await p.goto("https://soundcloud.com" + ruta, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(7000); ctx.on("page", (q) => di("VENTANA NUEVA", q.url())); p.on("request", (r) => { if (/api-v2|media|playback|api-auth|captcha/.test(r.url())) di("PIDE", r.method(), r.url().slice(0, 130)); });
    for (let i = 0; i < 4; i++) { await p.evaluate(() => (document.querySelectorAll(".sc-button-play")[1])?.click()); await p.waitForTimeout(3000);
      di(como, i, await p.evaluate(() => JSON.stringify({ play: document.querySelector(".fullHero .sc-button-play")?.className.slice(0, 90), barra: document.querySelector(".playControls__play")?.className, titulo: document.querySelector(".playbackSoundBadge__titleLink")?.title, dialogos: [...document.querySelectorAll(".modal, [role=dialog], .webAuthContainerWrapper, iframe")].filter((x) => x.getClientRects().length).map((x) => x.cloneNode(false).outerHTML.slice(0, 260)), texto: document.elementFromPoint(600, 450)?.closest("div")?.innerText.slice(0, 200), modal: document.querySelector(".modal, [role=dialog], .webAuthContainerWrapper")?.className })));
      await p.evaluate(() => document.querySelector(".modal__closeButton")?.click()); await p.waitForTimeout(1500); }
    await nav.close();
  }
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
