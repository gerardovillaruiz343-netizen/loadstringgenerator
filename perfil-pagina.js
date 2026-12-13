import { textosPerfil, escapar, htmlTarjetaPerfil, limpiarUsuario, validarUsuario } from "./perfiles.js?v=4";
import { textosIa, crearBuscador } from "./ia.js?v=1";

const miApi = "https://loadstring-api.gerardovillaruiz343.workers.dev";

let idioma = "es";
try {
  let guardado = localStorage.getItem("loadstring_generator_lang");
  idioma = guardado === "en" || guardado === "es" ? guardado : (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en";
} catch (e) {
  idioma = (navigator.language || "es").toLowerCase().startsWith("es") ? "es" : "en";
}
document.documentElement.lang = idioma;

function t(clave) {
  return (textosPerfil[idioma] && textosPerfil[idioma][clave]) || (textosIa[idioma] && textosIa[idioma][clave]) || textosPerfil.es[clave] || clave;
}

function agarrar(id) {
  return document.getElementById(id);
}

function mostrarError() {
  agarrar("perfilPublico").innerHTML = `
    <p class="perfil-desc">${escapar(t("perfilNoExiste"))}</p>
    <div class="fila-botones"><a class="btn-azul link-externo" href="./">${escapar(t("volverInicio"))}</a></div>
  `;
}

function copiar(texto, boton) {
  let listo = () => {
    let antes = boton.textContent;
    boton.textContent = t("copiado");
    setTimeout(() => (boton.textContent = antes), 1400);
  };
  if (navigator.clipboard) {
    navigator.clipboard.writeText(texto).then(listo).catch(() => {});
  }
}

function pintarScripts(scripts) {
  let bloque = agarrar("bloqueScripts");
  let lista = agarrar("listaPublicos");
  bloque.hidden = false;
  agarrar("tituloScripts").textContent = t("scriptsPublicos");
  agarrar("totalPublicos").textContent = String(scripts.length);

  if (!scripts.length) {
    lista.innerHTML = `<p class="vacio">${escapar(t("sinScriptsPublicos"))}</p>`;
    return;
  }

  lista.innerHTML = scripts.map((s, i) => `
    <div class="tarjeta-script">
      ${s.portada ? `<div class="mini-portada"><img src="${escapar(s.portada)}" alt="${escapar(s.titulo || "")}"></div>` : ""}
      <div class="info-script">
        <div class="fila-titulo-script">
          <strong class="nombre-script">${escapar(s.titulo || s.id)}</strong>
        </div>
        <code class="linea-loadstring">${escapar(s.loadstring || "")}</code>
        <div class="acciones-script">
          <button class="btn-azul btn-mini" type="button" data-i="${i}">${escapar(t("copiar"))}</button>
          <a class="btn-gris btn-mini link-externo" href="${escapar(s.shareUrl || miApi + "/s/" + s.id)}" target="_blank" rel="noopener noreferrer">${escapar(t("compartir"))}</a>
        </div>
      </div>
    </div>
  `).join("");

  lista.addEventListener("click", (e) => {
    let btn = e.target.closest("button[data-i]");
    if (!btn) return;
    let s = scripts[Number(btn.getAttribute("data-i"))];
    if (s && s.loadstring) copiar(s.loadstring, btn);
  });
}

function iniciarBuscador() {
  let entrada = agarrar("cajaBuscarPerfil");
  if (!entrada) return;
  entrada.placeholder = t("buscarPh");
  crearBuscador({ api: miApi, t, entrada, resultados: agarrar("resultadosBuscar"), enlace: (u) => "perfil.html?u=" + encodeURIComponent(u) });
}

iniciarBuscador();

async function cargar() {
  agarrar("estadoCargaPerfil").textContent = t("cargandoPerfil");
  let usuario = limpiarUsuario(new URLSearchParams(window.location.search).get("u"));
  if (!validarUsuario(usuario)) return mostrarError();

  try {
    let resp = await fetch(`${miApi}/api/u/${encodeURIComponent(usuario)}`);
    if (!resp.ok) return mostrarError();
    let datos = await resp.json();
    let perfil = datos.perfil || {};
    document.title = `${perfil.nombre || "@" + perfil.usuario} · LoadstringGenerator`;
    agarrar("perfilPublico").innerHTML = htmlTarjetaPerfil(perfil, { verificado: Boolean(datos.verificado), admin: Boolean(datos.admin) }, t);
    pintarScripts(Array.isArray(datos.scripts) ? datos.scripts : []);
  } catch (e) {
    mostrarError();
  }
}

function prepararCursor() {
  let cursor = agarrar("miCursor");
  if (!cursor || !window.matchMedia("(pointer: fine)").matches) return;
  window.addEventListener("mousemove", (e) => {
    cursor.style.left = e.clientX + "px";
    cursor.style.top = e.clientY + "px";
    cursor.classList.add("visible");
  });
  document.addEventListener("mouseleave", () => cursor.classList.remove("visible"));
  document.addEventListener("mouseover", (e) => {
    cursor.classList.toggle("activo", Boolean(e.target.closest("button, a, input, textarea, select, label, .tarjeta-script")));
  });
  document.addEventListener("mousedown", () => cursor.classList.add("click"));
  document.addEventListener("mouseup", () => cursor.classList.remove("click"));
}

prepararCursor();
cargar();
