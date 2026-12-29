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
    const idPm = Object.keys(req.c).find((x) => req.c[x].exports === pm); v.push("MODULO " + idPm + " " + String(req.m[idPm]));
    for (const [id, m] of Object.entries(req.c)) { const e = m.exports?.default || m.exports; const t = e?.prototype?.resource_type || (typeof e === "function" && e.resource_type); if (t === "sound" || t === "queue-item" || /queue/i.test(t || "")) v.push("MODELO " + id + " " + t + " estaticos=" + Object.getOwnPropertyNames(e)); }
    const it = pm.getQueue().at(0); v.push("PRIMERA " + (it ? Object.keys(it) + " | " + Object.getOwnPropertyNames(Object.getPrototypeOf(it)) + " | " + JSON.stringify(it.sound?.attributes || {}).slice(0, 900) : "vacia") + " total " + pm.getQueue().length);
    return "\n" + v.join("\n");
  }));
  // Con la lista sonando: qué hay en la cola y cómo queda al barajar
  await p.locator(".trackItem .sc-button-play, .soundTitle .sc-button-play").first().click({ force: true }); await p.waitForTimeout(2500);
  await p.evaluate(() => [...document.querySelectorAll(".auth-modal .modal__closeButton")].forEach((b) => b.click())); await p.waitForTimeout(1000);
  await p.locator(".trackItem .sc-button-play").nth(1).click({ force: true }).catch(() => {}); await p.waitForTimeout(4000);
  for (const cual of ["normal", "barajada"]) { console.log("MIRA cola", cual, await p.evaluate(() => { const pm = Object.values(window.pedirModulo.c).map((m) => m.exports).find((e) => typeof e?.toggleShuffle === "function"); const q = pm.getQueue(); return JSON.stringify({ estado: pm.getQueueState(), barajar: pm.getState("shuffle"), atras: pm.hasMoreAhead(), reserva: pm.hasFallback(), suena: pm.isPlaying(), pistas: q.map((x) => [x.sound?.get("title"), x.sound?.get("policy"), x.explicit, Object.keys(x).join()]).slice(0, 14), cuantas: q.length }); })); await p.evaluate(() => Object.values(window.pedirModulo.c).map((m) => m.exports).find((e) => typeof e?.toggleShuffle === "function").toggleShuffle()); await p.waitForTimeout(1500); }
  await nav.close();
})();
