// Cómo son los comentarios en la página de una canción
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), p = await (await nav.newContext({ viewport: { width: 1200, height: 900 } })).newPage(), di = (...x) => console.log("MIRA", ...x);
  await p.goto("https://soundcloud.com/monstercat/sullivan-king-thrones-of-blood", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
  for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 900); await p.waitForTimeout(1500); }
  di("LISTAS", JSON.stringify(await p.evaluate(() => [...document.querySelectorAll("[class*=omment]")].map((x) => x.tagName + "." + x.className).filter((x, i, t) => t.indexOf(x) === i))));
  di("UNO", await p.evaluate(() => { const c = document.querySelector(".commentsList__item, .commentItem, [class*=commentItem]"); return c ? c.outerHTML.replace(/\s+/g, " ").slice(0, 3500) : "no hay"; }));
  di("CABECERA", await p.evaluate(() => { const c = document.querySelector(".commentsList, [class*=commentsList]"); let x = c; for (let i = 0; i < 4 && x; i++) x = x.parentElement; return x ? x.outerHTML.replace(/\s+/g, " ").slice(0, 3500) : "no hay"; }));
  di("MARCOS", JSON.stringify(p.frames().map((f) => f.url().slice(0, 120))));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
