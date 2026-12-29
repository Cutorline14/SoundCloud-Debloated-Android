// Busca el marco de Inicio de SoundCloud y mira cómo está hecho
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), ctx = await nav.newContext({ viewport: { width: 412, height: 800 }, colorScheme: "dark", userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0" });
  const p = await ctx.newPage();
  await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(6000);
  const guiones = await p.evaluate(() => [...document.scripts].map((s) => s.src).filter((s) => s.includes("sndcdn")));
  for (const g of guiones) {
    const t = await (await fetch(g)).text();
    for (const m of t.matchAll(/homeSduiEmbed|embeds\/home|\/n\/[a-z][\w\/-]*/g)) console.log("CODIGO", g.split("/").pop(), t.slice(Math.max(0, m.index - 250), m.index + 350).replace(/\s+/g, " "));
    for (const m of t.matchAll(/[^{}]*homeSdui[^{}]*\{[^{}]*\}/g)) console.log("CSS", m[0].slice(0, 300));
  }
  for (const hoja of await p.evaluate(() => [...document.styleSheets].map((s) => s.href).filter(Boolean))) {
    const t = await (await fetch(hoja)).text().catch(() => "");
    for (const m of t.matchAll(/[^{}]*(homeSdui|webiIframe)[^{}]*\{[^{}]*\}/g)) console.log("CSS", m[0].slice(0, 300));
  }
  for (const url of ["/n/embeds/home", "/n/home", "/n/discover", "/n/embeds/discover", "/n/embeds/sdui/home", "/n"]) {
    const r = await p.goto("https://soundcloud.com" + url, { waitUntil: "domcontentloaded" }).catch((e) => null);
    await p.waitForTimeout(4000);
    console.log("PRUEBA", url, r?.status(), p.url(), await p.evaluate(() => {
      const filas = [];
      const ver = (el, n) => { if (n > 9 || filas.length > 45) return; const c = getComputedStyle(el), r = el.getBoundingClientRect(); filas.push(" ".repeat(n) + `${el.tagName}.${String(el.className?.baseVal ?? el.className).slice(0, 70)}#${el.id} fondo=${c.backgroundColor} pad=${c.padding} mar=${c.margin} x=${r.left | 0}-${r.right | 0} y=${r.top | 0} ${c.overflowX}`); for (const h of el.children) if (!/SCRIPT|STYLE|LINK|HEAD/.test(h.tagName)) ver(h, n + 1); };
      ver(document.documentElement, 0); return "\n" + filas.join("\n");
    }).catch(String));
  }
  await nav.close();
})();
