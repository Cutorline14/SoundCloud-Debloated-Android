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
  // Un perfil, con los botones que SoundCloud pone encima de la foto cuando es el tuyo
  await p.goto("https://soundcloud.com/juan-alvarez-131", { waitUntil: "domcontentloaded" }); await esp(8);
  console.log("MARCA", JSON.stringify(await p.evaluate(() => {
    const a = document.querySelector(".profileHeaderInfo__avatar"), im = a?.querySelector(".image"); if (!im) return "sin foto";
    const caja = document.createElement("div"); caja.className = "editImage customImage alwaysShowEditButton"; im.before(caja);
    const sel = document.createElement("div"); sel.className = "editImage__select"; caja.append(sel); sel.append(im);
    sel.insertAdjacentHTML("beforeend", '<div class="editImage__Overlay"></div><div class="editImage__button" style="opacity:1"><button class="imageEditDropdownButton sc-button sc-button-medium">Update image</button><button class="imageDeleteButton sc-button">Delete image</button></div>');
    return [...a.querySelectorAll("button")].map((b) => b.getClientRects().length);
  })));
  await foto("perfil");
  await p.locator(".profileHeaderInfo__avatar").click({ timeout: 5000 }).catch((e) => console.log("MARCA fallo", String(e).slice(0, 200))); await esp(1);
  console.log("MARCA avisos", JSON.stringify(await p.evaluate(() => window.avisos)).slice(0, 600));
  await b.close();
})();
