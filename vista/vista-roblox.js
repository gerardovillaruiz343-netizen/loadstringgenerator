const FUENTES = "https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&family=Source+Sans+3:wght@300;400;600;700&family=Roboto+Mono:wght@400;700&family=Roboto:wght@400;700&family=Fredoka:wght@600&family=Arimo:wght@400;700&display=swap";

const TEXTOS = {
  es: {
    ejecutar: "Ejecutar",
    detener: "Detener",
    reiniciar: "Reiniciar",
    consola: "Consola",
    limpiar: "Limpiar",
    sinSalida: "Sin mensajes todavía.",
    pc: "PC",
    laptop: "Laptop",
    tablet: "Tablet",
    cel: "Celular",
    detenido: "Detenido",
    corriendo: "Ejecutando",
    esperando: "Pulsa Ejecutar para ver tu UI",
    expulsado: "Desconectado",
    expulsadoTxt: "Fuiste expulsado de esta experiencia",
    salir: "Salir",
    reconectar: "Reconectar",
    llaveTit: "Sistema de llaves",
    llaveEnviar: "Enviar",
    llaveMal: "Llave incorrecta",
    nota: "Vista previa simulada: la lógica de tu script se ejecuta de verdad, las imágenes de Roblox se muestran como recuadros y las librerías se dibujan de forma aproximada.",
    errores: "errores",
    copiado: "Copiado",
    completa: "Pantalla completa"
  },
  en: {
    ejecutar: "Run",
    detener: "Stop",
    reiniciar: "Restart",
    consola: "Console",
    limpiar: "Clear",
    sinSalida: "No messages yet.",
    pc: "PC",
    laptop: "Laptop",
    tablet: "Tablet",
    cel: "Phone",
    detenido: "Stopped",
    corriendo: "Running",
    esperando: "Press Run to see your UI",
    expulsado: "Disconnected",
    expulsadoTxt: "You were kicked from this experience",
    salir: "Leave",
    reconectar: "Reconnect",
    llaveTit: "Key System",
    llaveEnviar: "Submit",
    llaveMal: "Wrong key",
    nota: "Simulated preview: your script's logic really runs, Roblox images show as placeholders and libraries are drawn approximately.",
    errores: "errors",
    copiado: "Copied",
    completa: "Fullscreen"
  }
};

const DISPOSITIVOS = {
  pc: { w: 1280, h: 720 },
  laptop: { w: 1366, h: 768 },
  tablet: { w: 1024, h: 768, tactil: true },
  cel: { w: 844, h: 390, tactil: true }
};

const TECLAS = {
  Enter: "Return", Space: "Space", Backspace: "Backspace", Tab: "Tab", Escape: "Escape",
  ArrowUp: "Up", ArrowDown: "Down", ArrowLeft: "Left", ArrowRight: "Right",
  ShiftLeft: "LeftShift", ShiftRight: "RightShift", ControlLeft: "LeftControl", ControlRight: "RightControl",
  AltLeft: "LeftAlt", AltRight: "RightAlt", MetaLeft: "LeftSuper", MetaRight: "RightSuper",
  Insert: "Insert", Delete: "Delete", Home: "Home", End: "End", PageUp: "PageUp", PageDown: "PageDown", CapsLock: "CapsLock",
  Minus: "Minus", Equal: "Equals", BracketLeft: "LeftBracket", BracketRight: "RightBracket", Semicolon: "Semicolon",
  Quote: "Quote", Backquote: "Backquote", Comma: "Comma", Period: "Period", Slash: "Slash", Backslash: "BackSlash"
};
const DIGITOS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

function teclaRoblox(code) {
  if (!code) return "";
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return DIGITOS[+code.slice(5)];
  if (/^F\d{1,2}$/.test(code)) return code;
  return TECLAS[code] || "";
}

let fuentesCargadas = false;
function cargarFuentes() {
  if (fuentesCargadas) return;
  fuentesCargadas = true;
  let l = document.createElement("link");
  l.rel = "stylesheet";
  l.href = FUENTES;
  document.head.appendChild(l);
}

function h(tag, clase, txt) {
  let e = document.createElement(tag);
  if (clase) e.className = clase;
  if (txt !== undefined && txt !== null) e.textContent = txt;
  return e;
}

const COLOR_OK = /^(#[0-9a-f]{3,8}|rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(,\s*[\d.]+\s*)?\))$/i;
function colorSeguro(c) {
  return typeof c === "string" && COLOR_OK.test(c.trim()) ? c.trim() : null;
}

function decodificar(s) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}

function textoRico(destino, src) {
  destino.textContent = "";
  let pila = [destino];
  let re = /<(\/?)([a-zA-Z]+)([^>]*)>|([^<]+)|(<)/g;
  let m;
  while ((m = re.exec(src))) {
    let actual = pila[pila.length - 1];
    if (m[4] !== undefined || m[5] !== undefined) {
      actual.appendChild(document.createTextNode(decodificar(m[4] !== undefined ? m[4] : "<")));
      continue;
    }
    let cierre = m[1] === "/";
    let tag = m[2].toLowerCase();
    let attrs = m[3] || "";
    if (tag === "br") {
      actual.appendChild(document.createElement("br"));
      continue;
    }
    if (cierre) {
      if (pila.length > 1) pila.pop();
      continue;
    }
    if (/\/\s*$/.test(attrs)) continue;
    let s = document.createElement("span");
    const attr = (n) => {
      let r = new RegExp(n + '\\s*=\\s*"([^"]*)"|' + n + "\\s*=\\s*'([^']*)'", "i").exec(attrs);
      return r ? r[1] || r[2] || "" : null;
    };
    if (tag === "b") s.style.fontWeight = "700";
    else if (tag === "i") s.style.fontStyle = "italic";
    else if (tag === "u") s.style.textDecoration = "underline";
    else if (tag === "s") s.style.textDecoration = "line-through";
    else if (tag === "uc" || tag === "uppercase") s.style.textTransform = "uppercase";
    else if (tag === "sc" || tag === "smallcaps") s.style.fontVariant = "small-caps";
    else if (tag === "font") {
      let c = attr("color");
      if (c) {
        let cs = colorSeguro(c);
        if (cs) s.style.color = cs;
      }
      let t = attr("size");
      if (t && /^\d{1,3}$/.test(t)) s.style.fontSize = t + "px";
      let w = attr("weight");
      if (w && /^(\d{3}|bold|heavy|medium|light|regular|semibold|extrabold|thin)$/i.test(w)) s.style.fontWeight = /^\d+$/.test(w) ? w : { bold: 700, heavy: 900, medium: 500, light: 300, regular: 400, semibold: 600, extrabold: 800, thin: 100 }[w.toLowerCase()];
      let tr = attr("transparency");
      if (tr && /^[\d.]+$/.test(tr)) s.style.opacity = String(1 - Math.min(1, +tr));
    } else if (tag === "stroke") {
      let c = colorSeguro(attr("color") || "");
      let g = attr("thickness");
      if (c) {
        s.style.webkitTextStroke = (g && /^[\d.]+$/.test(g) ? Math.min(10, +g) * 2 : 2) + "px " + c;
        s.style.paintOrder = "stroke fill";
      }
    } else if (tag === "mark") {
      let c = colorSeguro(attr("color") || "");
      if (c) s.style.background = c;
    }
    actual.appendChild(s);
    pila.push(s);
  }
}

