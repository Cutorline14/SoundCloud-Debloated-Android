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
  await p.goto("https://soundcloud.com/robots.txt"); 
  await p.evaluate(() => { document.documentElement.innerHTML = '<body style="margin:0;background:#141414"><iframe class="webiIframe" style="border:0;width:411px;height:640px" src="/n/juan-alvarez-131/un-beso-y-una-flor-nino-bravo?theme=dark&v2_layout=true&embedded=crossfade&webi_embed_id=aaaaaaaa-1111-2222-3333-444444444444"></iframe>'; });
  await esp(10); const m = p.frames().find((f) => f.url().includes("/n/"));
  console.log("DENTRO", JSON.stringify(await m.evaluate(() => [location.pathname, document.documentElement.dataset.slVersion || "no estaba"])));
  if (await m.evaluate(() => !document.documentElement.dataset.slVersion)) await m.addScriptTag({ content: codigo });
  await esp(2); await foto("sin");
  for (const [n, franja] of [["clara", "rgba(255,255,255,.4)"], ["transparente", "transparent"]]) {
    await m.evaluate(([franja]) => { document.querySelector("#falsa")?.remove(); const d = document.createElement("div"); d.id = "falsa"; d.className = "MuiDrawer-root MuiModal-root"; d.style = "position:fixed;inset:0;z-index:1300";
      d.innerHTML = `<div class="MuiBackdrop-root MuiModal-backdrop" style="position:fixed;inset:0;background:rgba(150,150,150,.75)"></div><div class="MuiPaper-root" style="position:fixed;left:0;right:0;bottom:64px;height:480px;background:#121212;color:#fff;border-radius:12px 12px 0 0"><h2>31 Comments</h2><p>Hola</p></div><div style="position:fixed;bottom:0;left:0;right:0"><div style="background:${franja};padding:12px"><form><div class="MuiFormControl-root MuiTextField-root"><div class="MuiInputBase-root" style="background:#494949;border:1px solid #888;border-radius:24px;height:40px"><input placeholder="Comment at 0:11" style="background:none;border:0;color:#fff"></div></div></form></div></div>`; document.body.append(d); }, [franja]);
    await foto(n + "_antes"); await esp(1); await foto(n + "_despues");
    console.log(n, JSON.stringify(await m.evaluate(() => [...document.querySelectorAll("[data-sl-franja]")].map((e) => [e.getBoundingClientRect().height, getComputedStyle(e).backgroundColor]).concat([getComputedStyle(document.querySelector("#falsa .MuiBackdrop-root")).backgroundColor]))));
  }
  await b.close();
})();
