// Prueba el marco de Inicio: mete la extensión y un marco como el de SoundCloud, y mide márgenes y colores
const { firefox } = require("playwright"), fs = require("fs"), leer = (f) => fs.readFileSync("ext/" + f, "utf8");
(async () => {
  const nav = await firefox.launch();
  for (const conArreglo of [false, true]) {
    const ctx = await nav.newContext({ viewport: { width: 412, height: 800 }, colorScheme: "dark", bypassCSP: true, userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:146.0) Gecko/20100101 Firefox/146.0" });
    let [entorno, movil, cancion] = ["entorno.js", "movil.css", "cancion.js"].map(leer);
    if (!conArreglo) { movil = movil.replace(/.*homeSduiEmbed.*\n/, ""); entorno = entorno.replace(/.*mui-theme-dark.*\n/, ""); cancion = cancion.slice(0, cancion.indexOf("/* ---------- El marco de Inicio")); }
    const codigo = `localStorage.setItem("sl-app-pintura", JSON.stringify({ acento: "242,242,242", fondo: "20,20,20", tarjeta: "48,48,48", sobre: "18,18,18" })); globalThis.corrio = location.pathname;
(() => { const ASPECTO = ${JSON.stringify(movil)}, ASPECTO_CANCION = ${JSON.stringify(leer("cancion.css"))}, VERSION = "1.1.5";\n${entorno}\n${leer("toques.js")}\n${cancion}\n${leer("guion.user.js")}\n})();`;
    // Entra al principio de cada página, como hace la app
    ctx.on("response", (r) => { if (r.url().includes("/n/embeds")) console.log("MEDIDA pide", r.status(), r.url(), r.fromServiceWorker(), r.request().resourceType()); });
    for (const cual of ["https://soundcloud.com/discover", "**/n/embeds/home-sdui*"]) await ctx.route(cual, async (r) => {
      console.log("MEDIDA ruta", r.request().url());
      const res = await r.fetch(), h = { ...res.headers() }; delete h["content-security-policy"]; delete h["content-length"]; delete h["content-encoding"];
      await r.fulfill({ status: res.status(), headers: h, body: (await res.text()).replace(/<head[^>]*>/i, (m) => m + "<script>" + codigo.replace(/<\/script/gi, "<\\/script") + "</script>") });
    });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => console.log("ERROR", String(e).slice(0, 200)));
    await p.goto("https://soundcloud.com/discover", { waitUntil: "domcontentloaded" });
    await p.waitForTimeout(7000);
    const m = await p.evaluate(async () => {
      const donde = document.querySelector(".l-main") || document.querySelector("#content");
      const caja = document.createElement("div"); caja.className = "homeSduiEmbed";
      const suyo = document.createElement("style"); suyo.textContent = ".homeSduiEmbed{margin:-16px -16px -16px 0}"; document.head.prepend(suyo);
      const marco = document.createElement("iframe"); marco.src = "/n/embeds/home-sdui"; marco.style.cssText = "border:0;width:100%;height:700px;display:block";
      caja.append(marco); donde.replaceChildren(caja);
      await new Promise((f) => marco.onload = f); await new Promise((f) => setTimeout(f, 3000));
      const d = marco.contentDocument;
      d.body.insertAdjacentHTML("afterbegin", '<div id="a" style="background:var(--mui-palette-background-default);height:100px"></div><div id="b" style="background:#121212;height:100px"></div><div id="ficha" style="background:#121212;width:150px;height:60px"></div>');
      await new Promise((f) => setTimeout(f, 1200));
      const color = (id) => marco.contentWindow.getComputedStyle(d.getElementById(id)).backgroundColor, r = marco.getBoundingClientRect();
      return { corrio: marco.contentWindow.corrio, fallos: marco.contentWindow.fallos, variable: marco.contentWindow.getComputedStyle(d.documentElement).getPropertyValue("--sl-fondo"), estilos: [...d.querySelectorAll("style")].filter((e) => e.textContent.includes("--sl-fondo")).length, html: d.documentElement.className, guardado: marco.contentWindow.localStorage.getItem("sl-app-pintura"), version: d.documentElement.dataset.slVersion, cuerpo: marco.contentWindow.getComputedStyle(d.body).backgroundColor, donde: donde.className, izquierda: r.left, derecha: r.right, ancho: innerWidth, fondoApp: getComputedStyle(document.body).backgroundColor, porVariable: color("a"), fijo: color("b"), ficha: color("ficha"), seSale: document.documentElement.scrollWidth };
    });
    // Otra vuelta: el código entra a mano con la página ya hecha
    const f = p.frames().find((f) => f.url().includes("home-sdui"));
    await f.addScriptTag({ content: codigo }).catch((e) => console.log("ERROR", String(e).slice(0, 300)));
    await f.evaluate(() => document.dispatchEvent(new Event("DOMContentLoaded")));
    await f.evaluate(() => document.body.append(document.createElement("i"))); await p.waitForTimeout(1500);
    console.log("MEDIDA a mano", conArreglo ? "CON" : "SIN", JSON.stringify(await f.evaluate(() => { const c = (id) => getComputedStyle(document.getElementById(id)).backgroundColor; return { corrio: globalThis.corrio, variable: getComputedStyle(document.documentElement).getPropertyValue("--sl-fondo"), html: getComputedStyle(document.documentElement).backgroundColor, cuerpo: getComputedStyle(document.body).backgroundColor, porVariable: c("a"), fijo: c("b"), ficha: c("ficha") }; })));
    console.log("MEDIDA", conArreglo ? "CON" : "SIN", JSON.stringify(m));
    await ctx.close();
  }
  await nav.close();
})();
