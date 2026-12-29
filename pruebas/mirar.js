const { firefox } = require("playwright"), fs = require("fs");
const E = "app/src/main/assets/extension/", leer = (a) => fs.readFileSync(E + a, "utf8");
const codigo = `(() => {\nconst ASPECTO = ${JSON.stringify(leer("movil.css"))}, ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "p";\n${["entorno.js", "toques.js", "cancion.js", "guion.user.js"].map(leer).join("\n")}\n})();`;
const gris = JSON.stringify({ acento: "242,242,242", fondo: "20,20,20", tarjeta: "48,48,48", sobre: "26,26,26" });
(async () => {
  const b = await firefox.launch();
  const c = await b.newContext({ viewport: { width: 411, height: 640 }, locale: "en-US", hasTouch: true, colorScheme: "dark" });
  await c.addInitScript({ content: `if (location.host === "soundcloud.com") { try { localStorage.setItem("sl-app-pintura", '${gris}') } catch {} ${codigo} }` });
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
  for (const u of ["/n/estopa-official/como-camaron?theme=dark", "/n/estopa-official/como-camaron?theme=dark&v2_layout=true&embedded=crossfade&webi_embed_id=aaaaaaaa-1111-2222-3333-444444444444"]) {
    await p.goto("https://soundcloud.com" + u, { waitUntil: "domcontentloaded" }).catch((e) => console.log("NO", String(e).slice(0, 100))); await esp(9);
    console.log("RUTA", p.url(), await p.evaluate(() => [document.querySelectorAll("main").length, document.body.className, [...document.querySelectorAll("button")].map((x) => (x.getAttribute("aria-label") || x.textContent).trim().slice(0, 30)).join("|").slice(0, 700)])); await foto("pagina" + u.length);
    const q = p.locator("button", { hasText: /comment/i });
    console.log("BOTONES", await q.count(), await q.allTextContents().catch(() => ""));
    for (let i = await q.count() - 1; i >= 0; i--) { try { await q.nth(i).click({ timeout: 2500 }); await esp(3); const t = await capas(); if (t.length > 60) { console.log("CAPAS\n" + t); await foto("abierto" + u.length); break; } } catch (e) { console.log("no", i); } }
  }
  await b.close();
})();
