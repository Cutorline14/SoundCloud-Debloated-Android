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
  await p.goto("https://soundcloud.com/robots.txt"); 
  await p.evaluate(() => { document.documentElement.innerHTML = '<body style="margin:0;background:#141414"><iframe class="webiIframe" style="border:0;width:411px;height:640px" src="/n/juan-alvarez-131/un-beso-y-una-flor-nino-bravo?theme=dark&v2_layout=true&embedded=crossfade&webi_embed_id=aaaaaaaa-1111-2222-3333-444444444444"></iframe>'; });
  await esp(10); const m = p.frames().find((f) => f.url().includes("/n/"));
  console.log("ENLACES", JSON.stringify(await m.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => /^(\/n)?\/[^/]+\/[^/?]+/.test(h)).slice(0, 12))));
  await m.evaluate(() => [...document.querySelectorAll("main a[href]")].find((a) => /^(\/n)?\/[^/]+\/[^/?]+$/.test(a.getAttribute("href").split("?")[0]) && !/\/(sets|popular|charts)/.test(a.getAttribute("href")))?.click()); await esp(8);
  console.log("AHORA", m.url());
  const clicables = () => m.evaluate(() => [...document.querySelectorAll("button, a, input, textarea, [role=button]")].filter((e) => e.getClientRects().length && /comment/i.test((e.getAttribute("aria-label") || "") + e.textContent + (e.placeholder || ""))).map((e, i) => { e.dataset.prueba = i; return e.tagName + ":" + (e.getAttribute("aria-label") || e.placeholder || e.textContent).slice(0, 50); }));
  console.log("CLICABLES", JSON.stringify(await clicables())); await foto("pagina");
  const n = (await clicables()).length;
  for (let i = 0; i < n; i++) {
    try { await m.locator(`[data-prueba="${i}"]`).first().click({ timeout: 2500 }); } catch (e) { console.log("no", i, String(e).slice(0, 80)); continue; }
    await esp(3); const t = await capas(); await foto("tras" + i); console.log("CAPAS " + i + "\n" + t.slice(0, 9000));
    if (t.split("\n").length > 12) break; await p.keyboard.press("Escape"); await esp(1); await clicables();
  }
  await b.close();
})();
