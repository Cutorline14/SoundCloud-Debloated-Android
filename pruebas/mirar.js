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
  for (const [ruta, n] of [["/search/sounds?q=nino%20bravo", 0], ["/search/sounds?q=estopa", 1]]) {
    await abrir(ruta, 9);
    console.log("ORDEN", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("#content .sound")].slice(0, 12).map((s) => (s.querySelector("[data-sl-go]") || s.matches("[data-sl-go]") ? "YT " : "SC ") + s.querySelector(".soundTitle__title").textContent.trim().slice(0, 40)))));
    await paso("primera toca YT", async () => { await p.locator(".sound[data-sl-go] .soundTitle__title, .sound:has([data-sl-go]) .soundTitle__title").first().tap({ timeout: 4000 }); await esp(1); const a = await dicho(); await esp(1.5); return [a, await dicho()]; });
    await p.evaluate(() => document.querySelector(".modal__closeButton")?.click());
    if (!n) await foto("primera");
    await paso("primera fila", async () => { await p.locator(".sound .soundTitle__title").first().tap({ timeout: 4000 }); await esp(4); return dicho(); });
    for (let i = 0; i < 8; i++) { await mandar({ orden: "siguiente" }); await esp(0.8); const a = await dicho(); await esp(2.7); console.log("SIG", a, " >> ", await dicho()); }
    for (let i = 0; i < 3; i++) { await mandar({ orden: "anterior-ya" }); await esp(3); console.log("ANT", await dicho()); }
  }
  await b.close();
})();
