import { dsBase, dsFuentes, dsEfectos, dsFormas, dsEstilos, dsIconos, dsLimpiar, dsCss, dsLogo, dsUrlFuente, dsContraste } from "./diseno.js?v=1";

export const textosDiseno = {
  es: {
    dsTit: "Personalizar página", dsSub: "Fuente del título, logo y colores de la página pública de tu script",
    dsTemas: "Temas rápidos", dsFuente: "Fuente del título", dsEfecto: "Efecto del título", dsCentrar: "Centrar título y logo",
    dsLogo: "Logo", dsSinLogo: "Sin logo", dsLetra: "Inicial del título", dsImagen: "O usa tu propio logo (link de Imgur)", dsImagenMal: "Usa un link directo de Imgur, como https://i.imgur.com/abc123.png",
    dsForma: "Forma", dsEstilo: "Estilo", dsColores: "Colores", dsVista: "Así se verá tu página", dsReset: "Quitar diseño",
    dsC_acento: "Principal", dsC_acento2: "Segundo", dsC_titulo: "Título", dsC_tarjeta: "Tarjeta", dsC_fondo: "Fondo",
    dsE_ninguno: "Ninguno", dsE_degradado: "Degradado", dsE_neon: "Neón", dsE_sombra: "Sombra",
    dsF_circulo: "Círculo", dsF_cuadro: "Cuadro", dsF_hexagono: "Hexágono", dsF_escudo: "Escudo", dsF_libre: "Sin fondo",
    dsS_relleno: "Relleno", dsS_degradado: "Degradado", dsS_borde: "Borde",
    dsContraste: "El título casi no se lee con ese color de tarjeta. Cambia uno de los dos.",
    dsActivo: "Activo / Active", dsRuns: "128 ejecuciones / runs", dsCopiar: "Copiar Loadstring", dsAlojar: "Alojar mi script gratis", dsEjemplo: "Mi Script",
    ofUsarFecha: "Ponerle fecha de expiración (opcional)"
  },
  en: {
    dsTit: "Customize page", dsSub: "Title font, logo and colors of your script's public page",
    dsTemas: "Quick themes", dsFuente: "Title font", dsEfecto: "Title effect", dsCentrar: "Center title and logo",
    dsLogo: "Logo", dsSinLogo: "No logo", dsLetra: "Title initial", dsImagen: "Or use your own logo (Imgur link)", dsImagenMal: "Use a direct Imgur link, like https://i.imgur.com/abc123.png",
    dsForma: "Shape", dsEstilo: "Style", dsColores: "Colors", dsVista: "This is how your page will look", dsReset: "Remove design",
    dsC_acento: "Main", dsC_acento2: "Second", dsC_titulo: "Title", dsC_tarjeta: "Card", dsC_fondo: "Background",
    dsE_ninguno: "None", dsE_degradado: "Gradient", dsE_neon: "Neon", dsE_sombra: "Shadow",
    dsF_circulo: "Circle", dsF_cuadro: "Square", dsF_hexagono: "Hexagon", dsF_escudo: "Shield", dsF_libre: "No background",
    dsS_relleno: "Filled", dsS_degradado: "Gradient", dsS_borde: "Outline",
    dsContraste: "The title is hard to read on that card color. Change one of them.",
    dsActivo: "Activo / Active", dsRuns: "128 ejecuciones / runs", dsCopiar: "Copiar Loadstring", dsAlojar: "Alojar mi script gratis", dsEjemplo: "My Script",
    ofUsarFecha: "Set an expiration date (optional)"
  }
};

const temas = {
  Clásico: {},
  Neón: { fuente: "orbitron", efecto: "neon", logo: "rayo", forma: "hexagono", estilo: "borde", acento: "#00e5ff", acento2: "#ff2bd6", fondo: "#06070d", tarjeta: "#0f1220", titulo: "#eafcff" },
  Fuego: { fuente: "bangers", efecto: "sombra", logo: "fuego", forma: "escudo", estilo: "degradado", acento: "#ff5a1f", acento2: "#ffb300", fondo: "#170b08", tarjeta: "#26120d", titulo: "#fff3e6" },
  Rey: { fuente: "elegante", logo: "corona", forma: "circulo", centrado: true, acento: "#e0b040", acento2: "#fff0b8", fondo: "#10141c", tarjeta: "#1a202c", titulo: "#f7dfa0" },
  Pixel: { fuente: "pixel", logo: "control", acento: "#3ddc6b", acento2: "#1ba34a", fondo: "#0d1a12", tarjeta: "#14271b", titulo: "#d8ffe3" },
  Dulce: { fuente: "fredoka", logo: "corazon", forma: "circulo", acento: "#f0418c", acento2: "#ff9ac4", fondo: "#ffe3ee", tarjeta: "#ffffff", titulo: "#c21f66" }
};

