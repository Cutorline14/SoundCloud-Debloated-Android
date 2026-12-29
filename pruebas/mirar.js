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
  const js = new Map(), tareas = []; c.on("response", (r) => { if (/\.js(\?|$)/.test(r.url())) tareas.push(r.text().then((x) => js.set(r.url(), x)).catch(() => {})); });
  c.on("request", (r) => { if (/api|graphql/.test(r.url()) && /omment|graphql/i.test(r.url() + (r.postData() || ""))) console.log("PIDE", r.method(), r.url().replace(/client_id=[^&]+/, "client_id=X").slice(0, 300), Object.keys(r.headers()).join(), (r.postData() || "").slice(0, 1500).replace(/\n/g, " ")); });
  for (const u of ["https://soundcloud.com/juan-alvarez-131/un-beso-y-una-flor-nino-bravo", "https://soundcloud.com/n/juan-alvarez-131/un-beso-y-una-flor-nino-bravo"]) { await p.goto(u, { waitUntil: "domcontentloaded" }).catch(() => {}); await esp(14); console.log("PAGINA", p.url(), p.frames().map((f) => f.url().slice(0, 120)).join(" | ")); }
  await Promise.all(tareas);
  console.log("JS", js.size);
  const vistos = new Set();
  for (const [u, s] of js) for (const re of [/\/comments/g, /omment_?[lL]ike/g, /[lL]ike_?[cC]omment/g, /createComment|CreateComment|deleteComment|DeleteComment/g, /track_time|trackTime|timestamp_ms/g, /ranslateComment|comment_translat|TranslationBody/gi]) { let n = 0; for (const x of s.matchAll(re)) { if (n++ > 5) break; const q = s.slice(Math.max(0, x.index - 260), x.index + 420).replace(/\s+/g, " "); if (vistos.has(q.slice(200, 330))) continue; vistos.add(q.slice(200, 330)); console.log("COD", u.split("/").pop().slice(0, 40), "[" + x[0] + "]", q); } }
  await b.close();
})();
