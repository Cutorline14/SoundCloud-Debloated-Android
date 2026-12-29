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
    for (const n of ["playNext", "playPrev", "setCurrentItem", "toggleShuffle", "pullNext", "enableAutoplay", "setRepeatMode", "cycleRepeatMode", "hasFallback", "hasMoreAhead", "toggleSource", "playSource", "setInitialSource", "attachSourceReaders", "getQueueState", "getQueue", "replaceQueue", "createBackfillSourceReader", "addExplicitQueueItem"]) v.push("PM " + n + " = " + String(pm[n]));
    const q = pm.getQueue(); let o = Object.getPrototypeOf(q); v.push("COLA propias " + Object.keys(q)); v.push("COLA proto " + Object.getOwnPropertyNames(o));
    for (const n of Object.getOwnPropertyNames(o)) if (typeof o[n] === "function" && n !== "constructor") v.push("Q " + n + " = " + String(o[n]).slice(0, 1500));
    return "\n" + v.join("\n");
  }));
  await nav.close();
})();
