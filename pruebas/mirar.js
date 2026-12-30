// Pasar de canción a lo loco en la web real: listas con Go+ de verdad, cambios de lista, sueltas, ráfagas, aleatorio…
// Aparte se lleva la cuenta de lo que debería sonar, y se compara.
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const SEMILLA = +fs.readFileSync("pruebas/semilla.txt", "utf8"), MODO = fs.readFileSync("pruebas/modo.txt", "utf8").trim();
let r = SEMILLA; const azar = (n) => { r = (r * 1103515245 + 12345) % 2147483648; return Math.floor(r / 2147483648 * n); };
const g = eval("(" + leer("fondo.js").match(/const arreglar = (.*);/)[1] + ")")(leer("guion.user.js")), fin = g.lastIndexOf("})();");
let motor = leer("baraja.js"); const marca = "  /* ---------- En marcha ---------- */\n"; if (motor.split(marca).length !== 2) throw new Error("marca");
motor = motor.replace(marca, marca + `  buscarVideos = async () => ["x"];
  window.motor = { ver: () => ({ toca: toca(), puesta: puesta(), yt: !!yt, va: orden?.va, n: orden?.urls.length, urls: orden?.urls, ruta: orden?.ruta, otras: orden?.otras, azar: orden?.azar, objetivo: objetivo?.url, pasos, eleccion: !!eleccion, barra: laQueSuena(), llegando: !!orden?.llegando, manda: RAIZ.dataset.slManda, lados: RAIZ.dataset.slLados, anuncio: RAIZ.dataset.slObjetivo, cola: pm?.getQueue().length, mias: pm?.getQueue().filter((x) => x.mio).length }), pm: () => pm, acabaYt: () => { yt.empezado = true; alTerminarYoutube(); }, Sonido: () => Sonido, olvidar: () => enteras.clear(), go: () => [...(orden?.pistas.values() || [])].filter((p) => p.go).map((p) => p.url) };\n`);
{ const pon = (a, b) => { if (motor.split(a).length !== 2) throw new Error("rastro " + a); motor = motor.replace(a, b); };
  const R = (que) => `(window.rastro ||= []).push([Math.round(performance.now()), ${que}, (new Error().stack || "").split("\\n").slice(1, 6).map((l) => l.split("@")[0].slice(0, 26)).join("<")].join(" "));`;
  pon("    pasos += cuantos;\n", "    " + R('"pasar " + cuantos + " desde " + toca()') + "\n    pasos += cuantos;\n");
  pon("    const url = toca(), pista = orden.pistas.get(url);\n", "    const url = toca(), pista = orden.pistas.get(url);\n    " + R('"noSePuede " + url') + "\n");
  pon("    ultimaVez = objetivo.cuando = Date.now();\n", "    ultimaVez = objetivo.cuando = Date.now();\n    " + R('"ponerYa " + objetivo.url + " puesta " + puesta()') + "\n");
  pon("    const azar = encendido(), cual = sinClave(ruta);\n", "    const azar = encendido(), cual = sinClave(ruta);\n    " + R('"empezar " + ruta + " " + actual.url') + "\n"); }
