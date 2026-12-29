// Los botones de la página de una canción, normal y Go+, con lo que pone la app
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
(async () => {
  const nav = await firefox.launch();
  const ctx = await nav.newContext({ viewport: { width: 411, height: 760 }, deviceScaleFactor: 1.5, serviceWorkers: "block", colorScheme: "dark", bypassCSP: true, userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0" });
  const codigo = `localStorage.setItem("sl-app-pintura", JSON.stringify({ acento: "242,242,242", fondo: "20,20,20", tarjeta: "48,48,48", sobre: "18,18,18" }));
(() => { const ASPECTO = "", ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "1.1.5";\n${leer("entorno.js")}\n${leer("toques.js")}\n${leer("cancion.js")}\n${leer("guion.user.js")}\n})();`;
  const p = await ctx.newPage(); await p.goto("https://soundcloud.com/discover"); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.documentElement.innerHTML = "<body style='margin:0;background:#141414'></body>"; });
  for (const [cual, ruta] of [["go", "/n/nino-bravo-official/un-beso-y-una-flor-1"], ["normal", "/n/monstercat/barely-alive-speed-demon"]]) {
    await p.evaluate((r) => { document.body.innerHTML = `<iframe src="${r}" style="border:0;width:411px;height:760px"></iframe>`; }, ruta); await p.waitForTimeout(6000);
    const f = p.frames().find((f) => f.url().includes("/n/")); if (!f) { console.log("MIRA sin marco"); continue; }
    await f.addScriptTag({ content: codigo }).catch((e) => console.log("ERROR", String(e).slice(0, 300)));
    await f.evaluate(() => document.dispatchEvent(new Event("DOMContentLoaded"))); await p.waitForTimeout(4000);
    console.log("MIRA", cual, f.url(), await f.evaluate(() => {
      const v = [], seVe = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; let caja = [...document.querySelectorAll("main button")].find(seVe); if (!caja) return document.body.innerText.slice(0, 300);
      const marca = (el) => { const c = getComputedStyle(el), r = el.getBoundingClientRect(); return `${el.tagName}.${String(el.className?.baseVal ?? el.className).replace(/Mui(Button|Stack)[\w-]*/g, "").replace(/\s+/g, " ").slice(0, 60)} [${[...el.attributes].filter((a) => !/class|style|^d$/.test(a.name)).map((a) => a.name + "=" + a.value.slice(0, 40)).join(",")}] x=${r.left | 0}-${r.right | 0} y=${r.top | 0}-${r.bottom | 0} ${c.display}/${c.flexWrap}/${c.flexDirection} gap=${c.gap} pad=${c.padding} mar=${c.margin} op=${c.opacity} fondo=${c.backgroundColor} col=${c.color} just=${c.justifyContent} min=${c.minWidth}`; };
      const arriba = []; for (let e = caja; arriba.length < 14 && e && e.tagName !== "MAIN"; e = e.parentElement) arriba.push(marca(e));
      let fila = caja; while (fila.parentElement && fila.querySelectorAll("button").length < 4) fila = fila.parentElement;
      const ver = (el, n) => { if (v.length < 40) { v.push(" ".repeat(n) + marca(el)); if (el.tagName !== "svg") for (const h of el.children) ver(h, n + 1); } }; ver(fila, 0);
      return "\nARRIBA\n" + arriba.join("\n") + "\nFILA\n" + v.join("\n");
    }));
    console.log("FOTO " + cual); console.log((await p.screenshot({ type: "jpeg", quality: 60 })).toString("base64")); console.log("FIN " + cual);
  }
  await nav.close();
})();
