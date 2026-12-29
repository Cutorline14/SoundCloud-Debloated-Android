// Qué contesta SoundCloud a lo que necesita la pantalla del coche: me gusta, playlists y canciones de una
const { firefox } = require("playwright");
(async () => {
  const nav = await firefox.launch(), p = await (await nav.newContext({ viewport: { width: 412, height: 800 } })).newPage();
  await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(3000);
  for (const perfil of ["/djcapde", "/soundcloud", "/nino-bravo-official", "/monstercat"]) console.log("COCHE", perfil, JSON.stringify(await p.evaluate(async (perfil) => {
    const html = await (await fetch(perfil)).text(), partes = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]);
    const parte = (c) => partes.find((d) => d.hydratable === c)?.data, id = parte("user")?.id, c = parte("apiClient")?.id, API = "https://api-v2.soundcloud.com/";
    const ver = async (ruta) => { const r = await fetch(API + ruta + (ruta.includes("?") ? "&" : "?") + "client_id=" + c); return { estado: r.status, d: await r.json().catch(() => null) }; };
    const sal = { id, hidratado: partes.map((x) => x.hydratable) };
    for (const [n, r] of Object.entries({ likes: `users/${id}/track_likes?limit=100&linked_partitioning=1`, ambas: `users/${id}/playlists/liked_and_owned?limit=50&linked_partitioning=1`, suyas: `users/${id}/playlists_without_albums?limit=50`, me: "me/library/all?limit=10" })) {
      const { estado, d } = await ver(r), l = d?.collection || []; sal[n] = { estado, cuantos: l.length, claves: Object.keys(l[0] || {}).slice(0, 12), sigue: !!d?.next_href, fechas: l.slice(0, 3).map((x) => x.created_at) };
      if (n === "likes" && l[0]) sal.cancion = (({ permalink_url, title, artwork_url, user, policy }) => ({ permalink_url, title, artwork_url, autor: user.username, foto: user.avatar_url, policy }))(l[0].track);
      const lista = l.map((x) => x.playlist || (x.kind === "playlist" && x)).filter(Boolean).sort((a, b) => b.track_count - a.track_count)[0];
      if (lista && !sal.lista) { const { estado, d } = await ver("resolve?url=" + encodeURIComponent(lista.permalink_url)); const ids = (d?.tracks || []).filter((t) => !t.title).map((t) => t.id).slice(0, 50); const m = await ver("tracks?ids=" + ids.join()); sal.lista = { url: lista.permalink_url, estado, dice: lista.track_count, trae: d?.tracks?.length, conTitulo: d?.tracks?.filter((t) => t.title).length, resto: [m.estado, ids.length, m.d?.length], foto: lista.artwork_url, foto2: d?.tracks?.[0]?.artwork_url }; }
    }
    return sal;
  }, perfil).catch(String)));
  await nav.close();
})();