const base =
  ".lienzo{padding:26px 16px;border-radius:12px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}*{box-sizing:border-box;margin:0}" +
  ".card{max-width:520px;margin:0 auto;border:1px solid rgba(255,255,255,.1);border-radius:10px;overflow:hidden}.lienzo{background:#191B1D;color:#fff}.card{background:#232527}" +
  ".portada{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}.body{padding:22px;display:flex;flex-direction:column;gap:14px}" +
  "h1{font-size:22px;font-weight:800;word-break:break-word}.meta,.actions{display:flex;flex-wrap:wrap;gap:8px}.actions{justify-content:flex-end}" +
  ".badge{font-size:12px;font-weight:700;padding:4px 9px;border-radius:6px;background:#2B2D30;color:#D2D3D6}.badge.verde{background:rgba(0,230,118,.15);color:#00E676;border:1px solid rgba(0,230,118,.35)}" +
  ".codebox{background:#111214;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:14px;font:13px/1.5 monospace;word-break:break-all;color:#E8EAED}" +
  ".btn{background:#335FFF;color:#fff;border-radius:8px;padding:10px 16px;font-size:14px;font-weight:700}.btn-gris{background:#393B3D;border:1px solid rgba(255,255,255,.14)}";

const pedidas = new Set();
function cargarFuente(d) {
  let url = dsUrlFuente(d);
  if (!url || pedidas.has(url)) return;
  pedidas.add(url);
  let l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = url;
  document.head.appendChild(l);
}

