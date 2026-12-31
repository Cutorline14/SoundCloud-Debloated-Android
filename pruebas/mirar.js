const { firefox } = require("playwright"), zlib = require("zlib"), di = (...x) => console.log("MIRA", ...x);
(async () => {
  const nav = await firefox.launch(), c = await nav.newContext({ locale: "en-US", viewport: { width: 411, height: 850 } }), p = await c.newPage(), js = new Map(), t0 = Date.now();
  p.on("response", async (r) => { const u = r.url(); if (/sndcdn\.com\/assets\/.*\.js/.test(u)) { js.set(u, await r.text().catch(() => "")); di("JS", Date.now() - t0, u.split("/").pop(), js.get(u).length); } });
  await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(9000);
  di("CUERPO", await p.evaluate(() => [...document.body.children].map((e) => e.tagName + "#" + e.id + "." + e.className).join(" ").slice(0, 600)));
  di("GALLETAS", (await c.cookies("https://soundcloud.com")).map((x) => x.name + (x.httpOnly ? "(H)" : "")).join());
  const todo = {}; for (const [k, t] of js) if (/StatsigReady/.test(t)) { const s = []; for (const m of t.matchAll(/WaitsForStatsigReady|hasStatsigReadyTimedOut|StatsigReadyTime|WithStatsig/g)) s.push([m.index, t.slice(Math.max(0, m.index - 1200), m.index + 1500)]); todo[k.split("/").pop()] = s.slice(0, 14); }
  const b = zlib.brotliCompressSync(Buffer.from(JSON.stringify(todo))).toString("base64"); for (let i = 0; i < b.length; i += 4000) console.log("Z:" + b.slice(i, i + 4000));
  await p.goto("https://soundcloud.com/n/embeds/home-sdui?crossfade=true&embedded=module&theme=dark"); await p.waitForTimeout(5000); di("SDUI", await p.evaluate(() => document.body.innerText.replace(/\s+/g, " ").slice(0, 200) + " IMG " + document.images.length));
  await nav.close();
})().catch((e) => { di("ERROR", e.stack); process.exit(0); });
