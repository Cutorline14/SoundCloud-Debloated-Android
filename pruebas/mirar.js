// Traducir los comentarios en la página de una canción: la app de mentira contesta con el texto entre « »
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
const g = leer("guion.user.js"), fin = g.lastIndexOf("})();");
const codigo = `(() => { const ASPECTO = "", ASPECTO_CANCION = "", VERSION = "1.1.5";\n${leer("entorno.js")}\n${leer("toques.js")}\n${leer("traducir.js")}\n${leer("cancion.js")}\n${g.slice(0, fin)}${leer("baraja.js")}${g.slice(fin)}\n})();`;
(async () => {
  const nav = await firefox.launch(), ctx = await nav.newContext({ viewport: { width: 1200, height: 900 }, serviceWorkers: "block", bypassCSP: true }), p = await ctx.newPage(), di = (...x) => console.log("MIRA", ...x);
  p.on("pageerror", (e) => !/aditude|NetworkError/.test(String(e.stack)) && di("ERROR", String(e.stack || e).slice(0, 300).replace(/\n/g, " ")));
  await ctx.route((u) => u.hostname === "soundcloud.com" && /^\/(marshmellomusic\/alone|monstercat)$/.test(u.pathname), async (r) => { if (r.request().resourceType() !== "document") return r.continue(); const res = await r.fetch(), h = { ...res.headers() }; for (const k of ["content-security-policy", "content-length", "content-encoding"]) delete h[k]; await r.fulfill({ status: res.status(), headers: h, body: (await res.text()).replace(/<head[^>]*>/i, (m) => m + "<script>window.pedidos = []; document.addEventListener('sl-app-avisa', ({ detail }) => { if (detail.startsWith('pagina:')) window.pedidos.push(JSON.parse(detail.slice(7))); });</" + "script><script>" + codigo.replace(/<\/script/gi, "<\\/script") + "</" + "script>") }); });
  await ctx.route("https://soundcloud.com/n/marshmellomusic/alone", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "<head><script>" + codigo.replace(/<\/script/gi, "<\\/script") + "</" + "script></head><body><div role=dialog><a>OMG</a><p id=u>OMG</p><span>@nam-551430084 jailbreak?</span></div></body>" }));
  await p.goto("https://soundcloud.com/marshmellomusic/alone", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(9000);
  di("PEDIDO", await p.evaluate(() => JSON.stringify(window.pedidos.map((x) => [x.ruta, x.textos?.length, x.textos?.slice(0, 12)]))));
  for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 700); await p.waitForTimeout(1200); }
  const ver = () => p.evaluate(() => [...document.querySelectorAll(".commentItem__body")].slice(0, 12).map((x) => x.innerText.trim()).join(" | "));
  const manda = (f) => p.evaluate((f) => { const { ruta, textos } = window.pedidos.at(-1); document.dispatchEvent(new CustomEvent("sl-app-orden", { detail: "traducidos:" + JSON.stringify({ ruta, textos: f ? Object.fromEntries(textos.map((t) => [t, f + t + "»"])) : {} }) })); }, f);
  await p.evaluate(() => { const m = document.createElement("iframe"); m.src = "/n/marshmellomusic/alone"; m.id = "elmarco"; document.body.append(m); }); await p.waitForTimeout(2500);
  const marco = () => p.evaluate(() => { const d = document.querySelector("#elmarco").contentDocument; if (!d.querySelector("#nuevo")) d.querySelector("#u").after(Object.assign(d.createElement("p"), { id: "nuevo", textContent: "so good" })); return new Promise((s) => setTimeout(() => s(d.body.innerText.replace(/\n+/g, " / ")), 500)); });
  di("ANTES", await ver()); await manda("es«"); await p.waitForTimeout(800); di("TRADUCIDOS", await ver());
  di("MARCO", await marco());
  for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 1500); await p.waitForTimeout(1500); }
  di("AL BAJAR", await p.evaluate(() => { const t = [...document.querySelectorAll(".commentItem__body")].map((x) => x.innerText.trim()); return t.length + " puestos, traducidos " + t.filter((x) => x.includes("es«")).length + "; sin traducir: " + t.filter((x) => !x.includes("es«")).slice(0, 6).join(" | "); }));
  await manda("fr«"); await p.waitForTimeout(800); di("OTRO IDIOMA", await ver()); await manda(""); await p.waitForTimeout(800); di("APAGADO", await ver()); di("MARCO APAGADO", await marco());
  await p.evaluate(() => { const a = document.createElement("a"); a.href = "/monstercat"; document.body.append(a); a.click(); }); await p.waitForTimeout(3000); di("AL SALIR", await p.evaluate(() => location.pathname + " " + JSON.stringify(window.pedidos.at(-1)).slice(0, 80)));
  await nav.close();
})().catch((e) => { console.log("MIRA ROTO", String(e.stack).slice(0, 600)); process.exit(0); });