const codigo = `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js").replace("if (vigilada.tuya ||", "if (true ||")}\n${leer("toques.js").replace('datosDe(camino(buscar(".header__userNavUsernameButton")))', 'datosDe("/monstercat")')}\n${leer("traducir.js")}\n${leer("cancion.js")}\n${g.slice(0, fin)}${motor}${g.slice(fin)}\n})();`;
const di = (...x) => console.log("MIRA", ...x), corta = (u) => (u || "-").split("/").pop().slice(0, 24);
(async () => {
  const nav = await firefox.launch({ firefoxUserPrefs: { "media.autoplay.default": 0, "media.autoplay.blocking_policy": 0 } }), ctx = await nav.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", bypassCSP: true }), p = await ctx.newPage(), espera = (t) => p.waitForTimeout(t);
  let errores = 0; p.on("pageerror", (e) => { if (!/aditude|NetworkError|AbortError|prebid|ytembeds|amazon|criteo|adswizz/.test(String(e.stack))) { errores++; di("ERROR", String(e.stack || e).slice(0, 300).replace(/\n/g, " ")); } });
  await p.goto("https://soundcloud.com/monstercat", { waitUntil: "domcontentloaded" });
  // Listas públicas con canciones normales y Go+ mezcladas
  const listas = await p.evaluate(async () => {
    const html = await (await fetch("/monstercat")).text(), c = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((d) => d.hydratable === "apiClient").data.id;
    const api = async (x) => (await fetch("https://api-v2.soundcloud.com/" + x + "&client_id=" + c)).json(), salen = [];
    for (const q of ["estopa", "rock en español", "melendi", "fiesta verano", "rumba"]) for (const l of (await api("search/playlists?limit=20&q=" + encodeURIComponent(q))).collection) {
      if (salen.length >= 4 || l.track_count < 12 || l.track_count > 45 || /\/s-/.test(l.permalink_url)) continue;
      const ids = l.tracks.map((t) => t.id), todas = []; if (ids.length < l.track_count) continue;
      for (let i = 0; i < ids.length; i += 50) todas.push(...await api("tracks?ids=" + ids.slice(i, i + 50).join()));
      const de = new Map(todas.map((t) => [t.id, t])), v = [...new Set(ids.map((i) => de.get(i)).filter((t) => t && t.policy !== "BLOCK").map((t) => new URL(t.permalink_url).pathname + (t.policy === "SNIP" ? "*" : "")))];
      const gos = v.filter((x) => x.endsWith("*")).length; if (gos >= 3 && v.length - gos >= 4) salen.push({ ruta: new URL(l.permalink_url).pathname, v: v.map((x) => x.replace("*", "")), gos: v.filter((x) => x.endsWith("*")).map((x) => x.slice(0, -1)) });
    }
    return salen;
  });
  di("LISTAS", listas.map((l) => `${l.ruta} ${l.v.length} (${l.gos.length} Go+)`).join(" || ")); if (listas.length < 2) return nav.close();
  await ctx.route((u) => u.hostname === "soundcloud.com" && !u.pathname.startsWith("/n/"), async (x) => {
    if (x.request().resourceType() !== "document" || x.request().frame() !== p.mainFrame()) return x.continue();
    const res = await x.fetch(), h = { ...res.headers() }; for (const k of ["content-security-policy", "content-length", "content-encoding"]) delete h[k];
    await x.fulfill({ status: res.status(), headers: h, body: (await res.text()).replace(/<head[^>]*>/i, (m) => m + "<script>" + codigo.replace(/<\/script/gi, "<\\/script") + "</script>") });
  });
  await ctx.route(/audio-ads|adswizz|doubleclick|securepubads|aditude|criteo|amazon-adsystem|prebid/, (x) => x.abort());
  if (fs.existsSync("pruebas/lento.txt")) await ctx.route(/api-v2\.soundcloud\.com|playback\.media/, async (x) => { await new Promise((t) => setTimeout(t, 800 + Math.random() * 2500)); await x.continue().catch(() => {}); });
  const abre = async () => { await p.goto("https://soundcloud.com" + listas[0].ruta, { waitUntil: "domcontentloaded" }); await espera(8000); await p.evaluate(() => {  }); };
  const ver = () => p.evaluate(() => window.motor.ver());
  const ir = async (ruta) => { await p.evaluate((x) => { const a = document.createElement("a"); a.href = x; document.body.append(a); a.click(); a.remove(); scrollTo(0, 0); }, ruta); for (let i = 0; i < 40 && !(await p.evaluate((x) => location.pathname === x && !!document.querySelector("#content .trackItem, #content .soundTitle__playButton, #content .sc-button-play, #content iframe"), ruta)); i++) await espera(200); await espera(500 + azar(900)); };
  const manda = (detail) => p.evaluate((d) => document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: d })), detail);
  const tocaFila = (url) => p.evaluate((u) => { const f = [...document.querySelectorAll("#content .trackItem")].find((x) => x.querySelector(`a[href^="${CSS.escape(u).replace(/\\\//g, "/")}"]`)); const b = f?.querySelector(".sc-button-play"); if (!b) return false; b.click(); return true; }, url);
  const oye = () => p.evaluate(() => { window.nopuede ||= []; window.rastro ||= []; if (window.oyendo) return; window.oyendo = 1; document.addEventListener("sl-app-avisa", ({ detail }) => { const u = detail.match(/^orden:no se puede poner (.*)$/)?.[1]; if (u) { const s = window.motor.pm().getQueue().find((x) => (x.sound.get("permalink_url") || "").endsWith(u))?.sound; window.nopuede.push([u, s ? `sePuede=${s.isPlayable()} policy=${s.get("policy")} bloqueada=${s.isBlocked?.()}` : "no está en la cola"]); } }); });
  await abre(); await oye();
  await p.exposeFunction("apuntaFallida", () => {});
  /* Lo que debería sonar */
  let m = null; // { v: lista, i, suelta }
  const debe = () => m.v[m.i], mal = []; let pasos = 0, comprobadas = 0; const hechas = [];
  const asienta = async (que, max = fs.existsSync("pruebas/lento.txt") ? 22000 : 9000) => {
    const fin = Date.now() + max; let e, seguidas = 0, antes = "";
    while (Date.now() < fin) { e = await ver(); const quieto = !e.llegando && !e.objetivo && !e.pasos && !e.eleccion && e.toca === e.puesta && e.barra === e.puesta && !e.anuncio; seguidas = quieto && e.puesta === antes ? seguidas + 1 : 0; antes = e.puesta; if (seguidas >= 4 && (!m || m.suelta || e.puesta === debe())) break; await espera(150); }
    return e;
  };
  const comprueba = async (que) => {
    let e = await asienta(que); comprobadas++; hechas.push(que);
    // Las que SoundCloud no deja poner se saltan: se quitan de la cuenta, y lo que toca es la siguiente en el mismo sentido
    const nuevas = (await p.evaluate(() => window.nopuede.splice(0))).filter(([u]) => !fallida.has(u));
    for (const [u, por] of nuevas) { fallida.add(u); di("NO SE DEJA", corta(u), por); }
    if (nuevas.length) e = await asienta(que);
    const fallos = [];
    if (e.toca !== e.puesta || e.barra !== e.puesta) fallos.push(`no coinciden toca=${corta(e.toca)} puesta=${corta(e.puesta)} barra=${corta(e.barra)}`);
    if (!m.suelta) {
      if (e.puesta !== debe()) fallos.push(`suena ${corta(e.puesta)} y debía ${corta(debe())}`);
      else { if (!e.azar && JSON.stringify(e.urls.slice(e.va, e.va + 12)) !== JSON.stringify(m.v.slice(m.i, m.i + 12)) && !e.otras) fallos.push("el orden de detrás no es el de la lista: " + e.urls.slice(e.va, e.va + 5).map(corta) + " / " + m.v.slice(m.i, m.i + 5).map(corta)); if (m.gos.includes(debe()) !== e.yt && !(e.yt && fallida.has(debe()))) fallos.push(e.yt ? "suena por YouTube y no es Go+" : "es Go+ y no suena por YouTube"); }
    }
    if (e.anuncio || e.mias > 2) fallos.push("restos " + e.anuncio + " " + e.mias);
    if (fallos.length) { mal.push(que); di("MAL", `[${comprobadas}]`, que, "→", fallos.join("; "), "| antes:", hechas.slice(-5, -1).join(" ; ")); for (const l of (await p.evaluate(() => window.rastro.slice(-9)))) di("   ", l.slice(0, 330)); m = null; return false; }
    return true;
  };
  const fallida = new Set(); // las que SoundCloud no deja poner: se quitan de la cuenta
  const limpia = () => {};
  const pone = async (l, k) => { limpia(); if (!await tocaFila(l.v[k])) return false; m = { v: l.v, gos: l.gos, i: k }; return true; };
  let en = null; const listaEn = async (l) => { if (en !== l) { await ir(l.ruta); en = l; } };
  // Arrancar: sin cuenta, SoundCloud enseña primero la ventana de entrar
  for (let v = 0; v < 8 && !m; v++) {
    if (v) { await abre(); await oye(); }
    const l = listas[0], k = l.v.findIndex((u) => !l.gos.includes(u));
    for (let i = 0; i < 5 && !m; i++) { await tocaFila(l.v[k]); await espera(3500); for (const b of await p.$$(".auth-modal .modal__closeButton, .modal__closeButton")) await b.click({ force: true, timeout: 1500 }).catch(() => {}); await espera(1500); if (!(await ver()).puesta) { await p.keyboard.press("Escape"); await espera(700); } if (!(await ver()).puesta) { di("CIERRE", await p.evaluate(() => document.querySelectorAll(".modal__closeButton").length + " " + (document.querySelector(".auth-modal")?.innerHTML || "").replace(/\s+/g, " ").slice(0, 300))); await p.evaluate(async (u) => { const M = window.motor, html = await (await fetch(u)).text(), d = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((x) => x.hydratable === "sound").data, S = M.Sonido(), s = new S(d); M.pm().playSource(s, s, {}, { userInitiated: true }); }, "/marshmellomusic/alone"); await espera(3000); await tocaFila(l.v[k]); await espera(2500); } if ((await ver()).puesta) m = { v: l.v, gos: l.gos, i: k }; }
    if (!m) di("ARRANCANDO", v, await p.evaluate(() => JSON.stringify({ puesta: window.motor?.ver().puesta, pm: !!window.motor?.pm(), filas: document.querySelectorAll("#content .trackItem").length, modal: [...document.querySelectorAll(".modal, .webAuthContainerWrapper:not(.hidden)")].filter((x) => x.getClientRects().length).map((x) => x.className.slice(0, 60)), boton: document.querySelector("#content .trackItem .sc-button-play")?.className, ruta: location.pathname, texto: document.body.innerText.slice(0, 160) })));
  }
  en = listas[0]; if (!m) { di("NO ARRANCA"); return nav.close(); }
  await p.evaluate(() => setInterval(() => document.querySelector(".modal__closeButton")?.click(), 2500));
  await comprueba("arranque");
  const limite = Date.now() + (MODO === "corto" ? 150000 : 400000), tipos = {};
  while (Date.now() < limite && mal.length < 12) {
    pasos++;
    if (!m) { const l = listas[azar(listas.length)]; await listaEn(l); if (!await pone(l, azar(Math.min(l.v.length, 12)))) { en = null; continue; } if (!await comprueba("recolocar")) continue; }
    const que = ["rafaga", "rafaga", "vaiven", "uno", "otra-lista", "otra-lista", "suelta", "elige-y-pasa", "elige-y-pasa", "acaba", "atras", "navega-y-pasa", "misma-otra-lista", ...(MODO === "extras" ? ["cola-pone", "cola-mueve", "cola-quita", "anade", "aleatorio", "aleatorio", "repite", "reabre", "grande", "grande"] : [])][azar(MODO === "extras" ? 23 : 13)]; tipos[que] = (tipos[que] || 0) + 1;
    await p.evaluate(() => { window.rastro = []; }); const mueve = async (n, ms) => { for (let i = 0; i < Math.abs(n); i++) { await manda("pasar:" + Math.sign(n)); if (ms) await espera(ms); } if (!m.suelta) m.i = Math.max(0, m.i + n); };
    const cabe = (n) => m.suelta || (m.i + n < m.v.length - 1);
    if (que === "uno") { const n = azar(4) ? 1 : -1; if (!cabe(n)) { m = null; continue; } await mueve(n, 0); await comprueba("uno " + n); }
    else if (que === "rafaga") { const n = 2 + azar(9), ms = [0, 20, 60, 120, 220, 400][azar(6)]; if (!cabe(n)) { await mueve(-Math.min(n, m.i), ms); await comprueba(`rafaga atras cada ${ms}`); continue; } await mueve(n, ms); await comprueba(`rafaga +${n} cada ${ms}`); }
    else if (que === "vaiven") { let t = ""; for (let i = 0; i < 5; i++) { let n = (1 + azar(4)) * (azar(2) ? 1 : -1); if (!cabe(n)) n = -1; const ms = [0, 40, 100, 250][azar(4)]; for (let j = 0; j < Math.abs(n); j++) await mueve(Math.sign(n), ms); t += ` ${n}/${ms}`; } await comprueba("vaiven" + t); }
    else if (que === "otra-lista") { const l = listas[azar(listas.length)]; await listaEn(l); if (await pone(l, azar(Math.min(l.v.length, 14)))) await comprueba("poner " + m.i + (await p.evaluate((u) => [...document.querySelectorAll("#content .trackItem")].find((x) => x.innerHTML.includes(u))?.querySelector(".sc-button-disabled") ? " gris" : "", debe())) + (l.gos.includes(debe()) ? " Go+" : "") + " de " + corta(l.ruta)); else en = null; }
    else if (que === "elige-y-pasa") { const l = listas[azar(listas.length)]; await listaEn(l); if (!azar(3)) await p.evaluate(() => window.motor.olvidar()); if (!await pone(l, azar(Math.min(l.v.length - 6, 9)))) { en = null; continue; } const n = 1 + azar(4), ms = [0, 50, 150, 500, 1200][azar(5)]; await espera(ms); await mueve(n, [0, 80, 200][azar(3)]); await comprueba(`poner ${m.i - n} y pasar ${n} a los ${ms}`); }
    else if (que === "suelta") { await p.evaluate((u) => 0, 0); const u = ["/marshmellomusic/alone", "/monstercat/sullivan-king-thrones-of-blood"][azar(2)]; await ir(u); en = null; await p.evaluate(async (u) => { const M = window.motor, html = await (await fetch(u)).text(), d = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((x) => x.hydratable === "sound").data, S = M.Sonido(), s = new S(d); M.pm().playSource(s, s, {}, { userInitiated: true }); }, u); m = { suelta: true, v: [u], i: 0, gos: [] }; const e = await asienta("suelta"); if (e.puesta !== u) { di("MAL", "suelta", corta(e.puesta), corta(u), hechas.slice(-4).join(" ; ")); mal.push("suelta"); m = null; continue; } hechas.push("suelta " + corta(u)); const n = 1 + azar(5); await espera(azar(2) ? 0 : 1500); await mueve(n, [0, 100, 300][azar(3)]); if (await comprueba("suelta y pasar " + n)) { const f = await ver(); if (f.va !== n || f.urls[0] !== u || f.ruta.includes("/sets/")) { di("MAL", "suelta: sitio", f.va, "esperado", n, corta(f.urls[0]), f.ruta); mal.push("suelta2"); } } m = null; }
    else if (que === "acaba") { if (!cabe(1)) { m = null; continue; } let e = await ver(); if (!e.yt) { let bien = false; for (let k = 0; k < 30 && !bien && !e.yt; k++) { bien = await p.evaluate(() => { const s = window.motor.pm().getCurrentSound(); return s.isPlaying() && s.currentTime() > 1200; }); await espera(250); e = await ver(); } if (!bien && !e.yt) continue; if (e.yt) await espera(500); } await p.evaluate((yt) => { const s = window.motor.pm().getCurrentSound(); if (yt) window.motor.acabaYt(); else s.seek(s.duration() - 1800); }, e.yt); m.i++; if (!e.yt) await espera(3500); await comprueba(e.yt ? "acaba la de YouTube" : "acaba la normal"); }
    else if (que.startsWith("cola-") || que === "anade") {
      const e = await ver(); if (m.i + 5 >= m.v.length || e.otras) { m = null; continue; } const v = [...m.v], j = m.i + 2 + azar(3);
      if (que === "cola-pone") { await manda("cola-poner:" + v[j]); m.i = j; }
      else if (que === "cola-mueve") { const tras = azar(2) ? v[m.i + 1] : ""; await manda(`cola-mover:${v[j]}${tras ? " " + tras : ""}`); const [x] = v.splice(j, 1); v.splice(tras ? v.indexOf(tras) + 1 : m.i + 1, 0, x); m.v = v; }
      else if (que === "cola-quita") { await manda("cola-quitar:" + v[j]); v.splice(j, 1); m.v = v; }
      else { const u = "/marshmellomusic/alone"; await p.evaluate(async (u) => { const M = window.motor, html = await (await fetch(u)).text(), d = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((x) => x.hydratable === "sound").data, S = M.Sonido(), s = new S(d); M.pm().addExplicitQueueItem(s, s); }, u); const ya = v.indexOf(u); if (ya >= 0) { v.splice(ya, 1); if (ya < m.i) m.i--; } v.splice(m.i + 1, 0, u); m.v = v; }
      if (!await comprueba(que)) continue; if (m.i + 3 < m.v.length) { await mueve(2, 100); await comprueba(que + " y pasar 2"); } m = null; en = null; }
    else if (que === "aleatorio") { const antes = await ver(); if (antes.otras) { m = null; continue; } const n0 = new Set(antes.urls).size; await p.evaluate(() => document.querySelector(".shuffleControl").click()); await espera(900); let e = await ver(); const van = [e.puesta], todas = [...e.urls]; let bien = e.azar && new Set(todas).size === todas.length && todas.length === n0; if (!bien) di("MAL", "aleatorio al empezar", e.azar, todas.length, n0);
      const n = Math.min(3 + azar(6), todas.length - 1); for (let i = 0; i < n; i++) { await manda("pasar:1"); await espera([0, 100, 600][azar(3)]); } m = { v: todas, i: n, gos: m.gos, suelta: false }; const okA = await comprueba("aleatorio, pasar " + n); if (!bien) mal.push("aleatorio");
      if (okA) { const u = debe(); await p.evaluate(() => document.querySelector(".shuffleControl").click()); await espera(900); e = await ver(); const l = listas.find((x) => x.ruta === e.ruta); if (l) { m = { v: l.v, gos: l.gos, i: l.v.indexOf(u) }; if (await comprueba("quitar aleatorio") && cabe(2)) { await mueve(2, 80); await comprueba("quitar aleatorio y pasar 2"); } } else m = null; } else { if (await p.evaluate(() => !!document.querySelector(".shuffleControl.m-shuffling"))) await p.evaluate(() => document.querySelector(".shuffleControl").click()); await espera(900); } }
    else if (que === "repite") { const l = listas[azar(listas.length)]; await listaEn(l); let k = l.v.length - 2; if (!await pone(l, k)) { en = null; m = null; continue; } if (!await comprueba("casi la última")) continue; await p.evaluate(() => window.motor.pm().setRepeatMode("all")); await mueve(1, 200); for (let i = 0; i < 3; i++) { await manda("pasar:1"); await espera(150); } m.i = 2; await comprueba("repetir: de la última a la tercera"); await p.evaluate(() => window.motor.pm().setRepeatMode("none")); }
    else if (que === "reabre") { if ((await ver()).otras) { m = null; continue; } await espera(1500); const u = debe(), eraYt = (await ver()).yt; if (eraYt) { m = null; continue; } const guardado = await p.evaluate(() => { const g = JSON.parse(localStorage.getItem("sl-app-orden") || "{}"); return [g.url, g.va, g.pistas?.[g.va]?.url, g.pistas?.[g.va]?.titulo, localStorage.getItem("sl-app-ultima")]; }); await p.reload({ waitUntil: "domcontentloaded" }); await oye(); await espera(9000); await p.evaluate(() => setInterval(() => document.querySelector(".modal__closeButton")?.click(), 2500)); en = null; let e = await ver(); if (e.toca !== u) { di("GUARDADO", JSON.stringify(guardado)); for (const l of (await p.evaluate(() => window.rastro.slice(0, 9)))) di("   ", l.slice(0, 330)); di("MAL", "reabre con", corta(e.toca), corta(e.puesta), "y era", corta(u)); mal.push("reabre"); m = null; continue; } if (e.puesta !== u) { await manda("despertar"); if (!await comprueba("volver a abrir, estaba otra")) continue; } if (!cabe(2)) { m = null; continue; } await mueve(2, 150); await comprueba("volver a abrir y pasar 2"); }
    else if (que === "grande") { const l = listas[azar(listas.length)]; await listaEn(l); if ((await ver()).ruta === l.ruta) { m = null; continue; } if (!azar(2)) await p.evaluate(() => window.motor.olvidar()); await p.evaluate(() => document.querySelector(".fullHero .sc-button-play, .fullHero [data-sl-go-lista], .fullHero .playButton")?.click()); await espera(200); const e = await ver(); m = { v: l.v, gos: l.gos, i: 0 }; await espera(1500); if (!await comprueba("play grande de " + corta(l.ruta))) continue; const n = 1 + azar(3); await mueve(n, 100); await comprueba("play grande y pasar " + n); }
    else if (que === "atras") { if (!m.i) continue; await mueve(-1, 0); await comprueba("atras 1"); }
    else if (que === "navega-y-pasa") { const l = listas[azar(listas.length)]; await listaEn(l); const n = 1 + azar(3); if (!cabe(n)) { m = null; continue; } await mueve(n, 100); await comprueba(`mirando ${corta(l.ruta)}, pasar ${n}`); }
    else if (que === "misma-otra-lista") { const l = listas[azar(listas.length)]; await listaEn(l); const k = azar(Math.min(l.v.length - 3, 8)); await ir(l.v[k]); en = null; await p.evaluate(async (u) => { const M = window.motor, html = await (await fetch(u)).text(), d = JSON.parse(html.match(/__sc_hydration = (\[.*?\]);<\/script>/s)[1]).find((x) => x.hydratable === "sound")?.data; if (!d || d.policy === "SNIP") return; const S = M.Sonido(), s = new S(d); M.pm().playSource(s, s, {}, { userInitiated: true }); }, l.v[k]); await espera(1500 + azar(1500)); await listaEn(l); if (!await pone(l, k)) { en = null; m = null; continue; } await espera(300); const n = 1 + azar(2); await mueve(n, 100); await comprueba(`sonaba suelta, se pone en ${corta(l.ruta)} y pasar ${n}`); }
  }
  di("RESUMEN", MODO, "semilla", SEMILLA, "| comprobadas", comprobadas, "| mal", mal.length, "| errores", errores, "|", JSON.stringify(tipos));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 900)); process.exit(0); });
