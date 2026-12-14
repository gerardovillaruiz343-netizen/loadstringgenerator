(function () {
  "use strict";
  let mundo = null;
  const lienzo = document.createElement("canvas");
  const ctx = lienzo.getContext("2d");
  const cache = new Map();

  function medir(txt, f, tam) {
    let clave = f.fam + "|" + f.peso + "|" + (f.cursiva ? 1 : 0) + "|" + tam + "|" + txt;
    let v = cache.get(clave);
    if (v !== undefined) return { w: v, h: tam };
    ctx.font = (f.cursiva ? "italic " : "") + f.peso + " " + tam + "px " + f.fam;
    v = ctx.measureText(txt).width;
    if (cache.size > 20000) cache.clear();
    cache.set(clave, v);
    return { w: v, h: tam };
  }

  const fuentes = ["400 14px Montserrat", "500 14px Montserrat", "600 14px Montserrat", "700 14px Montserrat", "900 14px Montserrat", "400 14px 'Source Sans 3'", "600 14px 'Source Sans 3'", "700 14px 'Source Sans 3'", "400 14px 'Roboto Mono'", "400 14px Roboto", "600 14px Fredoka", "400 14px Arimo"];
  const listas = document.fonts
    ? Promise.race([Promise.all(fuentes.map((f) => document.fonts.load(f).catch(() => null))), new Promise((r) => setTimeout(r, 2500))])
    : Promise.resolve();

  function interceptor(cfg) {
    if (!cfg || !cfg.prefijo) return null;
    return function (url) {
      if (url.indexOf(cfg.prefijo) !== 0) return undefined;
      let m = /[?&]k=([^&]*)/.exec(url);
      let k = m ? decodeURIComponent(m[1]).toUpperCase() : "";
      if (k === String(cfg.llave || "DEMO").toUpperCase()) return JSON.stringify({ ok: true, exp: 0, s: cfg.script || "" });
      return JSON.stringify({ ok: false, m: "invalida" });
    };
  }

  const enviar = (x) => parent.postMessage(x, "*");

  window.addEventListener("message", async (e) => {
    if (e.source !== parent) return;
    let m = e.data;
    if (!m || typeof m !== "object") return;
    if (m.tipo === "ejecutar") {
      await listas;
      if (mundo) mundo.detener();
      cache.clear();
      let idCorrida = m.id;
      mundo = RobloxSim.crearMundo(LuauVM, {
        enviar: (x) => {
          x.corrida = idCorrida;
          parent.postMessage(x, "*");
        },
        medirTexto: medir,
        ancho: m.ancho,
        alto: m.alto,
        tactil: m.tactil,
        nombreJugador: m.jugador || "Jugador",
        idioma: m.idioma === "en" ? "en" : "es",
        interceptar: interceptor(m.interceptar)
      });
      enviar({ tipo: "iniciado", id: m.id });
      mundo.ejecutar(String(m.codigo || ""));
    } else if (m.tipo === "detener") {
      if (mundo) mundo.detener();
      mundo = null;
    } else if (mundo) mundo.evento(m);
  });

  enviar({ tipo: "listo" });
})();
