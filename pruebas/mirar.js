// Los comentarios en la página de móvil de una canción, y las respuestas tal como las manda SoundCloud
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), p = await (await nav.newContext({ viewport: { width: 412, height: 900 } })).newPage(), di = (...x) => console.log("MIRA", ...x);
  p.on("request", (r) => /comment|graphql/i.test(r.url() + (r.postData() || "")) && di("PIDE", r.method(), r.url().slice(0, 260), (r.postData() || "").replace(/\s+/g, " ").slice(0, 1500)));
  await p.goto("https://soundcloud.com/monstercat/sullivan-king-thrones-of-blood", { waitUntil: "domcontentloaded" });
  const datos = await p.evaluate(async () => {
    const partes = async (r) => { const d = JSON.parse((await (await fetch(r)).text()).match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]); return (c) => d.find((x) => x.hydratable === c)?.data; };
    const salida = [];
    for (const ruta of ["/octobersveryown/drake-hotline-bling", "/marshmellomusic/alone", "/monstercat/sullivan-king-thrones-of-blood"]) try {
      const q = await partes(ruta), id = q("sound").id, c = q("apiClient").id;
      for (const mas of ["&threaded=1&filter_replies=0", "&threaded=0&filter_replies=0", "&threaded=1&filter_replies=1"]) {
        const l = (await (await fetch(`https://api-v2.soundcloud.com/tracks/${id}/comments?client_id=${c}${mas}&limit=60&offset=0`)).json()).collection;
        salida.push([ruta, mas, l.length, l.slice(0, 26).map((x) => `${x.id}/${x.timestamp}/${x.created_at.slice(2, 16)}/${x.user?.permalink}: ${x.body.slice(0, 40)}`), Object.keys(l[0] || {}), JSON.stringify(l.find((x) => x.body.startsWith("@")) || {}).slice(0, 900)]);
      }
    } catch (e) { salida.push([ruta, String(e)]); }
    return salida;
  });
  for (const d of datos) { di("API", d[0], d[1], d[2], (d[4] || []).join()); for (const l of d[3] || []) di("   ", l); di("  RESP", d[5]); }
  await p.goto("https://soundcloud.com/n/monstercat/sullivan-king-thrones-of-blood", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(8000);
  di("PAGINA", p.url(), await p.evaluate(() => document.body.innerText.replace(/\s+/g, " ").slice(0, 1500)));
  const botones = () => p.evaluate(() => JSON.stringify([...document.querySelectorAll("button, a")].filter((b) => b.getClientRects().length && /omment|view all|see all/i.test(b.textContent + b.getAttribute("aria-label") + b.getAttribute("href"))).map((b) => b.outerHTML.replace(/<svg.*?<\/svg>/gs, "SVG").slice(0, 260))));
  di("BOTONES", await botones());
  for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 700); await p.waitForTimeout(1200); }
  const b = await p.evaluateHandle(() => [...document.querySelectorAll("button, a")].find((b) => b.getClientRects().length && /omment/i.test(b.textContent + b.getAttribute("aria-label"))));
  await b.asElement()?.click().catch((e) => di("NO SE PULSA", String(e).slice(0, 200))); await p.waitForTimeout(6000);
  di("TRAS PULSAR", p.url(), await p.evaluate(() => { const m = document.querySelector(".MuiModal-root, [role=dialog]"); return m ? "VENTANA " + m.outerHTML.replace(/<svg.*?<\/svg>/gs, "SVG").replace(/\s+/g, " ").slice(0, 9000) : "SIN VENTANA " + document.querySelector("main")?.outerHTML.replace(/<svg.*?<\/svg>/gs, "SVG").replace(/\s+/g, " ").slice(-6000); }));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
