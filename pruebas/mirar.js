// Cómo da SoundCloud el me gusta por dentro. Solo se lee
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), p = await (await nav.newContext({ viewport: { width: 1200, height: 900 }, bypassCSP: true })).newPage(), di = (...x) => console.log("MIRA", ...x);
  const js = new Map();
  p.on("response", async (r) => { if (/sndcdn\.com.*\.js/.test(r.url())) js.set(r.url(), await r.text().catch(() => "")); });
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(9000);
  const ver = (re, antes, tras, max = 3) => { let n = 0; for (const [u, t] of js) for (const m of t.matchAll(re)) { if (n++ >= max) break; di("==", re.source, u.split("/").pop(), m.index, t.slice(Math.max(0, m.index - antes), m.index + tras).replace(/\n/g, " ")); } };
  ver(/targetType:"user",state:t,persist:!0/g, 200, 4200, 1);
  ver(/soundLikesIds/g, 500, 900, 4);
  const r = await p.evaluate(() => { let req; const id = "x" + Date.now(); window.webpackJsonp.push([[id], { [id]: (m, e, r) => { req = r; } }, [[id]]]); return [39, 423, 18].map((n) => { const e = req(n); return n + " " + typeof e + " " + Object.keys(e.prototype || e).join() + "\n" + (e.prototype ? Object.getOwnPropertyNames(Object.getPrototypeOf(e.prototype)).join() + String(e.prototype.toggle || "") + String(e.prototype.setup || "") : String(e.like || "") + String(e.follow || "")); }); });
  for (const x of r) di("EV", x.replace(/\n/g, " "));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
