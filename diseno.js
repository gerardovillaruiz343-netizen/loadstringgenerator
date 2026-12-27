export const dsFuentes = {
  normal: ["Normal", "", 800, "-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif"],
  poppins: ["Poppins", "Poppins:wght@800", 800, "\"Poppins\",sans-serif"],
  montserrat: ["Montserrat", "Montserrat:wght@900", 900, "\"Montserrat\",sans-serif"],
  orbitron: ["Orbitron", "Orbitron:wght@800", 800, "\"Orbitron\",sans-serif"],
  bebas: ["Bebas Neue", "Bebas+Neue", 400, "\"Bebas Neue\",sans-serif"],
  bangers: ["Bangers", "Bangers", 400, "\"Bangers\",cursive"],
  luckiest: ["Luckiest Guy", "Luckiest+Guy", 400, "\"Luckiest Guy\",cursive"],
  fredoka: ["Fredoka", "Fredoka:wght@700", 700, "\"Fredoka\",sans-serif"],
  marker: ["Permanent Marker", "Permanent+Marker", 400, "\"Permanent Marker\",cursive"],
  pixel: ["Press Start 2P", "Press+Start+2P", 400, "\"Press Start 2P\",monospace"],
  mono: ["JetBrains Mono", "JetBrains+Mono:wght@800", 800, "\"JetBrains Mono\",monospace"],
  elegante: ["Playfair Display", "Playfair+Display:wght@800", 800, "\"Playfair Display\",serif"]
};

export const dsEfectos = ["ninguno", "degradado", "neon", "sombra"];
export const dsFormas = ["circulo", "cuadro", "hexagono", "escudo", "libre"];
export const dsEstilos = ["relleno", "degradado", "borde"];

export const dsIconos = {
  rayo: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  corona: '<path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 12H5z"/>',
  fuego: '<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z"/>',
  estrella: '<path d="m12 2 3 7 7 .6-5.4 4.8L18.3 22 12 17.8 5.7 22l1.7-7.600L2 9.6 9 9z"/>',
  calavera: '<path d="M12 2a9 9 0 0 0-5 16.500V21h10v-2.500A9 9 0 0 0 12 2z"/><circle cx="8.7" cy="11.5" r="1.5"/><circle cx="15.3" cy="11.5" r="1.5"/><path d="M12 15v2"/>',
  espada: '<path d="M21 3h-5L6 13l5 5L21 8z"/><path d="m4 15 5 5M6.5 17.5 3 21"/>',
  control: '<rect x="2" y="7" width="20" height="11" rx="5.5"/><path d="M7 10.500v4M5 12.500h4"/><circle cx="15.5" cy="14" r=".8"/><circle cx="18" cy="11.5" r=".8"/>',
  codigo: '<path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/>',
  cohete: '<path d="M12 2c4 3 5 7 5 11l-2 3H9l-2-3c0-4 1-8 5-11z"/><circle cx="12" cy="9" r="1.8"/><path d="m7 13-3 4 4 .5M17 13l3 4-4 .5M12 18v4"/>',
  diamante: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M9 9l3 12 3-12-3-6z"/>',
  corazon: '<path d="M12 21C5 16 2 12.5 2 8.500A5 5 0 0 1 12 6a5 5 0 0 1 10 2.500C22 12.5 19 16 12 21z"/>',
  fantasma: '<path d="M5 21V10a7 7 0 0 1 14 0v11l-2.5-2-2.2 2L12 19l-2.3 2-2.2-2z"/><circle cx="9.5" cy="10.5" r="1"/><circle cx="14.5" cy="10.5" r="1"/>'
};

export const dsBase = { fuente: "normal", efecto: "ninguno", centrado: false, logo: "", logoImagen: "", forma: "cuadro", estilo: "relleno", acento: "#335fff", acento2: "#8b5cf6", fondo: "#191b1d", tarjeta: "#232527", titulo: "#ffffff" };

const dsClaves = { fuente: "f", efecto: "e", centrado: "m", logo: "l", logoImagen: "i", forma: "s", estilo: "r", acento: "a", acento2: "g", fondo: "b", tarjeta: "c", titulo: "t" };

export function dsLimpiar(x) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  let d = { ...dsBase };
  if (Object.hasOwn(dsFuentes, String(x.fuente))) d.fuente = String(x.fuente);
  if (dsEfectos.includes(x.efecto)) d.efecto = x.efecto;
  if (dsFormas.includes(x.forma)) d.forma = x.forma;
  if (dsEstilos.includes(x.estilo)) d.estilo = x.estilo;
  if (x.logo === "letra" || Object.hasOwn(dsIconos, String(x.logo))) d.logo = String(x.logo);
  d.centrado = x.centrado === true;
  let m = /^(?:https:\/\/i\.imgur\.com\/)?([a-zA-Z0-9]{4,14}\.(?:png|jpg|jpeg|webp|gif))$/i.exec(String(x.logoImagen || "").trim());
  if (m) d.logoImagen = m[1];
  for (let k of ["acento", "acento2", "fondo", "tarjeta", "titulo"]) if (/^#[0-9a-f]{6}$/i.test(String(x[k]))) d[k] = String(x[k]).toLowerCase();
  return Object.keys(dsBase).every((k) => d[k] === dsBase[k]) ? null : d;
}

export function dsGuardar(d) {
  if (!d) return null;
  let r = {};
  for (let k of Object.keys(dsClaves)) if (d[k] !== dsBase[k]) r[dsClaves[k]] = d[k];
  return r;
}

export function dsAbrir(r) {
  if (!r || typeof r !== "object") return null;
  let x = {};
  for (let k of Object.keys(dsClaves)) if (r[dsClaves[k]] !== undefined) x[k] = r[dsClaves[k]];
  return dsLimpiar({ ...dsBase, ...x });
}

