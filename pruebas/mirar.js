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
    const v = [], pm = Object.values(req.c).map((m) => m.exports).find((e) => e && typeof e.toggleShuffle === "function" && typeof e.playNext === "function");
    const idPm = Object.keys(req.c).find((x) => req.c[x].exports === pm); const cod = String(req.m[804]); for (let i = 0; i < cod.length; i += 900) v.push("COD " + cod.slice(i, i + 900)); const S = req.c[28].exports.default || req.c[28].exports; for (const n of ["getInstance", "getNewInstance", "hashFn", "prepareArgs", "resolve", "_resolve", "normalize"]) v.push("SOUND " + n + " = " + String(S[n]).slice(0, 700)); const Q = req.c[191].exports.default || req.c[191].exports; v.push("ITEM " + Object.entries(Q.prototype).filter(([, f]) => typeof f === "function").slice(0, 25).map(([n, f]) => n + "=" + String(f).slice(0, 400)).join(" ## "));
    for (const [id, m] of Object.entries(req.c)) { const e = m.exports?.default || m.exports; const t = e?.prototype?.resource_type || (typeof e === "function" && e.resource_type); if (t === "sound" || t === "queue-item" || /queue/i.test(t || "")) v.push("MODELO " + id + " " + t + " estaticos=" + Object.getOwnPropertyNames(e)); }
    const it = pm.getQueue().at(0); v.push("PRIMERA " + (it ? Object.keys(it) + " | " + Object.getOwnPropertyNames(Object.getPrototypeOf(it)) + " | " + JSON.stringify(it.sound?.attributes || {}).slice(0, 900) : "vacia") + " total " + pm.getQueue().length);
    return "\n" + v.join("\n");
  }));
  await nav.close();
})();
