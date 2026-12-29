// Cómo da SoundCloud el me gusta por dentro. Solo se lee
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), p = await (await nav.newContext({ viewport: { width: 1200, height: 900 }, bypassCSP: true })).newPage(), di = (...x) => console.log("MIRA", ...x);
  const js = new Map();
  p.on("response", async (r) => { if (/sndcdn\.com.*\.js/.test(r.url())) js.set(r.url(), await r.text().catch(() => "")); });
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(9000);
  for (const re of [/track_likes/g, /toggleLike|likeSound|LikeButton|isLiked/g, /Likes?Collection/g, /resource_type:"sound-?like|resource_type:"like/g]) {
    let n = 0;
    for (const [u, t] of js) for (const m of t.matchAll(re)) { if (n++ > 9) break; di(re.source.slice(0, 12), u.split("/").pop(), m.index, t.slice(Math.max(0, m.index - 250), m.index + 350).replace(/\n/g, " ")); }
  }
  const mods = await p.evaluate(() => {
    let req; const id = "x" + Date.now(); window.webpackJsonp.push([[id], { [id]: (m, e, r) => { req = r; } }, [[id]]]);
    const sale = [];
    for (const [k, { exports: e }] of Object.entries(req.c)) for (const x of [e, e?.default]) if (x && /object|function/.test(typeof x)) {
      let ks = []; try { ks = [...Object.keys(x), ...Object.getOwnPropertyNames(x.prototype || {}), ...Object.getOwnPropertyNames(Object.getPrototypeOf(x) || {})]; } catch {}
      const l = ks.filter((n) => /like/i.test(n)); if (l.length) sale.push([k, typeof x, x.prototype?.resource_type, l.slice(0, 12).join()]);
    }
    return sale;
  });
  for (const m of mods) di("MOD", JSON.stringify(m));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
