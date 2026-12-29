// Busca el marco de Inicio de SoundCloud y mira cómo está hecho
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), ctx = await nav.newContext({ viewport: { width: 412, height: 800 }, colorScheme: "dark", userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0" });
  const p = await ctx.newPage();
  await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(6000);
  for (const url of ["/n/embeds/home-sdui"]) {
    const r = await p.goto("https://soundcloud.com" + url, { waitUntil: "domcontentloaded" }).catch((e) => null);
    await p.waitForTimeout(4000);
    console.log("PRUEBA", url, r?.status(), p.url(), await p.evaluate(() => {
      const filas = [];
      const ver = (el, n) => { if (n > 16 || filas.length > 120) return; const c = getComputedStyle(el), r = el.getBoundingClientRect(); filas.push(" ".repeat(n) + `${el.tagName}.${String(el.className?.baseVal ?? el.className).slice(0, 70)}#${el.id} fondo=${c.backgroundColor} pad=${c.padding} mar=${c.margin} x=${r.left | 0}-${r.right | 0} y=${r.top | 0} ${c.overflowX}`); for (const h of el.children) if (!/SCRIPT|STYLE|LINK|HEAD|svg/.test(h.tagName) && h.id !== "onetrust-consent-sdk") ver(h, n + 1); };
      ver(document.documentElement, 0); return "\n" + filas.join("\n");
    }).catch(String));
  }
  // De dónde sale el color 18,18,18
  console.log("REGLAS", await p.evaluate(() => { const v = []; const mirar = (reglas) => { for (const r of reglas) { if (r.cssRules?.length) mirar(r.cssRules); if (/#121212|18, ?18, ?18/i.test(r.style?.cssText || "") && /background|surface|--/.test(r.style.cssText)) v.push(r.selectorText + " { " + [...r.style].filter((n) => /#121212|18, ?18, ?18/i.test(r.style.getPropertyValue(n))).map((n) => n + ":" + r.style.getPropertyValue(n)).join("; ").slice(0, 500) + " }"); } }; for (const h of document.styleSheets) try { mirar(h.cssRules); } catch {} return "\n" + v.join("\n"); }));
  await nav.close();
})();