function dsRgb(h) {
  return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function dsLuz(h) {
  let [r, g, b] = dsRgb(h).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function dsContraste(a, b) {
  let x = dsLuz(a);
  let y = dsLuz(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function dsTinta(h) {
  return dsLuz(h) > 0.3 ? "#14161a" : "#ffffff";
}

export function dsUrlFuente(d) {
  let f = d && dsFuentes[d.fuente];
  return f && f[1] ? "https://fonts.googleapis.com/css2?family=" + f[1] + "&display=swap" : "";
}

export function dsLogo(d, titulo) {
  if (!d || (!d.logo && !d.logoImagen)) return "";
  let dentro;
  if (d.logoImagen) dentro = '<img src="https://i.imgur.com/' + d.logoImagen + '" alt="">';
  else if (d.logo === "letra") {
    let c = Array.from(String(titulo || "S").trim())[0] || "S";
    dentro = "<b>" + c.toUpperCase().replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</b>";
  } else dentro = '<svg viewBox="0 0 24 24" aria-hidden="true">' + dsIconos[d.logo] + "</svg>";
  return '<span class="ds-logo ds-' + d.forma + (d.logoImagen ? " ds-foto" : " ds-" + d.estilo) + '"><span>' + dentro + "</span></span>";
}

export function dsCss(d) {
  if (!d) return "";
  let f = dsFuentes[d.fuente];
  let clara = dsLuz(d.tarjeta) > 0.3;
  let texto = dsTinta(d.tarjeta);
  let suave = clara ? "rgba(0,0,0,.62)" : "rgba(255,255,255,.7)";
  let hundido = clara ? "rgba(0,0,0,.06)" : "rgba(0,0,0,.3)";
  let borde = clara ? "rgba(0,0,0,.14)" : "rgba(255,255,255,.13)";
  let efecto = {
    ninguno: "",
    degradado: "background:linear-gradient(90deg," + d.acento + "," + d.acento2 + ");-webkit-background-clip:text;background-clip:text;color:transparent;",
    neon: "text-shadow:0 0 6px " + d.acento + ",0 0 18px " + d.acento + ";",
    sombra: "text-shadow:3px 3px 0 " + d.acento + ";"
  }[d.efecto];
  let relleno = d.estilo === "degradado" ? "linear-gradient(135deg," + d.acento + "," + d.acento2 + ")" : d.acento;
  return (
    "body{background:" + d.fondo + ";color:" + dsTinta(d.fondo) + "}" +
    ".card{background:" + d.tarjeta + ";color:" + texto + ";border-color:" + borde + "}" +
    "h1{font-family:" + f[3] + ";font-weight:" + f[2] + ";font-size:" + (d.fuente === "pixel" ? 18 : 26) + "px;line-height:1.35;color:" + d.titulo + ";" + efecto + "min-width:0}" +
    ".ds-fila{display:flex;align-items:center;gap:14px" + (d.centrado ? ";flex-direction:column;text-align:center" : "") + "}" +
    (d.centrado ? ".meta{justify-content:center}.actions{justify-content:center}" : "") +
    ".ds-logo{width:60px;height:60px;flex-shrink:0;display:block}" +
    ".ds-logo>span{width:100%;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;color:" + dsTinta(d.acento) + ";background:" + relleno + "}" +
    ".ds-logo svg{width:56%;height:56%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
    ".ds-logo b{font:" + f[2] + " 30px/1 " + f[3] + "}" +
    ".ds-logo img{width:100%;height:100%;object-fit:cover;display:block}" +
    ".ds-circulo>span{border-radius:50%}.ds-cuadro>span{border-radius:16px}" +
    ".ds-hexagono>span{clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%)}" +
    ".ds-escudo>span{clip-path:polygon(50% 0,95% 14%,95% 56%,50% 100%,5% 56%,5% 14%)}" +
    ".ds-borde>span{background:transparent;color:" + d.acento + "}" +
    ".ds-borde.ds-circulo>span,.ds-borde.ds-cuadro>span{border:3px solid " + d.acento + "}" +
    ".ds-borde.ds-hexagono,.ds-borde.ds-escudo{background:" + d.acento + "}" +
    ".ds-borde.ds-hexagono{clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%)}.ds-borde.ds-escudo{clip-path:polygon(50% 0,95% 14%,95% 56%,50% 100%,5% 56%,5% 14%)}" +
    ".ds-borde.ds-hexagono>span,.ds-borde.ds-escudo>span{background:" + d.tarjeta + ";transform:scale(.88)}" +
    ".ds-libre:not(.ds-foto)>span{background:transparent;color:" + d.acento + "}.ds-libre svg{width:92%;height:92%}" +
    ".ds-libre.ds-foto img{object-fit:contain}.ds-foto>span{background:transparent}" +
    ".badge{background:" + hundido + ";color:" + suave + "}" +
    (clara ? ".badge.verde{color:#04713a;background:rgba(0,150,80,.14)}.badge.rojo,.alerta{color:#b4232a}.badge.azul{color:#1f3fc4}" : ".badge.verde{color:#00E676}.badge.rojo{color:#FF8B8F}.badge.azul{color:#a5bcff}") +
    ".codebox,.autor{background:" + hundido + ";border-color:" + borde + ";color:" + texto + "}.autor-usuario{color:" + suave + "}.autor:hover{border-color:" + d.acento + "}" +
    ".btn{background:" + d.acento + ";color:" + dsTinta(d.acento) + "}.btn:hover{background:" + d.acento + ";filter:brightness(1.12)}" +
    ".card .btn-gris{background:" + hundido + ";color:" + texto + ";border-color:" + borde + "}"
  );
}
