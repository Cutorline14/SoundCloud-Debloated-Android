// El gestor de la cola de SoundCloud y cómo le pide canciones Inicio
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), p = await (await nav.newContext({ viewport: { width: 1200, height: 900 } })).newPage(), js = new Map(), di = (n, t) => { for (let i = 0; i < t.length; i += 3500) console.log("MIRA", n, i, t.slice(i, i + 3500).replace(/\n/g, " ")); };
  p.on("response", async (r) => { if (/sndcdn\.com.*\.js/.test(r.url())) js.set(r.url(), await r.text().catch(() => "")); });
  await p.goto("https://soundcloud.com/marshmellomusic/alone", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(9000);
  for (const [, t] of js) {
    const a = t.indexOf("hasFallback:{initial:!1}"); if (a > 0) di("GESTOR", t.slice(a + 60, a + 11500));
    const b = t.indexOf('kind:"set-current-track"'); if (b > 0) { for (const m of t.matchAll(/case"(play[^"]*|toggle[^"]*|set-[^"]*|add-[^"]*|queue[^"]*)"|"(play-[a-z-]+|toggle-play[a-z-]*|play)":/g)) if (Math.abs(m.index - b) < 40000) console.log("MIRA CASO", m[0], t.slice(m.index, m.index + 420).replace(/\n/g, " ")); di("WEBI", t.slice(b - 4200, b - 300)); }
  }
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
