const { firefox } = require("playwright"), fs = require("fs");
const E = "app/src/main/assets/extension/", leer = (a) => fs.readFileSync(E + a, "utf8");
const codigo = `(() => {\nconst ASPECTO = ${JSON.stringify(leer("movil.css"))}, ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "p";\n${["entorno.js", "toques.js", "cancion.js", "guion.user.js"].map(leer).join("\n")}\n})();`;
const gris = JSON.stringify({ acento: "242,242,242", fondo: "20,20,20", tarjeta: "48,48,48", sobre: "26,26,26" });
(async () => {
  const b = await firefox.launch();
  const c = await b.newContext({ viewport: { width: 400, height: 640 }, locale: "en-US", hasTouch: true });
  await c.addInitScript({ content: `if (location.host === "soundcloud.com") { try { localStorage.setItem("sl-app-pintura", '${gris}') } catch {} document.addEventListener("sl-app-avisa", (e) => console.log("AVISA " + e.detail)); ${codigo} }` });
  const p = await c.newPage(), esp = (s) => p.waitForTimeout(s * 1000);
  p.on("console", (m) => /AVISA|Error/.test(m.text()) && !/CORS|Cookie|tracking/i.test(m.text()) && console.log(m.text().slice(0, 500)));
  p.on("pageerror", (e) => console.log("ROTO", String(e).slice(0, 200)));
  const foto = async (n) => console.log("FOTO " + n + "\n" + (await p.screenshot({ type: "jpeg", quality: 50 })).toString("base64") + "\nFIN " + n);
  const paso = async (n, f) => { try { console.log(n, JSON.stringify(await f() ?? "")); } catch (e) { console.log(n, "FALLO", String(e).slice(0, 300)); } };
  const abrir = async (r, s = 8) => { await p.goto("https://soundcloud.com" + r, { waitUntil: "domcontentloaded" }); await esp(s); await p.evaluate(() => { document.querySelector("#onetrust-accept-btn-handler")?.click(); document.documentElement.setAttribute("data-sl-sin-cuenta", ""); }); await esp(1); };
  const suena = () => p.evaluate(() => [document.querySelector(".playbackSoundBadge__titleLink")?.title, document.querySelector(".playControls__play")?.className.includes("playing"), !!document.querySelector(".playControls.sl-con-yt")]);
  console.log("LANG");
  await c.exposeFunction("pedirFuera", async (d) => { try { const r = await fetch(d.url, { headers: { "User-Agent": d.navegador, Cookie: "SOCS=CAI" } }); return { status: r.status, responseText: await r.text() }; } catch (e) { return { error: String(e) }; } });
  await c.addInitScript({ content: `if (location.host === "soundcloud.com" && top === self) { window.mandar = null; window.dicho = {}; const browser = { runtime: { connect: () => ({ postMessage: (e) => { window.dicho = e; }, onMessage: { addListener: (f) => { window.mandar = f; } } }), sendMessage: async (m) => m.tipo === "pedir" ? pedirFuera(m) : void (/aviso/.test(m.tipo) && console.log("AVISA ext " + JSON.stringify(m).slice(0, 200))) } }; globalThis.codigoDelGuion = ""; ${leer("puente.js")} }` });
  const dicho = () => p.evaluate(() => { const { titulo, tiempo, duracion, suena, youtube, portada } = window.dicho; return [titulo, youtube ? "YT" : "SC", tiempo + "/" + duracion, suena, !!portada, document.querySelector("#sl-youtube")?.className || ""].join(" | "); });
  const mandar = (o) => p.evaluate((o) => window.mandar(o), o);
  for (const q of ["nino%20bravo", "estopa", "melendi"]) {
    await c.clearCookies();
    await p.goto("https://soundcloud.com/search/sounds?q=" + q, { waitUntil: "domcontentloaded" }); await esp(9);
    await paso("toca normal " + q, async () => {
      await p.evaluate(() => { document.documentElement.setAttribute("data-sl-sin-cuenta", ""); document.querySelector("#onetrust-accept-btn-handler")?.click(); }); await esp(1);
      const t0 = Date.now(), r = [];
      await p.locator('.sound:not([data-sl-go]):not(:has([data-sl-go])) .soundTitle__title').first().tap({ timeout: 6000 });
      for (let i = 0; i < 40; i++) { await esp(0.5); const [a, s] = await p.evaluate(() => [!!document.querySelector(".auth-modal"), window.dicho.suena && window.dicho.titulo + " " + window.dicho.tiempo]); const x = a + "/" + s; if (r.at(-1)?.[1] !== x) r.push([Date.now() - t0, x]); if (/ [3-9]$/.test(s || "")) break; }
      return r;
    });
  }
  await b.close();
})();
