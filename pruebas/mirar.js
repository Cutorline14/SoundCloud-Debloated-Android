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
  const arbol = (sel, max) => p.evaluate(([sel, max]) => { const r = []; const f = (e, n) => { if (n > max || !e.getClientRects().length) return; const b = e.getBoundingClientRect(), c = getComputedStyle(e); r.push(" ".repeat(n) + e.tagName + "." + String(e.className?.baseVal ?? e.className).replace(/\s+/g, " ").slice(0, 80) + " " + [b.left, b.top, b.width, b.height].map(Math.round) + " " + c.display + " " + c.position + " " + c.float); [...e.children].slice(0, 6).forEach((x) => f(x, n + 1)); }; const e = document.querySelector(sel); if (e) f(e, 0); return r.join("\n"); }, [sel, max]);
  for (const [u, n] of [["/djblueeyess", "a"], ["/estopa-official", "b"], ["/estopa-official/tracks", "c"]]) {
    await abrir(u, 8); await foto("perfil_" + n);
    if (n !== "c") { console.log("ARBOL " + u + "\n" + await arbol(".l-user-hero, .profileHeader", 9)); console.log("BARRA\n" + await arbol(".userInfoBar", 7)); console.log("LISTA\n" + await arbol(".l-main .userMain__content, .l-main", 9)); }
    await p.evaluate(() => scrollTo(0, 500)); await esp(1); await foto("perfil_" + n + "2");
  }
  await abrir("/estopa-official", 6);
  await paso("foto grande", async () => { await p.locator(".profileHeaderInfo__avatar").first().tap({ timeout: 4000 }); await esp(2); }); await foto("ampliada"); console.log("AMPLIADA\n" + await p.evaluate(() => document.querySelector(".modal, .imagePreview, [class*=fullscreen]")?.outerHTML.slice(0, 1500)));
  await b.close();
})();
