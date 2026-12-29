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
  const js = new Map(); p.on("response", async (r) => { if (/sndcdn\.com.*\.js/.test(r.url())) js.set(r.url(), await r.text().catch(() => "")); });
  await p.goto("https://soundcloud.com/search/sounds?q=nino%20bravo", { waitUntil: "domcontentloaded" }); await esp(9);
  for (const [u, s] of js) for (const x of s.matchAll(/setMessageHandler\("([^"]+)"/g)) console.log("MANDO", u.split("/").pop(), x[1]);
  for (const [u, s] of js) { let k = -1; while ((k = s.indexOf(".relationship,", k + 1)) >= 0) console.log("REL", u.split("/").pop(), s.slice(k - 200, k + 350)); }
  for (const [u, s] of js) for (const x of s.matchAll(/.{200}ie=\{[^}]{0,300}\}/g)) if (/like/i.test(x[0])) console.log("IE", x[0].slice(-420));
  console.log("API", JSON.stringify(await p.evaluate(async () => {
    const html = await (await fetch("/juan-alvarez-131/un-beso-y-una-flor-nino-bravo")).text(), h = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]);
    const s = h.find((d) => d.hydratable === "sound").data, cli = h.find((d) => d.hydratable === "apiClient")?.data, r = { id: s.id, n: s.comment_count, cli: !!cli?.id, tipos: h.map((d) => d.hydratable) };
    for (const q of ["threaded=0&filter_replies=0", "threaded=1&filter_replies=0", "threaded=0&filter_replies=1", "sort=newest&threaded=0"]) { const x = await fetch(`https://api-v2.soundcloud.com/tracks/${s.id}/comments?${q}&limit=100&offset=0&client_id=${cli?.id}`); const j = await x.json().catch(() => null); r[q] = [x.status, j?.collection?.length, !!j?.next_href, j?.collection?.slice(0, 2).map((c) => ({ t: c.timestamp, b: c.body?.slice(0, 40), c: c.created_at, u: c.user?.username, a: c.user?.avatar_url, k: Object.keys(c).join() }))]; }
    return r;
  })));
  await b.close();
})();