const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export function crearPanelDiseno({ caja, t, titulo, portada }) {
  let d = { ...dsBase };
  let imagenMala = false;
  let sombra = null;

  const chips = (clave, lista, prefijo) =>
    `<div class="ds-chips" role="group">${lista.map((v) => `<button type="button" class="ds-chip${d[clave] === v ? " activo" : ""}" aria-pressed="${d[clave] === v}" data-ds="${clave}" data-v="${v}">${esc(t(prefijo + v))}</button>`).join("")}</div>`;

  function pintar() {
    let imagen = caja.querySelector("#dsImagen") ? caja.querySelector("#dsImagen").value : d.logoImagen ? "https://i.imgur.com/" + d.logoImagen : "";
    let iconos = ["", "letra", ...Object.keys(dsIconos)];
    let inicial = (Array.from(titulo().trim())[0] || "S").toUpperCase();
    caja.innerHTML = `
      <div class="ds-panel">
        <div class="ds-controles">
          <span class="etiqueta">${esc(t("dsTemas"))}</span>
          <div class="ds-chips">${Object.keys(temas).map((k) => {
            let x = { ...dsBase, ...temas[k] };
            return `<button type="button" class="ds-chip ds-tema" data-tema="${k}"><i style="background:linear-gradient(135deg,${x.acento} 50%,${x.tarjeta} 50%)"></i>${k}</button>`;
          }).join("")}</div>
          <label class="etiqueta" for="dsFuente">${esc(t("dsFuente"))}</label>
          <select id="dsFuente" class="campo" data-ds="fuente">${Object.keys(dsFuentes).map((k) => `<option value="${k}"${d.fuente === k ? " selected" : ""}>${dsFuentes[k][0]}</option>`).join("")}</select>
          <span class="etiqueta">${esc(t("dsEfecto"))}</span>
          ${chips("efecto", dsEfectos, "dsE_")}
          <span class="etiqueta">${esc(t("dsLogo"))}</span>
          <div class="ds-iconos">${iconos.map((k) => {
            let nombre = k === "" ? t("dsSinLogo") : k === "letra" ? t("dsLetra") : k;
            let dibujo = k === "" ? "✕" : k === "letra" ? esc(inicial) : `<svg viewBox="0 0 24 24" aria-hidden="true">${dsIconos[k]}</svg>`;
            return `<button type="button" class="ds-icono${d.logo === k && !d.logoImagen ? " activo" : ""}" title="${esc(nombre)}" aria-label="${esc(nombre)}" data-ds="logo" data-v="${k}">${dibujo}</button>`;
          }).join("")}</div>
          <label class="etiqueta" for="dsImagen">${esc(t("dsImagen"))}</label>
          <input id="dsImagen" type="url" class="campo" placeholder="https://i.imgur.com/tuLogo.png" autocomplete="off" value="${esc(imagen)}">
          <p id="dsImagenMal" class="aviso error" ${imagenMala ? "" : "hidden"}>${esc(t("dsImagenMal"))}</p>
          <div class="grid-dos">
            <div class="grupo-campo"><span class="etiqueta">${esc(t("dsForma"))}</span>${chips("forma", dsFormas, "dsF_")}</div>
            <div class="grupo-campo"><span class="etiqueta">${esc(t("dsEstilo"))}</span>${chips("estilo", dsEstilos, "dsS_")}</div>
          </div>
          <span class="etiqueta">${esc(t("dsColores"))}</span>
          <div class="ds-colores">${["acento", "acento2", "titulo", "tarjeta", "fondo"].map((k) => `<label><input type="color" data-color="${k}" value="${d[k]}"><span>${esc(t("dsC_" + k))}</span></label>`).join("")}</div>
          <label class="caja-check"><input type="checkbox" id="dsCentrar"${d.centrado ? " checked" : ""}><span class="texto-check">${esc(t("dsCentrar"))}</span></label>
          <button type="button" class="btn-gris btn-mini" data-reset>${esc(t("dsReset"))}</button>
        </div>
        <div class="ds-vista">
          <span class="etiqueta">${esc(t("dsVista"))}</span>
          <div id="dsLienzo"></div>
          <p id="dsContraste" class="aviso error" hidden>${esc(t("dsContraste"))}</p>
        </div>
      </div>`;
    sombra = caja.querySelector("#dsLienzo").attachShadow({ mode: "open" });
    vista();
  }

  function vista() {
    if (!sombra) return;
    let limpio = dsLimpiar(d);
    let nombre = titulo().trim() || t("dsEjemplo");
    let foto = portada();
    if (limpio) cargarFuente(limpio);
    sombra.innerHTML =
      `<style>${base}${dsCss(limpio).replace("body{", ".lienzo{")}</style><div class="lienzo"><div class="card">${foto ? `<img class="portada" src="${esc(foto)}" alt="">` : ""}<div class="body">` +
      `<div class="ds-fila">${dsLogo(limpio, nombre)}<h1>${esc(nombre)}</h1></div>` +
      `<div class="meta"><span class="badge verde">${t("dsActivo")}</span><span class="badge">${t("dsRuns")}</span></div>` +
      `<div class="codebox">loadstring(game:HttpGet("https://.../raw/abc123"))()</div>` +
      `<div class="actions"><span class="btn btn-gris">${t("dsAlojar")}</span><span class="btn">${t("dsCopiar")}</span></div></div></div></div>`;
    let av = caja.querySelector("#dsContraste");
    if (av) av.hidden = d.efecto === "degradado" ? dsContraste(d.acento, d.tarjeta) >= 2 : dsContraste(d.titulo, d.tarjeta) >= 2;
  }

  caja.addEventListener("click", (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tema) {
      let foto = d.logoImagen;
      d = { ...dsBase, ...temas[b.dataset.tema], logoImagen: foto };
    } else if (b.hasAttribute("data-reset")) {
      d = { ...dsBase };
      imagenMala = false;
      caja.querySelector("#dsImagen").value = "";
    } else if (b.dataset.ds) {
      d[b.dataset.ds] = b.dataset.v;
      if (b.dataset.ds === "logo") {
        d.logoImagen = "";
        imagenMala = false;
        caja.querySelector("#dsImagen").value = "";
      }
    } else return;
    let foco = b.dataset.ds ? `[data-ds="${b.dataset.ds}"][data-v="${b.dataset.v}"]` : b.dataset.tema ? `[data-tema="${b.dataset.tema}"]` : "[data-reset]";
    pintar();
    caja.querySelector(foco)?.focus({ preventScroll: true });
  });

  caja.addEventListener("input", (e) => {
    let x = e.target;
    if (x.dataset.color) d[x.dataset.color] = x.value;
    else if (x.id === "dsFuente") d.fuente = x.value;
    else if (x.id === "dsCentrar") d.centrado = x.checked;
    else if (x.id === "dsImagen") {
      let limpio = dsLimpiar({ logoImagen: x.value });
      d.logoImagen = limpio ? limpio.logoImagen : "";
      imagenMala = Boolean(x.value.trim()) && !d.logoImagen;
      caja.querySelector("#dsImagenMal").hidden = !imagenMala;
      caja.querySelectorAll('[data-ds="logo"]').forEach((b) => b.classList.toggle("activo", !d.logoImagen && b.dataset.v === d.logo));
    }
    vista();
  });

  pintar();
  return {
    leer: () => dsLimpiar(d),
    get invalido() {
      return imagenMala;
    },
    poner(x) {
      d = { ...dsBase, ...(dsLimpiar(x) || {}) };
      imagenMala = false;
      let i = caja.querySelector("#dsImagen");
      if (i) i.value = d.logoImagen ? "https://i.imgur.com/" + d.logoImagen : "";
      pintar();
    },
    pintar,
    vista
  };
}
