const UMBRAL = 60000;
const MAX_ARCHIVO = 25 * 1000 * 1000;

export const textosEditor = {
  es: {
    edSubir: "Subir .lua / .txt",
    edSoltar: "Suelta tu archivo .lua o .txt aquí",
    edGrande: "Código grande",
    edLineas: "líneas",
    edEditar: "Editar aquí",
    edDescargar: "Descargar",
    edQuitar: "Quitar",
    edNotaGrande: "Para que la página no se trabe, el código grande no se muestra completo. Se guarda, se ofusca y se previsualiza completo.",
    edMuyGrande: "El archivo es muy grande (máximo 25 MB).",
    edTipo: "Solo se aceptan archivos .lua, .luau o .txt.",
    edCargado: "Cargado:",
    edPegaAqui: "Haz clic aquí y pega (Ctrl+V) para reemplazar"
  },
  en: {
    edSubir: "Upload .lua / .txt",
    edSoltar: "Drop your .lua or .txt file here",
    edGrande: "Large code",
    edLineas: "lines",
    edEditar: "Edit here",
    edDescargar: "Download",
    edQuitar: "Remove",
    edNotaGrande: "To keep the page from freezing, large code isn't fully shown. It's still saved, obfuscated and previewed in full.",
    edMuyGrande: "The file is too big (max 25 MB).",
    edTipo: "Only .lua, .luau or .txt files are accepted.",
    edCargado: "Loaded:",
    edPegaAqui: "Click here and paste (Ctrl+V) to replace"
  }
};

function contarLineas(s) {
  let n = 1;
  let i = -1;
  while ((i = s.indexOf("\n", i + 1)) !== -1) n++;
  return n;
}

function tamano(n) {
  return n >= 1048576 ? (n / 1048576).toFixed(2) + " MB" : (n / 1024).toFixed(1) + " KB";
}

const ICONO_SUBIR = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';
const ICONO_ARCHIVO = '<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';

