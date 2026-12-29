const { firefox } = require("playwright"), fs = require("fs");
const E = "app/src/main/assets/extension/", leer = (a) => fs.readFileSync(E + a, "utf8");
const codigo = `(() => {\nconst ASPECTO = ${JSON.stringify(leer("movil.css"))}, ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "p";\n${["entorno.js", "toques.js", "cancion.js", "guion.user.js"].map(leer).join("\n")}\n})();`;
const gris = JSON.stringify({ acento: "242,242,242", fondo: "20,20,20", tarjeta: "48,48,48", sobre: "26,26,26" });
(async () => {
  const b = await firefox.launch();
  const c = await b.newContext({ viewport: { width: 411, height: 640 }, locale: "en-US", hasTouch: true, colorScheme: "dark" });
  await c.addInitScript({ content: `if (location.host === "soundcloud.com") { try { localStorage.setItem("sl-app-pintura", '${gris}') } catch {} const correr = () => { ${codigo} }; if (document.documentElement) correr(); else new MutationObserver((_, o) => { if (document.documentElement) { o.disconnect(); correr(); } }).observe(document, { childList: true }); }` });
  const p = await c.newPage(), esp = (s) => p.waitForTimeout(s * 1000);
  p.on("pageerror", (e) => console.log("ROTO", String(e).slice(0, 200)));
  const foto = async (n) => console.log("FOTO " + n + "\n" + (await p.screenshot({ type: "jpeg", quality: 55 })).toString("base64") + "\nFIN " + n);
  const capas = () => p.evaluate(() => {
    const m = [...document.querySelectorAll("iframe")].map((f) => { try { return f.contentDocument; } catch { return null; } }).find((d) => d?.querySelector(".MuiDrawer-root, .MuiDialog-root, .MuiModal-root")), D = m || document, W = D.defaultView, r = [m ? "EN MARCO" : "SUELTA " + location.pathname];
    const f = (e, n) => { if (n > 9 || !e.getClientRects().length) return; const b = e.getBoundingClientRect(), s = W.getComputedStyle(e); r.push(" ".repeat(n) + e.tagName + "." + String(e.className?.baseVal ?? e.className).replace(/\s+/g, " ").slice(0, 90) + (e.id ? "#" + e.id : "") + " " + [b.left, b.top, b.width, b.height].map(Math.round) + " bg:" + s.backgroundColor + " " + s.position + " op" + s.opacity); [...e.children].slice(0, 5).forEach((x) => f(x, n + 1)); };
    D.querySelectorAll(".MuiDrawer-root, .MuiDialog-root, .MuiModal-root, .MuiPopover-root").forEach((e) => f(e, 0));
    return r.join("\n");
  });
  console.log("LANG");
  await p.addInitScript(() => { window.avisos = []; document.addEventListener("sl-app-avisa", (e) => window.avisos.push(e.detail)); });
  await p.goto("https://soundcloud.com/search/sounds?q=nino%20bravo", { waitUntil: "domcontentloaded" }); await esp(9);
  await p.locator(".searchList .sound .sc-artwork").first().click({ timeout: 8000 }).catch((e) => console.log("MARCA click", String(e).slice(0, 200))); await esp(9);
  const ver = async (n) => console.log("MARCA", n, JSON.stringify(await p.evaluate(() => window.avisos.splice(0).filter((a) => /^(comentarios|hecho)/.test(a)).map((a) => a.slice(0, 900)))));
  // Aquí no suena nada: se pone a mano la ficha de la canción
  await p.evaluate(() => { let b = document.querySelector(".playControls"); if (!b) { b = document.createElement("div"); b.className = "playControls"; document.body.append(b); }
    b.querySelectorAll(".playControls__soundBadge").forEach((x) => x.remove()); b.insertAdjacentHTML("afterbegin", '<div class="playControls__soundBadge"><a class="playbackSoundBadge__titleLink" href="/juan-alvarez-131/un-beso-y-una-flor-nino-bravo">x</a></div>'); }); await esp(6);
  console.log("MARCA barra", await p.evaluate(() => document.querySelector(".playControls .playbackSoundBadge__titleLink")?.getAttribute("href") + " " + document.querySelectorAll(".sound").length + " " + window.avisos.map((a) => a.slice(0, 40)).join("|")));
  console.log("MARCA mira", JSON.stringify(await p.evaluate(async () => { const r = await fetch("/juan-alvarez-131/un-beso-y-una-flor-nino-bravo"), h = await r.text(); let m; try { m = JSON.parse(h.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).map((d) => d.hydratable); } catch (e) { m = String(e); }
    return [r.status, h.length, m, h.slice(0, 200), document.querySelectorAll(".playControls").length, document.querySelectorAll(".playControls__soundBadge").length, document.documentElement.className, window.avisos.length]; })));
  await foto("pag"); await ver("lista");
  // Las escrituras no salen: se interceptan y solo se mira qué se habría mandado, con una sesión inventada
  await c.addCookies([{ name: "oauth_token", value: "INVENTADA", domain: ".soundcloud.com", path: "/", secure: true }]);
  await p.route(/api-v2\.soundcloud\.com\/(tracks\/\d+\/comments|comments\/)|graph\.soundcloud\.com/, (r) => { const q = r.request(), cuerpo = q.postData() || "";
    if (q.method() === "OPTIONS" || q.method() === "GET" || /query UserInteractions/.test(cuerpo)) return r.continue();
    if (!/body|nteraction/.test(cuerpo) && q.method() !== "DELETE") return r.continue();
    console.log("MARCA saldría", q.method(), q.url().replace(/client_id=\w+/, "client_id=X"), q.headers().authorization, cuerpo.slice(0, 500));
    return r.fulfill({ status: 200, headers: { "access-control-allow-origin": "https://soundcloud.com" }, contentType: "application/json", body: JSON.stringify({ data: { ok: 1 } }) }); });
  const cancion = "/juan-alvarez-131/un-beso-y-una-flor-nino-bravo", orden = (que, d) => p.evaluate((x) => document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: x })), que + ":" + JSON.stringify(d));
  await orden("comentar", { cancion, texto: "hola: \"qué tal\"\n😀", segundo: 72 }); await esp(4); await ver("comentar");
  await orden("comentario-gusta", { cancion, id: "123", si: true }); await esp(2); await orden("comentario-gusta", { cancion, id: "123", si: false }); await esp(2); await ver("gusta");
  await orden("comentario-borrar", { cancion, id: "123" }); await esp(4); await ver("borrar");
  await orden("comentar", { cancion: "/otra/cancion", texto: "no", segundo: 1 }); await esp(3); await ver("otra");
  await b.close();
})();
