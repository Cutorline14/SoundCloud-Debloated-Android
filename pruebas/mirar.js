// Qué deja hacer SoundCloud con su propia cola
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), p = await (await nav.newContext({ viewport: { width: 1200, height: 800 } })).newPage();
  await p.goto("https://soundcloud.com/monstercat/sets/monstercat-best-of-2024", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(7000);
  console.log("MIRA", JSON.stringify(await p.evaluate(() => Object.keys(window).filter((k) => /webpack/i.test(k)).map((k) => [k, Array.isArray(window[k]), window[k].length]))));
  console.log("MIRA", await p.evaluate(() => {
    const g = window.webpackJsonp; if (!g) return "sin webpackJsonp";
    let req; g.push([["sl-mira"], { "sl-mira": (m, e, r) => { req = r; } }, [["sl-mira"]]]);
    if (!req) return "sin require"; window.pedirModulo = req;
    const v = [], ver = (o, id, como) => { if (!o || (typeof o !== "object" && typeof o !== "function")) return; let n = []; for (let q = o, i = 0; q && q !== Object.prototype && q !== Function.prototype && i < 4; q = Object.getPrototypeOf(q), i++) n.push(...Object.getOwnPropertyNames(q)); n = [...new Set(n)]; const t = n.join(" "); if (/playNext|getQueue|shuffle|addItems|toggleShuffle|autoplay/i.test(t)) v.push(id + como + ": " + t.slice(0, 1500)); };
    for (const [id, m] of Object.entries(req.c)) { try { ver(m.exports, id, ""); ver(m.exports?.default, id, ".default"); ver(m.exports?.prototype, id, ".prototype"); ver(m.exports?.default?.prototype, id, ".default.prototype"); } catch {} }
    return "modulos " + Object.keys(req.c).length + "\n" + v.join("\n");
  }));
  await nav.close();
})();