export function prepararAreaCodigo(area, op = {}) {
  if (!area || area._editor) return area && area._editor;
  const t = op.t || ((k) => k);
  const aviso = op.aviso || (() => {});
  area.spellcheck = false;
  area.setAttribute("autocomplete", "off");
  area.setAttribute("autocorrect", "off");
  area.setAttribute("autocapitalize", "off");
  area.setAttribute("translate", "no");
  area.setAttribute("wrap", "off");
  area.setAttribute("data-gramm", "false");
  area.classList.add("area-rapida");

  const nativo = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value");
  let grande = null;
  let nombreArchivo = "";

  const envoltura = document.createElement("div");
  envoltura.className = "envoltura-codigo";
  area.parentNode.insertBefore(envoltura, area);
  envoltura.appendChild(area);

  const tarjeta = document.createElement("div");
  tarjeta.className = "codigo-grande";
  tarjeta.hidden = true;
  tarjeta.tabIndex = 0;
  envoltura.appendChild(tarjeta);

  const capaSoltar = document.createElement("div");
  capaSoltar.className = "capa-soltar";
  capaSoltar.hidden = true;
  envoltura.appendChild(capaSoltar);

  const chip = document.createElement("span");
  chip.className = "chip-archivo";
  chip.hidden = true;

  const entrada = document.createElement("input");
  entrada.type = "file";
  entrada.accept = ".lua,.luau,.txt,text/plain";
  entrada.hidden = true;
  const botonSubir = document.createElement("button");
  botonSubir.type = "button";
  botonSubir.className = "btn-gris btn-mini-extra btn-subir-archivo";
  botonSubir.addEventListener("click", () => entrada.click());
  entrada.addEventListener("change", () => {
    if (entrada.files && entrada.files[0]) cargarArchivo(entrada.files[0]);
    entrada.value = "";
  });

  let fila = op.fila;
  if (!fila) {
    fila = document.createElement("div");
    fila.className = "fila-subir";
    envoltura.parentNode.insertBefore(fila, envoltura);
  }
  let grupo = document.createElement("span");
  grupo.className = "grupo-subir";
  grupo.append(chip, botonSubir, entrada);
  fila.appendChild(grupo);

  function textos() {
    botonSubir.innerHTML = ICONO_SUBIR + "<span></span>";
    botonSubir.lastChild.textContent = t("edSubir");
    capaSoltar.textContent = t("edSoltar");
    if (nombreArchivo) chip.textContent = t("edCargado") + " " + nombreArchivo;
    if (grande !== null) pintarTarjeta();
  }

  function pintarTarjeta() {
    let lineas = contarLineas(grande);
    let primeras = [];
    let pos = 0;
    for (let i = 0; i < 24 && pos < grande.length; i++) {
      let fin = grande.indexOf("\n", pos);
      if (fin === -1) fin = grande.length;
      let l = grande.slice(pos, Math.min(fin, pos + 160));
      primeras.push(l + (fin - pos > 160 ? " …" : ""));
      pos = fin + 1;
    }
    tarjeta.innerHTML = "";
    let cab = document.createElement("div");
    cab.className = "cg-cab";
    cab.innerHTML = ICONO_ARCHIVO;
    let tit = document.createElement("strong");
    tit.textContent = t("edGrande");
    let datos = document.createElement("span");
    datos.className = "cg-datos";
    datos.textContent = tamano(new Blob([grande]).size) + " · " + lineas.toLocaleString() + " " + t("edLineas");
    cab.append(tit, datos);
    let vista = document.createElement("pre");
    vista.className = "cg-vista";
    vista.textContent = primeras.join("\n");
    let botones = document.createElement("div");
    botones.className = "cg-botones";
    const boton = (clave, accion, clase) => {
      let b = document.createElement("button");
      b.type = "button";
      b.className = clase || "btn-gris btn-mini";
      b.textContent = t(clave);
      b.addEventListener("click", accion);
      botones.appendChild(b);
    };
    boton("edEditar", () => {
      let v = grande;
      grande = null;
      mostrar(false);
      nativo.set.call(area, v);
      area.focus();
    });
    boton("edDescargar", () => {
      let url = URL.createObjectURL(new Blob([grande], { type: "text/plain" }));
      let a = document.createElement("a");
      a.href = url;
      a.download = nombreArchivo || "script.lua";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    });
    boton("edQuitar", () => {
      area.value = "";
      quitarChip();
      area.dispatchEvent(new Event("input", { bubbles: true }));
      area.focus();
    });
    let nota = document.createElement("p");
    nota.className = "nota-mini";
    nota.textContent = t("edNotaGrande") + " " + t("edPegaAqui") + ".";
    tarjeta.append(cab, vista, botones, nota);
  }

  function mostrar(esGrande) {
    tarjeta.hidden = !esGrande;
    area.hidden = esGrande;
  }

  function ponerGrande(v) {
    grande = v;
    nativo.set.call(area, "");
    pintarTarjeta();
    mostrar(true);
  }

  Object.defineProperty(area, "value", {
    configurable: true,
    get() {
      return grande !== null ? grande : nativo.get.call(area);
    },
    set(v) {
      v = v === undefined || v === null ? "" : String(v);
      if (v.length > UMBRAL) ponerGrande(v);
      else {
        grande = null;
        mostrar(false);
        nativo.set.call(area, v);
      }
    }
  });

  function quitarChip() {
    nombreArchivo = "";
    chip.hidden = true;
  }

  function pegarGrande(txt, reemplazar) {
    let actual = reemplazar ? "" : nativo.get.call(area);
    let ini = reemplazar ? 0 : area.selectionStart;
    let fin = reemplazar ? 0 : area.selectionEnd;
    area.value = actual.slice(0, ini) + txt + actual.slice(fin);
    quitarChip();
    area.dispatchEvent(new Event("input", { bubbles: true }));
  }

  area.addEventListener("paste", (e) => {
    let txt = e.clipboardData && e.clipboardData.getData("text/plain");
    if (!txt) return;
    let actual = nativo.get.call(area);
    if (actual.length - (area.selectionEnd - area.selectionStart) + txt.length <= UMBRAL) return;
    e.preventDefault();
    pegarGrande(txt, false);
  });

  tarjeta.addEventListener("paste", (e) => {
    let txt = e.clipboardData && e.clipboardData.getData("text/plain");
    if (!txt) return;
    e.preventDefault();
    pegarGrande(txt, true);
  });

  async function cargarArchivo(archivo) {
    if (!/\.(lua|luau|txt)$/i.test(archivo.name) && !(archivo.type && /^text\//.test(archivo.type))) {
      aviso(t("edTipo"), false);
      return;
    }
    if (archivo.size > MAX_ARCHIVO) {
      aviso(t("edMuyGrande"), false);
      return;
    }
    let txt = await archivo.text();
    if (txt.charCodeAt(0) === 0xfeff) txt = txt.slice(1);
    area.value = txt.replace(/\r\n/g, "\n");
    nombreArchivo = archivo.name.slice(0, 60);
    chip.textContent = t("edCargado") + " " + nombreArchivo;
    chip.hidden = false;
    area.dispatchEvent(new Event("input", { bubbles: true }));
    if (op.alArchivo) op.alArchivo(archivo.name, txt);
  }

  let profundidad = 0;
  envoltura.addEventListener("dragenter", (e) => {
    if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes("Files")) return;
    e.preventDefault();
    profundidad++;
    capaSoltar.hidden = false;
  });
  envoltura.addEventListener("dragover", (e) => {
    if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes("Files")) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  });
  envoltura.addEventListener("dragleave", () => {
    profundidad = Math.max(0, profundidad - 1);
    if (!profundidad) capaSoltar.hidden = true;
  });
  envoltura.addEventListener("drop", (e) => {
    if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
    e.preventDefault();
    profundidad = 0;
    capaSoltar.hidden = true;
    cargarArchivo(e.dataTransfer.files[0]);
  });

  area.addEventListener("input", () => {
    if (nombreArchivo && !nativo.get.call(area) && grande === null) quitarChip();
  });

  textos();
  let api = { textos, cargarArchivo, get esGrande() { return grande !== null; } };
  area._editor = api;
  return api;
}
