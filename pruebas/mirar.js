// Cómo da SoundCloud el me gusta por dentro. Solo se lee
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), p = await (await nav.newContext({ viewport: { width: 1200, height: 900 }, bypassCSP: true })).newPage(), di = (...x) => console.log("MIRA", ...x);
  const js = new Map();
  p.on("response", async (r) => { if (/sndcdn\.com.*\.js/.test(r.url())) js.set(r.url(), await r.text().catch(() => "")); });
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(9000);
  const ver = (re, antes, tras, max = 3) => { let n = 0; for (const [u, t] of js) for (const m of t.matchAll(re)) { if (n++ >= max) break; di("==", re.source, u.split("/").pop(), m.index, t.slice(Math.max(0, m.index - antes), m.index + tras).replace(/\n/g, " ")); } };
  ver(/appendScope:"likeButton"/g, 100, 2300, 1);
  ver(/"soundLikes?"|soundLikes(?!Ids|Create|Delete)/g, 900, 900, 4);
  ver(/setAssociation|toggleAssociation|\.associate\(/g, 500, 900, 4);
  ver(/playbackSoundBadge__like/g, 300, 700, 2);
  ver(/explicit:/g, 700, 900, 3);
  ver(/createExplicitQueueItem/g, 200, 1500, 2);
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
