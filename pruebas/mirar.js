// Los botones de la página de una canción, normal y Go+, con lo que pone la app
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
(async () => {
  const nav = await firefox.launch();
  const ctx = await nav.newContext({ viewport: { width: 411, height: 760 }, deviceScaleFactor: 1.5, serviceWorkers: "block", colorScheme: "dark", bypassCSP: true, userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0" });
  const codigo = `localStorage.setItem("sl-app-pintura", JSON.stringify({ acento: "242,242,242", fondo: "20,20,20", tarjeta: "48,48,48", sobre: "18,18,18" }));
(() => { const ASPECTO = "", ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "1.1.5";\n${leer("entorno.js")}\n${leer("toques.js")}\n${leer("cancion.js")}\n${leer("guion.user.js")}\n})();`;
  const p = await ctx.newPage(); await p.goto("https://soundcloud.com/discover"); await p.waitForTimeout(1500);
  await p.evaluate(() => { document.documentElement.innerHTML = "<body style='margin:0;background:#141414'></body>"; });
  const N = "/n/monstercat/barely-alive-speed-demon";
  for (const [cual, ruta, ancho = 411] of [["suelta", N], ["tira", N], ["go_tira_envuelta", N], ["tira_envuelta_estrecha", N, 350]]) {
    await p.evaluate(([r, a]) => { document.body.innerHTML = `<iframe src="${r}" style="border:0;width:${a}px;height:760px"></iframe>`; }, [ruta, ancho]); await p.waitForTimeout(6000);
    const f = p.frames().find((f) => f.url().includes("/n/")); if (!f) { console.log("MIRA sin marco"); continue; }
    await f.addScriptTag({ content: codigo }).catch((e) => console.log("ERROR", String(e).slice(0, 300)));
    await f.evaluate(() => document.dispatchEvent(new Event("DOMContentLoaded"))); await p.waitForTimeout(4000);
    // La página sin cuenta sale sin canción: se le ponen el play y el contador como en las capturas
    await f.evaluate((go) => {
      const seVe = (e) => e.getClientRects().length, play = [...document.querySelectorAll("main button")].find(seVe), fila = play.parentElement.parentElement, botones = fila.lastElementChild;
      for (const b of botones.children) { b.disabled = false; b.classList.remove("Mui-disabled"); if (b.ariaLabel === "Download track") b.remove(); if (b.dataset.slOculto) { delete b.dataset.slOculto; b.style.display = "flex"; } }
      botones.firstElementChild.append(Object.assign(document.createElement("span"), { textContent: go ? "112" : "76.48K", style: "font:bold 14px sans-serif;margin-left:6px" }));
      play.disabled = false; play.classList.remove("Mui-disabled");
      if (go) { const a = document.createElement("a"); a.href = "/go"; a.className = play.className; a.setAttribute("aria-label", "Listen with Go+"); a.setAttribute("data-sl-play", ""); a.append(...play.childNodes); play.replaceWith(a); }
    }, cual.startsWith("go"));
    await f.evaluate((cual) => {
      const seVe = (e) => e.getClientRects().length, primero = [...document.querySelectorAll("main a, main button")].filter((e) => seVe(e) && e.querySelector("svg"))[0], fila = primero.parentElement.parentElement, botones = fila.lastElementChild;
      const otro = botones.children[2].cloneNode(true); otro.removeAttribute("data-sl-oculto"); otro.removeAttribute("aria-label"); otro.style.removeProperty("display"); if (!otro.getClientRects().length) otro.innerHTML = botones.lastElementChild.innerHTML; botones.children[1].after(otro);
      if (cual.includes("envuelta")) for (const b of [...botones.children]) { const s = document.createElement("span"); b.replaceWith(s); s.append(b); }
      if (cual.includes("tira")) { const t = document.createElement("div"); t.style.cssText = "overflow-x:auto;min-width:0;scrollbar-width:none;padding-left:4px"; botones.replaceWith(t); t.append(botones); botones.style.cssText = "width:max-content;padding:0 0 0 12px;margin:0"; }
      document.body.append(document.createElement("i"));
    }, cual); await p.waitForTimeout(1500);
    console.log("MIRA", cual, await f.evaluate(() => { const fila = document.querySelector("[data-sl-fila]"); if (!fila) return "SIN FILA " + document.documentElement.dataset.sl; const m = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return [e.ariaLabel || e.tagName, r.left | 0, r.right | 0, r.top | 0, r.bottom | 0, c.backgroundColor, c.color].join(" "); }; const mueve = [...fila.querySelectorAll("div")].filter((e) => { e.scrollLeft = 50; return e.scrollLeft > 0; }).length; return "\nSE DESLIZAN " + mueve + "\n" + [fila, ...fila.querySelectorAll("a, button, [data-sl-grande] svg")].map(m).join("\n"); }));
    console.log("FOTO " + cual); console.log((await p.screenshot({ type: "jpeg", quality: 60 })).toString("base64")); console.log("FIN " + cual);
  }
  await nav.close();
})();