function rgbNums(css) {
  let m = /rgba?\(([\d.]+),([\d.]+),([\d.]+)(?:,([\d.]+))?\)/.exec(String(css || "").replace(/\s/g, ""));
  return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null;
}

function gradienteCss(g, base) {
  let b = rgbNums(base) || [255, 255, 255, 1];
  let tInterp = (x) => {
    let p = g.t;
    if (!p.length) return 0;
    if (x <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (x <= p[i][0]) {
      let a = p[i - 1];
      let c = p[i];
      let f = (x - a[0]) / Math.max(1e-6, c[0] - a[0]);
      return a[1] + (c[1] - a[1]) * f;
    }
    return p[p.length - 1][1];
  };
  let puntos = new Set(g.c.map((p) => p[0]).concat(g.t.map((p) => p[0])));
  let cInterp = (x) => {
    let p = g.c;
    if (!p.length) return [1, 1, 1];
    if (x <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (x <= p[i][0]) {
      let a = p[i - 1];
      let c = p[i];
      let f = (x - a[0]) / Math.max(1e-6, c[0] - a[0]);
      return [0, 1, 2].map((k) => a[1][k] + (c[1][k] - a[1][k]) * f);
    }
    return p[p.length - 1][1];
  };
  let paradas = Array.from(puntos).sort((a, b) => a - b).map((x) => {
    let c = cInterp(x);
    let a = b[3] * (1 - tInterp(x));
    return `rgba(${Math.round(b[0] * c[0])},${Math.round(b[1] * c[1])},${Math.round(b[2] * c[2])},${a.toFixed(3)}) ${(x * 100).toFixed(2)}%`;
  });
  if (paradas.length === 1) paradas.push(paradas[0].replace(/[\d.]+%$/, "100%"));
  return `linear-gradient(${90 + (g.r || 0)}deg, ${paradas.join(", ")})`;
}

export function crearVistaRoblox(raiz, op = {}) {
  cargarFuentes();
  const idioma = () => (op.idioma ? op.idioma() : "es");
  const t = (k) => (TEXTOS[idioma()] || TEXTOS.es)[k] || k;

  let disp = op.dispositivo || "pc";
  let escala = 1;
  let ultimoCodigo = "";
  let ultimasOpciones = {};
  let listo = false;
  let pendiente = null;
  let corriendo = false;
  let errores = 0;
  let estadoUi = new Map();
  let firmasLib = new Map();
  let nodos = new Map();
  let capasSg = new Map();
  let ultimoEstado = null;
  let corrida = 0;

  raiz.classList.add("vr");
  raiz.innerHTML = "";

  const barra = h("div", "vr-barra");
  const btnCorrer = h("button", "vr-btn vr-btn-correr");
  btnCorrer.type = "button";
  const btnParar = h("button", "vr-btn vr-btn-parar");
  btnParar.type = "button";
  const selDisp = h("div", "vr-disp");
  const estadoTxt = h("span", "vr-estado");
  const btnCompleta = h("button", "vr-btn vr-btn-icono");
  btnCompleta.type = "button";
  btnCompleta.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  barra.append(btnCorrer, btnParar, selDisp, btnCompleta, estadoTxt);

  const marco = h("div", "vr-marco");
  const pantalla = h("div", "vr-pantalla");
  pantalla.tabIndex = 0;
  const fondo = h("div", "vr-fondo");
  fondo.innerHTML = '<div class="vr-cielo"></div><div class="vr-suelo"></div><div class="vr-bloque b1"></div><div class="vr-bloque b2"></div><div class="vr-bloque b3"></div>';
  const topbar = h("div", "vr-topbar");
  topbar.innerHTML = '<span class="vr-tb-btn"><i></i><i></i><i></i></span><span class="vr-tb-btn vr-tb-chat"></span>';
  const capaGuis = h("div", "vr-guis");
  const capaLibs = h("div", "vr-libs");
  const capaToasts = h("div", "vr-toasts");
  const capaToastsIzq = h("div", "vr-toasts vr-toasts-izq");
  const capaPatada = h("div", "vr-patada");
  capaPatada.hidden = true;
  const capaVacia = h("div", "vr-vacio");
  pantalla.append(fondo, capaGuis, topbar, capaLibs, capaToastsIzq, capaToasts, capaPatada, capaVacia);
  marco.appendChild(pantalla);

  const consolaCaja = h("div", "vr-consola");
  const consolaCab = h("div", "vr-consola-cab");
  const consolaTit = h("span", "vr-consola-tit");
  const consolaCont = h("span", "vr-consola-cont");
  const btnLimpiar = h("button", "vr-btn-mini");
  btnLimpiar.type = "button";
  consolaCab.append(consolaTit, consolaCont, btnLimpiar);
  const consolaLineas = h("div", "vr-consola-lineas");
  consolaCaja.append(consolaCab, consolaLineas);
  const nota = h("p", "vr-nota");

  const iframe = document.createElement("iframe");
  iframe.className = "vr-motor";
  iframe.setAttribute("sandbox", "allow-scripts");
  iframe.setAttribute("aria-hidden", "true");
  iframe.tabIndex = -1;
  iframe.title = "motor";
  iframe.src = new URL("motor.html?v=3", import.meta.url).href;

  raiz.append(barra, marco, consolaCaja, nota, iframe);

  function textos() {
    btnCorrer.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l11-7z"/></svg>';
    btnCorrer.appendChild(h("span", null, ultimoCodigo && corriendo ? t("reiniciar") : t("ejecutar")));
    btnParar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
    btnParar.appendChild(h("span", null, t("detener")));
    selDisp.innerHTML = "";
    for (let k of Object.keys(DISPOSITIVOS)) {
      let b = h("button", "vr-disp-btn" + (k === disp ? " activo" : ""), t(k));
      b.type = "button";
      b.dataset.disp = k;
      selDisp.appendChild(b);
    }
    estadoTxt.textContent = corriendo ? "● " + t("corriendo") : t("detenido");
    estadoTxt.classList.toggle("vivo", corriendo);
    consolaTit.textContent = t("consola");
    btnLimpiar.textContent = t("limpiar");
    nota.textContent = t("nota");
    btnCompleta.title = t("completa");
    btnCompleta.setAttribute("aria-label", t("completa"));
    capaVacia.textContent = t("esperando");
    if (!consolaLineas.children.length) consolaLineas.appendChild(h("div", "vr-linea vr-linea-vacia", t("sinSalida")));
    pintarErrores();
  }

  function pintarErrores() {
    consolaCont.textContent = errores ? errores + " " + t("errores") : "";
    consolaCont.hidden = !errores;
  }

  function ajustarEscala() {
    let d = DISPOSITIVOS[disp];
    let completa = document.fullscreenElement === marco;
    let ancho = marco.clientWidth || 600;
    let alto = completa ? marco.clientHeight || d.h : Infinity;
    escala = completa ? Math.min(ancho / d.w, alto / d.h) : Math.min(1, ancho / d.w);
    pantalla.style.width = d.w + "px";
    pantalla.style.height = d.h + "px";
    pantalla.style.transform = `scale(${escala})`;
    pantalla.style.left = completa ? Math.max(0, (ancho - d.w * escala) / 2) + "px" : "0px";
    pantalla.style.top = completa ? Math.max(0, (alto - d.h * escala) / 2) + "px" : "0px";
    marco.style.height = completa ? "" : Math.round(d.h * escala) + "px";
    pantalla.classList.toggle("vr-tactil", Boolean(d.tactil));
  }

  const obs = typeof ResizeObserver !== "undefined" ? new ResizeObserver(ajustarEscala) : null;
  if (obs) obs.observe(marco);

  function enviar(m) {
    if (iframe.contentWindow) iframe.contentWindow.postMessage(m, "*");
  }

  function linea(tipo, txt) {
    let v = consolaLineas.querySelector(".vr-linea-vacia");
    if (v) v.remove();
    let l = h("div", "vr-linea vr-linea-" + tipo);
    let hora = new Date();
    l.appendChild(h("span", "vr-hora", hora.toTimeString().slice(0, 8)));
    l.appendChild(h("span", "vr-msg", txt));
    consolaLineas.appendChild(l);
    while (consolaLineas.children.length > 300) consolaLineas.firstChild.remove();
    consolaLineas.scrollTop = consolaLineas.scrollHeight;
    if (tipo === "error") {
      errores++;
      pintarErrores();
    }
  }

  function limpiarPantalla() {
    capaGuis.textContent = "";
    capaLibs.textContent = "";
    capaToasts.textContent = "";
    capaToastsIzq.textContent = "";
    capaPatada.hidden = true;
    nodos.clear();
    capasSg.clear();
    firmasLib.clear();
  }

  function ejecutar(codigo, opciones) {
    ultimoCodigo = String(codigo || "");
    ultimasOpciones = opciones || {};
    estadoUi.clear();
    limpiarPantalla();
    consolaLineas.textContent = "";
    errores = 0;
    corriendo = true;
    capaVacia.hidden = true;
    textos();
    let d = DISPOSITIVOS[disp];
    corrida++;
    ultimoEstado = null;
    let msg = { tipo: "ejecutar", id: corrida, codigo: ultimoCodigo, ancho: d.w, alto: d.h, tactil: Boolean(d.tactil), interceptar: ultimasOpciones.interceptar || null, jugador: ultimasOpciones.jugador || (idioma() === "en" ? "Player" : "Jugador"), idioma: idioma() };
    if (!listo) pendiente = msg;
    else enviar(msg);
  }

  function detener() {
    corrida++;
    enviar({ tipo: "detener" });
    corriendo = false;
    textos();
  }

  window.addEventListener("message", (e) => {
    if (e.source !== iframe.contentWindow) return;
    let m = e.data;
    if (!m || typeof m !== "object") return;
    if (m.tipo === "listo") {
      listo = true;
      if (pendiente) {
        enviar(pendiente);
        pendiente = null;
      }
    } else if (m.tipo === "estado") {
      if (m.corrida === corrida) recibir(m);
    }
    else if (m.tipo === "portapapeles") {
      if (op.alCopiar) op.alCopiar(String(m.texto || ""));
    }
  });

  function recibir(m) {
    ultimoEstado = m;
    for (let c of m.consola || []) linea(c.tipo, c.txt);
    pintarGuis(m.guis || []);
    pintarLibs(m.libs || []);
    pintarToasts(m.toasts || []);
    if (m.patada) {
      capaPatada.hidden = false;
      capaPatada.innerHTML = "";
      let caja = h("div", "vr-patada-caja");
      caja.append(h("strong", null, t("expulsado")), h("p", null, t("expulsadoTxt") + (m.patada.mensaje ? ": " + m.patada.mensaje : "")));
      let fila = h("div", "vr-patada-fila");
      let b1 = h("button", null, t("salir"));
      let b2 = h("button", "pri", t("reconectar"));
      b1.type = b2.type = "button";
      b1.onclick = () => (capaPatada.hidden = true);
      b2.onclick = () => ejecutar(ultimoCodigo, ultimasOpciones);
      fila.append(b1, b2);
      caja.appendChild(fila);
      capaPatada.appendChild(caja);
    }
    if (m.detenido && corriendo) {
      corriendo = false;
      textos();
    }
  }

  function pintarGuis(guis) {
    let vivos = new Set();
    let sgVivos = new Set();
    guis.forEach((g, i) => {
      sgVivos.add(g.id);
      let capa = capasSg.get(g.id);
      if (!capa) {
        capa = h("div", "vr-sg");
        capasSg.set(g.id, capa);
      }
      capa.style.zIndex = String(i + 1);
      capa.style.top = g.ig ? "0px" : "0px";
      if (capa.parentNode !== capaGuis || capaGuis.children[i] !== capa) capaGuis.insertBefore(capa, capaGuis.children[i] || null);
      (g.hi || []).forEach((n, k) => pintarNodo(n, capa, vivos, k));
    });
    for (let [id, capa] of capasSg) if (!sgVivos.has(id)) {
      capa.remove();
      capasSg.delete(id);
    }
    for (let [id, r] of nodos) if (!vivos.has(id)) {
      r.el.remove();
      nodos.delete(id);
    }
  }

  function pintarNodo(n, padre, vivos, orden) {
    vivos.add(n.id);
    let r = nodos.get(n.id);
    if (!r || r.c !== n.c) {
      if (r) r.el.remove();
      r = { el: h("div", "vr-o"), c: n.c, firma: "" };
      r.el.dataset.id = n.id;
      if (n.c === "ScrollingFrame") {
        r.lienzo = h("div", "vr-lienzo");
        r.el.appendChild(r.lienzo);
        r.el.addEventListener("scroll", () => {
          if (r.ignorarScroll) {
            r.ignorarScroll = false;
            return;
          }
          if (r.scrollPend) return;
          r.scrollPend = true;
          requestAnimationFrame(() => {
            r.scrollPend = false;
            enviar({ tipo: "scroll", id: n.id, x: r.el.scrollLeft, y: r.el.scrollTop });
          });
        });
      }
      nodos.set(n.id, r);
    }
    if (r.el.parentNode !== padre) padre.appendChild(r.el);
    let { hi, ...sinHijos } = n;
    let firma = JSON.stringify(sinHijos);
    if (firma !== r.firma) {
      r.firma = firma;
      aplicar(r, n);
    }
    let contenedor = n.c === "ScrollingFrame" ? r.lienzo : r.el;
    (hi || []).forEach((x, k) => pintarNodo(x, contenedor, vivos, k));
  }

  function aplicar(r, n) {
    let el = r.el;
    let s = el.style;
    s.left = n.x + "px";
    s.top = n.y + "px";
    s.width = n.w + "px";
    s.height = n.h + "px";
    s.zIndex = String(n.z);
    let fondoCss = "transparent";
    if (n.bt < 1 && n.bg) fondoCss = n.grad ? gradienteCss(n.grad, n.bg) : n.bg;
    s.background = fondoCss;
    let sombras = [];
    if (n.b && n.rad === undefined && n.b.s > 0) sombras.push(`0 0 0 ${n.b.s}px ${n.b.c}`);
    if (n.st && n.st.b && n.st.g > 0) sombras.push(`0 0 0 ${n.st.g}px ${n.st.c}`);
    s.boxShadow = sombras.join(", ");
    s.borderRadius = n.rad !== undefined ? n.rad + "px" : "";
    if (n.c === "ScrollingFrame") {
      s.overflowX = n.dir === "Y" || (n.lz && n.lz.w <= n.w) ? "hidden" : "auto";
      s.overflowY = n.dir === "X" || (n.lz && n.lz.h <= n.h) ? "hidden" : "auto";
      s.setProperty("--vr-sb", Math.max(0, n.sb.g) + "px");
      s.setProperty("--vr-sbc", n.sb.c || "rgba(255,255,255,.5)");
      r.lienzo.style.width = (n.lz ? n.lz.w : n.w) + "px";
      r.lienzo.style.height = (n.lz ? n.lz.h : n.h) + "px";
      let cpx = n.cp[0];
      let cpy = n.cp[1];
      if (r.cp === undefined || r.cp[0] !== cpx || r.cp[1] !== cpy) {
        r.cp = [cpx, cpy];
        if (Math.abs(el.scrollLeft - cpx) > 1 || Math.abs(el.scrollTop - cpy) > 1) {
          r.ignorarScroll = true;
          el.scrollLeft = cpx;
          el.scrollTop = cpy;
        }
      }
    } else s.overflow = n.clip ? "hidden" : "visible";
    s.transform = n.rot ? `rotate(${n.rot}deg)` : "";
    s.opacity = n.gt !== undefined ? String(1 - n.gt) : "";
    el.classList.toggle("vr-boton", Boolean(n.btn));
    el.classList.toggle("vr-autocolor", n.btn === 1);
    el.title = "";
    if (n.t) pintarTexto(r, n);
    else if (r.txt) {
      r.txt.remove();
      r.txt = null;
    }
    if (n.img) {
      if (!r.img) {
        r.img = h("div", "vr-img");
        el.insertBefore(r.img, el.firstChild === r.lienzo ? r.lienzo : el.firstChild);
      }
      r.img.hidden = !n.img.id || /^rbxassetid:\/\/0?$/.test(n.img.id);
      r.img.style.setProperty("--vr-tinte", n.img.col || "#fff");
      r.img.style.opacity = String(1 - (n.img.tr || 0));
      r.img.title = n.img.id;
    } else if (r.img) {
      r.img.remove();
      r.img = null;
    }
    el.classList.toggle("vr-vp", Boolean(n.vp));
    el.classList.toggle("vr-vf", Boolean(n.vf));
  }

  function pintarTexto(r, n) {
    let tx = n.t;
    let esCaja = n.c === "TextBox";
    if (!r.txt) {
      r.txt = h("div", "vr-t");
      if (esCaja) {
        r.inp = document.createElement(tx.ml ? "textarea" : "input");
        r.inp.className = "vr-inp";
        r.inp.spellcheck = false;
        r.inp.autocomplete = "off";
        r.inp.addEventListener("focus", () => enviar({ tipo: "texto", id: n.id, fase: "foco", valor: r.inp.value }));
        r.inp.addEventListener("input", () => enviar({ tipo: "texto", id: n.id, fase: "cambio", valor: r.inp.value }));
        r.inp.addEventListener("blur", () => {
          if (r.enterEnviado) {
            r.enterEnviado = false;
            return;
          }
          enviar({ tipo: "texto", id: n.id, fase: "fin", valor: r.inp.value, enter: false });
        });
        r.inp.addEventListener("keydown", (e) => {
          e.stopPropagation();
          if (e.key === "Enter" && !(tx.ml && e.shiftKey)) {
            if (!tx.ml) e.preventDefault();
            r.enterEnviado = true;
            enviar({ tipo: "texto", id: n.id, fase: "fin", valor: r.inp.value, enter: true });
            r.inp.blur();
          }
        });
        r.txt.appendChild(r.inp);
      } else {
        r.span = h("span", "vr-ts");
        r.txt.appendChild(r.span);
      }
      r.el.insertBefore(r.txt, r.el.firstChild === r.lienzo ? r.lienzo : r.el.firstChild);
    }
    let s = r.txt.style;
    let p = tx.pad || { l: 0, r: 0, t: 0, b: 0 };
    s.left = p.l + "px";
    s.right = p.r + "px";
    s.top = p.t + "px";
    s.bottom = p.b + "px";
    s.alignItems = tx.xa === "Left" ? "flex-start" : tx.xa === "Right" ? "flex-end" : "center";
    s.justifyContent = tx.ya === "Top" ? "flex-start" : tx.ya === "Bottom" ? "flex-end" : "center";
    s.textAlign = tx.xa === "Left" ? "left" : tx.xa === "Right" ? "right" : "center";
    s.fontFamily = tx.f;
    s.fontWeight = String(tx.fw);
    s.fontStyle = tx.fi ? "italic" : "normal";
    s.fontSize = tx.tam + "px";
    s.lineHeight = tx.tam * tx.lh + "px";
    s.color = tx.col || "#000";
    let trazo = tx.stroke || (n.st && !n.st.b ? n.st.c : null);
    let grosor = n.st && !n.st.b ? n.st.g * 2 : 2;
    s.webkitTextStroke = trazo ? grosor + "px " + trazo : "";
    s.paintOrder = trazo ? "stroke fill" : "";
    let destino = r.inp || r.span;
    destino.style.whiteSpace = tx.wr ? "pre-wrap" : "pre";
    destino.classList.toggle("vr-trunc", Boolean(tx.trunc));
    if (n.grad && !r.inp) {
      destino.style.backgroundImage = gradienteCss(n.grad, tx.col);
      destino.style.webkitBackgroundClip = "text";
      destino.style.color = "transparent";
    } else if (!r.inp) {
      destino.style.backgroundImage = "";
      destino.style.color = "";
    }
    if (r.inp) {
      r.inp.placeholder = tx.ph || "";
      r.inp.style.setProperty("--vr-ph", tx.phc || "#999");
      r.inp.readOnly = !tx.ed;
      if (document.activeElement !== r.inp && r.inp.value !== tx.s) r.inp.value = tx.s;
      if (tx.foco && document.activeElement !== r.inp) r.inp.focus({ preventScroll: true });
    } else if (r.ultimoTxt !== tx.s + "|" + tx.rich) {
      r.ultimoTxt = tx.s + "|" + tx.rich;
      if (tx.rich) textoRico(r.span, tx.s);
      else r.span.textContent = tx.s;
    }
  }

  function coords(e) {
    let rc = pantalla.getBoundingClientRect();
    return { x: (e.clientX - rc.left) / escala, y: (e.clientY - rc.top) / escala };
  }

  function pila(e) {
    let ids = [];
    let lista = document.elementsFromPoint(e.clientX, e.clientY);
    for (let el of lista) {
      if (!capaGuis.contains(el)) continue;
      let o = el.closest(".vr-o");
      if (!o) continue;
      let id = +o.dataset.id;
      if (!ids.includes(id)) ids.push(id);
    }
    return ids;
  }

  let movPend = null;
  let rafPend = false;
  let presionando = false;
  pantalla.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".vl-ventana, .vr-toast, .vr-patada")) return;
    if (!e.target.closest(".vr-inp")) pantalla.focus({ preventScroll: true });
    presionando = true;
    try {
      pantalla.setPointerCapture(e.pointerId);
    } catch (x) {}
    let c = coords(e);
    enviar({ tipo: "puntero", fase: "abajo", ids: pila(e), x: c.x, y: c.y, tactil: e.pointerType === "touch" });
  });
  pantalla.addEventListener("pointermove", (e) => {
    if (e.target.closest && e.target.closest(".vl-ventana") && !presionando) return;
    let c = coords(e);
    movPend = { x: c.x, y: c.y, cx: e.clientX, cy: e.clientY };
    if (rafPend) return;
    rafPend = true;
    requestAnimationFrame(() => {
      rafPend = false;
      let m = movPend;
      movPend = null;
      if (!m) return;
      enviar({ tipo: "puntero", fase: "mover", ids: pila({ clientX: m.cx, clientY: m.cy }), x: m.x, y: m.y });
    });
  });
  pantalla.addEventListener("pointerup", (e) => {
    if (!presionando) return;
    presionando = false;
    let c = coords(e);
    enviar({ tipo: "puntero", fase: "arriba", ids: pila(e), x: c.x, y: c.y });
  });
  pantalla.addEventListener("wheel", (e) => {
    if (e.target.closest(".vl-ventana")) return;
    let c = coords(e);
    enviar({ tipo: "puntero", fase: "rueda", ids: pila(e), x: c.x, y: c.y, dy: e.deltaY });
  }, { passive: true });

  let esperandoTecla = null;
  function teclaAbajo(e) {
    let n = teclaRoblox(e.code);
    if (esperandoTecla) {
      e.preventDefault();
      let f = esperandoTecla;
      esperandoTecla = null;
      f(n === "Escape" ? "" : n);
      return;
    }
    if (e.target.closest && e.target.closest("input, textarea, select")) return;
    if (!n) return;
    if (["Space", "Up", "Down", "Left", "Right", "Tab"].includes(n)) e.preventDefault();
    enviar({ tipo: "tecla", fase: "abajo", tecla: n });
  }
  pantalla.addEventListener("keydown", teclaAbajo);
  pantalla.addEventListener("keyup", (e) => {
    if (e.target.closest && e.target.closest("input, textarea, select")) return;
    let n = teclaRoblox(e.code);
    if (n) enviar({ tipo: "tecla", fase: "arriba", tecla: n });
  });

  btnCorrer.addEventListener("click", () => {
    if (op.alEjecutar) op.alEjecutar();
    else ejecutar(ultimoCodigo, ultimasOpciones);
  });
  btnParar.addEventListener("click", detener);
  btnCompleta.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (marco.requestFullscreen) marco.requestFullscreen().catch(() => {});
    else if (marco.webkitRequestFullscreen) marco.webkitRequestFullscreen();
  });
  document.addEventListener("fullscreenchange", () => setTimeout(ajustarEscala, 50));
  btnLimpiar.addEventListener("click", () => {
    consolaLineas.textContent = "";
    errores = 0;
    textos();
  });
  selDisp.addEventListener("click", (e) => {
    let b = e.target.closest("[data-disp]");
    if (!b) return;
    disp = b.dataset.disp;
    textos();
    ajustarEscala();
    if (corriendo && ultimoCodigo) ejecutar(ultimoCodigo, ultimasOpciones);
  });

  const TOAST_IZQ = new Set(["linoria", "obsidian"]);
  function pintarToasts(lista) {
    let vivos = new Set(lista.map((x) => x.id));
    for (let capa of [capaToasts, capaToastsIzq]) {
      for (let el of Array.from(capa.children)) if (!vivos.has(+el.dataset.id)) el.remove();
    }
    for (let x of lista) {
      let capa = TOAST_IZQ.has(x.estilo) ? capaToastsIzq : capaToasts;
      if (capa.querySelector(`[data-id="${x.id}"]`)) continue;
      let el = h("div", "vr-toast vr-toast-" + x.estilo);
      el.dataset.id = x.id;
      if (x.titulo) el.appendChild(h("strong", null, x.titulo));
      if (x.texto) el.appendChild(h("p", null, x.texto));
      if (x.sub) el.appendChild(h("small", null, x.sub));
      if (x.botones && x.botones.length) {
        let f = h("div", "vr-toast-botones");
        for (let b of x.botones) f.appendChild(h("span", null, b));
        el.appendChild(f);
      }
      capa.appendChild(el);
    }
  }

  function ui(clave) {
    let e = estadoUi.get(clave);
    if (!e) {
      e = { tab: null, abiertos: new Set(), x: null, y: null, scroll: 0, pest: {} };
      estadoUi.set(clave, e);
    }
    return e;
  }

  function pintarLibs(libs) {
    let vivas = new Set();
    for (let lib of libs) {
      lib.ventanas.forEach((v, i) => {
        let clave = lib.id + ":" + i;
        vivas.add(clave);
        let firma = JSON.stringify(v) + "|" + lib.visible + "|" + (lib.marca || "") + "|" + lib.marcaVisible;
        let viejo = capaLibs.querySelector(`[data-clave="${clave}"]`);
        if (viejo && firmasLib.get(clave) === firma) return;
        firmasLib.set(clave, firma);
        let nuevo = construirVentana(lib, v, clave);
        if (viejo) {
          let sc = viejo.querySelector(".vl-cont");
          if (sc) ui(clave).scroll = sc.scrollTop;
          viejo.replaceWith(nuevo);
        } else capaLibs.appendChild(nuevo);
        let sc2 = nuevo.querySelector(".vl-cont");
        if (sc2) sc2.scrollTop = ui(clave).scroll || 0;
      });
      if (lib.marca && lib.marcaVisible) {
        let clave = lib.id + ":marca";
        vivas.add(clave);
        let el = capaLibs.querySelector(`[data-clave="${clave}"]`);
        if (!el) {
          el = h("div", "vl-marca sk-" + lib.lib);
          el.dataset.clave = clave;
          capaLibs.appendChild(el);
        }
        el.textContent = lib.marca;
      }
    }
    for (let el of Array.from(capaLibs.children)) if (!vivas.has(el.dataset.clave)) {
      firmasLib.delete(el.dataset.clave);
      el.remove();
    }
  }

  function mandarLib(id, accion, valor) {
    enviar({ tipo: "lib", id, accion, valor });
  }

  const TAMANOS = { rayfield: [500, 475], orion: [615, 344], kavo: [525, 318], fluent: [580, 460], linoria: [550, 600], obsidian: [720, 600], windui: [580, 460] };

  function construirVentana(lib, v, clave) {
    let est = ui(clave);
    let tipo = lib.lib;
    let tam = TAMANOS[tipo] || [560, 420];
    let w = v.w || tam[0];
    let alto = v.h || tam[1];
    let d = DISPOSITIVOS[disp];
    let maxH = d.h - 70;
    let factor = Math.min(1, (d.w - 20) / w, maxH / alto);
    let win = h("div", "vl-ventana sk-" + tipo);
    win.dataset.clave = clave;
    win.hidden = !lib.visible;
    win.style.width = w + "px";
    win.style.height = alto + "px";
    if (est.x === null) {
      est.x = Math.round((d.w - w * factor) / 2);
      est.y = Math.round(58 + (d.h - 58 - alto * factor) / 2);
    }
    win.style.left = est.x + "px";
    win.style.top = est.y + "px";
    win.style.transform = factor < 1 ? `scale(${factor})` : "";
    win.style.transformOrigin = "top left";
    if (tipo === "kavo" && v.colores) {
      let [sc, bg, hd, tx, el] = v.colores.map((c) => `rgb(${c.map((x) => Math.round(x)).join(",")})`);
      win.style.setProperty("--k-esq", sc);
      win.style.setProperty("--k-fondo", bg);
      win.style.setProperty("--k-cab", hd);
      win.style.setProperty("--k-txt", tx);
      win.style.setProperty("--k-el", el);
    }
    if (v.llave && v.llave.abierta) return pantallaLlave(lib, v, win, est);
    let tabs = v.tabs || [];
    if (est.tab === null) est.tab = Math.min(v.tabSel || 0, Math.max(0, tabs.length - 1));
    let tabAct = tabs[est.tab] || tabs[0];

    let cab = h("div", "vl-cab");
    let tit = h("div", "vl-tit");
    if (tipo === "windui" || tipo === "obsidian") tit.appendChild(h("span", "vl-logo"));
    tit.appendChild(h("span", "vl-tit-txt", v.titulo));
    if (v.subtitulo && (tipo === "fluent" || tipo === "rayfield")) tit.appendChild(h("span", "vl-sub", v.subtitulo));
    cab.appendChild(tit);
    let ctl = h("div", "vl-ctl");
    if (tipo === "fluent") ctl.innerHTML = "<span>—</span><span>▢</span><span class='x'>✕</span>";
    else if (tipo === "orion") ctl.innerHTML = "<span>—</span><span class='x'>✕</span>";
    else if (tipo === "rayfield") ctl.innerHTML = "<span>⌕</span><span>⚙</span><span>—</span>";
    else if (tipo === "kavo") ctl.innerHTML = "<span class='x'>✕</span>";
    else if (tipo === "windui") ctl.innerHTML = "<span>—</span><span class='x'>✕</span>";
    cab.appendChild(ctl);
    arrastrable(cab, win, est);
    let x = ctl.querySelector(".x");
    if (x) x.addEventListener("click", () => enviar({ tipo: "lib", lib: lib.id, accion: "cerrar" }));

    let navTabs = h("div", "vl-tabs");
    if (tipo === "windui" || tipo === "orion" || tipo === "obsidian") {
      let encabezado = h("div", "vl-tabs-cab");
      if (tipo === "windui") {
        encabezado.appendChild(h("strong", null, v.titulo));
        if (v.autor) encabezado.appendChild(h("small", null, v.autor));
      }
      if (encabezado.children.length) navTabs.appendChild(encabezado);
    }
    let seccionActual = null;
    tabs.forEach((tb, i) => {
      if (tb.seccion && tb.seccion !== seccionActual) {
        seccionActual = tb.seccion;
        navTabs.appendChild(h("div", "vl-tab-seccion", tb.seccion));
      }
      let b = h("button", "vl-tab" + (tb === tabAct ? " activo" : ""));
      b.type = "button";
      b.appendChild(h("span", "vl-ico"));
      b.appendChild(h("span", "vl-tab-txt", tb.titulo));
      b.addEventListener("click", () => {
        est.tab = i;
        est.scroll = 0;
        firmasLib.delete(clave);
        if (ultimoEstado) pintarLibs(ultimoEstado.libs || []);
      });
      navTabs.appendChild(b);
    });
    if (tipo === "orion") {
      let usuario = h("div", "vl-usuario");
      usuario.appendChild(h("span", "vl-avatar"));
      let nombres = h("div", "vl-usuario-txt");
      nombres.append(h("strong", null, v.jugador || "Jugador"), h("small", null, "Orion Library"));
      usuario.appendChild(nombres);
      navTabs.appendChild(usuario);
    }

    let cont = h("div", "vl-cont");
    if (tabAct) {
      if (tipo === "fluent") cont.appendChild(h("div", "vl-cont-tit", tabAct.titulo));
      if (tabAct.grupos) {
        let izq = h("div", "vl-col");
        let der = h("div", "vl-col");
        for (let g of tabAct.grupos) (g.lado === "der" ? der : izq).appendChild(grupoLinoria(g, lib, est, clave));
        let cols = h("div", "vl-cols");
        cols.append(izq, der);
        cont.appendChild(cols);
      } else for (let e of tabAct.elementos || []) {
        let d2 = elemento(e, lib, est, clave);
        if (d2) cont.appendChild(d2);
      }
    }
    let cuerpo = h("div", "vl-cuerpo");
    cuerpo.append(navTabs, cont);
    win.append(cab, cuerpo);
    if (tipo === "linoria") {
      let pie = h("div", "vl-pie");
      win.appendChild(pie);
    }
    if (tipo === "obsidian" && v.pie) {
      let pie = h("div", "vl-pie", v.pie);
      win.appendChild(pie);
    }
    if (v.dialogo) {
      let capa = h("div", "vl-dialogo-capa");
      let caja = h("div", "vl-dialogo");
      caja.append(h("strong", null, v.dialogo.titulo), h("p", null, v.dialogo.contenido));
      let fila = h("div", "vl-dialogo-fila");
      (v.dialogo.botones || []).forEach((b, i) => {
        let bt = h("button", i === 0 ? "pri" : "", b);
        bt.type = "button";
        bt.addEventListener("click", () => mandarLib(v.dialogo.id, "clic", i));
        fila.appendChild(bt);
      });
      caja.appendChild(fila);
      capa.appendChild(caja);
      win.appendChild(capa);
    }
    return win;
  }

  function pantallaLlave(lib, v, win, est) {
    win.classList.add("vl-llave");
    win.style.height = "";
    let caja = h("div", "vl-llave-caja");
    caja.append(h("strong", null, v.llave.titulo || t("llaveTit")));
    if (v.llave.subtitulo) caja.appendChild(h("small", null, v.llave.subtitulo));
    if (v.llave.nota) caja.appendChild(h("p", null, v.llave.nota));
    let inp = h("input", "vl-in");
    inp.placeholder = "Key";
    let b = h("button", "vl-llave-btn", t("llaveEnviar"));
    b.type = "button";
    const mandar = () => enviar({ tipo: "lib", lib: lib.id, accion: "llave", valor: inp.value });
    b.addEventListener("click", mandar);
    inp.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") mandar();
    });
    if (v.llave.error) caja.appendChild(h("span", "vl-llave-mal", t("llaveMal")));
    caja.append(inp, b);
    win.appendChild(caja);
    arrastrable(caja, win, est);
    return win;
  }

  function arrastrable(asa, win, est) {
    asa.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, input, .vl-ctl span")) return;
      e.preventDefault();
      let ini = { x: e.clientX, y: e.clientY, ex: est.x, ey: est.y };
      const mover = (ev) => {
        est.x = Math.round(ini.ex + (ev.clientX - ini.x) / escala);
        est.y = Math.round(ini.ey + (ev.clientY - ini.y) / escala);
        win.style.left = est.x + "px";
        win.style.top = est.y + "px";
      };
      const soltar = () => {
        window.removeEventListener("pointermove", mover);
        window.removeEventListener("pointerup", soltar);
      };
      window.addEventListener("pointermove", mover);
      window.addEventListener("pointerup", soltar);
    });
  }

  function grupoLinoria(g, lib, est, clave) {
    let caja = h("div", "vl-grupo");
    if (g.pestanas) {
      let k = est.pest[g.titulo] || 0;
      let fila = h("div", "vl-grupo-tabs");
      g.pestanas.forEach((p, i) => {
        let b = h("button", i === k ? "activo" : "", p.titulo);
        b.type = "button";
        b.addEventListener("click", () => {
          est.pest[g.titulo] = i;
          firmasLib.delete(clave);
          if (ultimoEstado) pintarLibs(ultimoEstado.libs || []);
        });
        fila.appendChild(b);
      });
      caja.appendChild(fila);
      let p = g.pestanas[k];
      if (p) for (let e of p.elementos) {
        let d = elemento(e, lib, est, clave);
        if (d) caja.appendChild(d);
      }
      return caja;
    }
    caja.appendChild(h("div", "vl-grupo-tit", g.titulo));
    for (let e of g.elementos) {
      let d = elemento(e, lib, est, clave);
      if (d) caja.appendChild(d);
    }
    return caja;
  }

  function cssColor(c) {
    return c ? `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})` : "#fff";
  }
  function hexColor(c) {
    return "#" + (c || [1, 1, 1]).map((x) => Math.round(Math.max(0, Math.min(1, x)) * 255).toString(16).padStart(2, "0")).join("");
  }

  function textoBloque(e) {
    let tx = h("div", "vl-tx");
    tx.appendChild(h("span", "vl-ti", e.titulo || ""));
    if (e.desc) tx.appendChild(h("span", "vl-de", e.desc));
    return tx;
  }

  function extrasLinoria(e, fila) {
    if (!e.extras) return;
    let caja = h("div", "vl-extras");
    for (let x of e.extras) {
      if (x.tipo === "colorpicker") caja.appendChild(selectorColor(x));
      else if (x.tipo === "keybind") caja.appendChild(selectorTecla(x));
      else if (x.tipo === "button") {
        let b = h("button", "vl-boton-sub", x.titulo);
        b.type = "button";
        b.addEventListener("click", () => mandarLib(x.id, "clic"));
        caja.appendChild(b);
      }
    }
    fila.appendChild(caja);
  }

  function selectorColor(e) {
    let w = h("label", "vl-color");
    w.style.background = cssColor(e.valor);
    let inp = document.createElement("input");
    inp.type = "color";
    inp.value = hexColor(e.valor);
    inp.addEventListener("input", () => {
      w.style.background = inp.value;
    });
    inp.addEventListener("change", () => {
      let v = inp.value;
      mandarLib(e.id, "valor", [parseInt(v.slice(1, 3), 16) / 255, parseInt(v.slice(3, 5), 16) / 255, parseInt(v.slice(5, 7), 16) / 255]);
    });
    w.appendChild(inp);
    return w;
  }

  function selectorTecla(e) {
    let b = h("button", "vl-tecla", e.valor || "None");
    b.type = "button";
    b.addEventListener("click", () => {
      b.textContent = "...";
      pantalla.focus({ preventScroll: true });
      esperandoTecla = (n) => {
        b.textContent = n || "None";
        mandarLib(e.id, "valor", n || "Unknown");
      };
    });
    return b;
  }

  function elemento(e, lib, est, clave) {
    if (e.visible === false) return null;
    let tipo = lib.lib;
    let d;
    switch (e.tipo) {
      case "section":
        return h("div", "vl-seccion", e.titulo);
      case "divider":
        return h("div", "vl-divisor");
      case "space":
        return h("div", "vl-espacio");
      case "label": {
        d = h("div", "vl-e vl-label");
        let s = h("span", "vl-ti", e.titulo);
        if (e.color) s.style.color = cssColor(e.color);
        d.appendChild(s);
        extrasLinoria(e, d);
        return d;
      }
      case "paragraph": {
        d = h("div", "vl-e vl-parrafo");
        d.appendChild(h("span", "vl-ti", e.titulo));
        let c = h(e.codigo ? "pre" : "span", "vl-de", e.contenido);
        d.appendChild(c);
        return d;
      }
      case "group":
      case "box": {
        d = h("div", "vl-grupo-el" + (e.tipo === "box" ? " vl-box" : ""));
        if (e.titulo) d.appendChild(h("div", "vl-grupo-el-tit", e.titulo));
        for (let x of e.elementos || []) {
          let y = elemento(x, lib, est, clave);
          if (y) d.appendChild(y);
        }
        return d;
      }
      case "button": {
        d = h("button", "vl-e vl-button" + (e.riesgo ? " riesgo" : ""));
        d.type = "button";
        if (tipo === "kavo") d.appendChild(h("span", "vl-ico"));
        d.appendChild(textoBloque(e));
        d.appendChild(h("span", "vl-flecha"));
        d.addEventListener("click", () => {
          d.classList.remove("pulso");
          void d.offsetWidth;
          d.classList.add("pulso");
          mandarLib(e.id, "clic");
        });
        extrasLinoria(e, d);
        break;
      }
      case "toggle": {
        d = h("div", "vl-e vl-toggle" + (e.valor ? " on" : "") + (e.estilo === "check" ? " check" : "") + (e.riesgo ? " riesgo" : ""));
        d.tabIndex = 0;
        let ctl = h("span", "vl-sw");
        ctl.appendChild(h("i"));
        if (tipo === "kavo") d.appendChild(h("span", "vl-ico"));
        d.append(textoBloque(e), ctl);
        if (e.color) d.style.setProperty("--vl-on", cssColor(e.color));
        d.addEventListener("click", (ev) => {
          if (ev.target.closest(".vl-extras")) return;
          let nuevo = !d.classList.contains("on");
          d.classList.toggle("on", nuevo);
          mandarLib(e.id, "valor", nuevo);
        });
        extrasLinoria(e, d);
        break;
      }
      case "slider": {
        d = h("div", "vl-e vl-slider");
        let pista = h("div", "vl-pista");
        let relleno = h("div", "vl-relleno");
        let valorTxt = h("span", "vl-valor");
        pista.append(relleno, valorTxt);
        const fmt = (v) => {
          let txt = Number.isInteger(e.paso) ? String(Math.round(v)) : String(Math.round(v / e.paso) * e.paso).replace(/(\.\d*?[1-9])0+$|\.0+$/, "$1");
          if (tipo === "linoria" || tipo === "obsidian") return (e.compacto ? e.titulo + ": " : "") + txt + (e.sufijo || "") + "/" + e.max + (e.sufijo || "");
          return txt + (e.sufijo ? " " + e.sufijo : "");
        };
        const pintar = (v) => {
          let f = e.max > e.min ? (v - e.min) / (e.max - e.min) : 0;
          relleno.style.width = Math.max(0, Math.min(1, f)) * 100 + "%";
          valorTxt.textContent = fmt(v);
        };
        pintar(e.valor);
        d.append(textoBloque(e), pista);
        let ultimoEnvio = 0;
        pista.addEventListener("pointerdown", (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const valorEn = (cx) => {
            let rc = pista.getBoundingClientRect();
            let f = Math.max(0, Math.min(1, (cx - rc.left) / rc.width));
            let v = e.min + f * (e.max - e.min);
            let p = e.paso || 1;
            v = Math.round(v / p) * p;
            return Math.max(e.min, Math.min(e.max, +v.toFixed(6)));
          };
          let v = valorEn(ev.clientX);
          pintar(v);
          const mover = (m) => {
            v = valorEn(m.clientX);
            pintar(v);
            if (Date.now() - ultimoEnvio > 120 && tipo === "rayfield") {
              ultimoEnvio = Date.now();
              mandarLib(e.id, "valor", v);
            }
          };
          const soltar = () => {
            window.removeEventListener("pointermove", mover);
            window.removeEventListener("pointerup", soltar);
            mandarLib(e.id, "valor", v);
          };
          window.addEventListener("pointermove", mover);
          window.addEventListener("pointerup", soltar);
        });
        break;
      }
      case "input": {
        d = h("div", "vl-e vl-input" + (e.area ? " area" : ""));
        let inp = document.createElement(e.area ? "textarea" : "input");
        inp.className = "vl-in";
        inp.value = e.valor || "";
        inp.placeholder = e.ph || "";
        inp.spellcheck = false;
        let ultimo = inp.value;
        const confirmar = () => {
          if (inp.value === ultimo && !e.limpiar) return;
          ultimo = inp.value;
          mandarLib(e.id, "valor", inp.value);
        };
        inp.addEventListener("keydown", (ev) => {
          ev.stopPropagation();
          if (ev.key === "Enter" && !e.area) inp.blur();
        });
        inp.addEventListener("blur", confirmar);
        if (tipo === "fluent" && !e.alTerminar) inp.addEventListener("input", () => mandarLib(e.id, "valor", inp.value));
        d.append(textoBloque(e), inp);
        break;
      }
      case "dropdown": {
        let abierto = est.abiertos.has(e.id);
        d = h("div", "vl-e vl-dropdown" + (abierto ? " abierto" : ""));
        let cab = h("div", "vl-dd-cab");
        let actual = e.multi ? (e.valor || []).join(", ") : e.valor || "";
        let caja = h("span", "vl-dd-valor", actual || (tipo === "linoria" || tipo === "obsidian" ? "--" : "..."));
        cab.append(textoBloque(e), caja, h("span", "vl-dd-flecha"));
        d.appendChild(cab);
        cab.addEventListener("click", () => {
          if (abierto) est.abiertos.delete(e.id);
          else est.abiertos.add(e.id);
          firmasLib.delete(clave);
          if (ultimoEstado) pintarLibs(ultimoEstado.libs || []);
        });
        if (abierto) {
          let lst = h("div", "vl-dd-lista");
          for (let o of e.opciones || []) {
            let sel = e.multi ? (e.valor || []).includes(o) : e.valor === o;
            let it = h("button", "vl-dd-op" + (sel ? " sel" : ""), o);
            it.type = "button";
            it.addEventListener("click", () => {
              let nuevo;
              if (e.multi) {
                let s = new Set(e.valor || []);
                if (s.has(o)) s.delete(o);
                else s.add(o);
                nuevo = (e.opciones || []).filter((x) => s.has(x));
              } else {
                nuevo = tipo === "rayfield" ? [o] : o;
                est.abiertos.delete(e.id);
              }
              mandarLib(e.id, "valor", nuevo);
            });
            lst.appendChild(it);
          }
          d.appendChild(lst);
        }
        break;
      }
      case "keybind":
        d = h("div", "vl-e vl-keybind");
        d.append(textoBloque(e), selectorTecla(e));
        break;
      case "colorpicker":
        d = h("div", "vl-e vl-colorpicker");
        d.append(textoBloque(e), selectorColor(e));
        break;
      default:
        return null;
    }
    if (e.bloqueado) d.classList.add("bloqueado");
    return d;
  }

  textos();
  ajustarEscala();

  return {
    ejecutar,
    detener,
    get corriendo() {
      return corriendo;
    },
    get codigo() {
      return ultimoCodigo;
    },
    cambiarIdioma() {
      textos();
      firmasLib.clear();
      if (ultimoEstado) pintarLibs(ultimoEstado.libs || []);
    },
    ajustar: ajustarEscala,
    destruir() {
      detener();
      if (obs) obs.disconnect();
      raiz.innerHTML = "";
    }
  };
}
