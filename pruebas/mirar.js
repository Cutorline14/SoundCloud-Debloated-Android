const { firefox } = require("playwright");
const di = (...x) => console.log("MIRA", ...x);
(async () => {
  const nav = await firefox.launch(), ctx = await nav.newContext({ viewport: { width: 412, height: 800 }, locale: "es-ES" }), p = await ctx.newPage();
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" });
  const r = await p.evaluate(async () => {
    const html = await (await fetch("/monstercat")).text(), c = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((d) => d.hydratable === "apiClient").data.id, sale = [];
    const api = async (x) => { const q = await fetch("https://api-v2.soundcloud.com/" + x + (x.includes("?") ? "&" : "?") + "client_id=" + c); return q.ok ? q.json() : { error: q.status }; };
    const j = (x, n = 700) => JSON.stringify(x).slice(0, n);
    sale.push("SUGERENCIAS " + j(await api("search/queries?q=nino%20b&limit=8")));
    for (const u of ["music-charts-es", "music-charts-us", "trending-music-es", "trending-music-us", "trending-music", "discover"]) { const x = await api("resolve?url=" + encodeURIComponent("https://soundcloud.com/" + u)); if (x.error) { sale.push("NO " + u + x.error); continue; } const l = await api(`users/${x.id}/playlists?limit=60`); sale.push("USUARIO " + u + " " + (l.collection || []).map((s) => new URL(s.permalink_url).pathname + "=" + s.title + "(" + s.track_count + ")").join(" | ").slice(0, 2600)); }
    sale.push("GO " + j((await api("search/tracks?q=nino%20bravo&filter.content_tier=SUB_HIGH_TIER&limit=4")).collection?.map((t) => t.title + "/" + t.policy)));
    sale.push("PORTADAS " + j(await api("mixed-selections?limit=10"), 1500));
    return sale;
  });
  for (const x of r) di(x);
  for (const u of ["/search", "/search?q=nino%20bravo", "/search/sounds?q=nino%20bravo"]) {
    await p.goto("https://soundcloud.com" + u, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
    di("PAGINA", u, await p.evaluate(() => { const l = (s, n) => (document.querySelector(s)?.outerHTML || "-").replace(/<svg.*?<\/svg>/gs, "<svg/>").replace(/\s+/g, " ").slice(0, n); return location.pathname + "\nMIRA NAV " + l(".searchOptions", 2600) + "\nMIRA FILA " + l(".searchList__item", 6000) + "\nMIRA CONT " + (document.querySelector("#content")?.innerText || "").replace(/\s+/g, " ").slice(0, 500); }));
  }
  await nav.close();
})().catch((e) => { di("ERROR", e.stack); process.exit(0); });
