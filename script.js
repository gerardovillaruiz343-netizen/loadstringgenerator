import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const datosFirebase = {
  apiKey: "AIzaSyDA_OLkqGAcLTrHHvV5-fYEodteZfrzefY",
  authDomain: "loadstring-generator-9cb6e.firebaseapp.com",
  projectId: "loadstring-generator-9cb6e",
  storageBucket: "loadstring-generator-9cb6e.firebasestorage.app",
  messagingSenderId: "203362926556",
  appId: "1:203362926556:web:7219a0136b055a2ebbd919"
};

const auth = getAuth(initializeApp(datosFirebase));
const google = new GoogleAuthProvider();
const miApi = "https://loadstring-api.gerardovillaruiz343.workers.dev";
const claveLocal = "loadstring_generator_local_v2";

let miCuenta = null;
let dondeEstoy = "generar";
let miLoadstring = "";
let codigoOfuscado = "";
let esPro = false;
let proHasta = 0;
let editandoId = "";
let misScripts = [];
let misLocales = [];

try {
  misLocales = JSON.parse(localStorage.getItem(claveLocal) || "[]");
} catch {
  misLocales = [];
}

function agarrar(idCosa) {
  return document.getElementById(idCosa);
}

function guardarLocal() {
  localStorage.setItem(claveLocal, JSON.stringify(misLocales));
}

function avisar(idCaja, texto, salioBien) {
  let caja = agarrar(idCaja);
  caja.textContent = texto;
  caja.classList.toggle("bien", Boolean(salioBien));
  caja.hidden = false;
  setTimeout(() => {
    caja.hidden = true;
  }, 4000);
}

function copiar(texto, boton) {
  if (!texto) return;
  let span = boton.querySelector("span");
  let textoAntes = span ? span.textContent : boton.textContent;

  function listo() {
    if (span) {
      span.textContent = "Copiado";
    } else {
      boton.textContent = "Copiado";
    }
    setTimeout(() => {
      if (span) {
        span.textContent = textoAntes;
      } else {
        boton.textContent = textoAntes;
      }
    }, 1500);
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(texto).then(listo);
  } else {
    let temp = document.createElement("textarea");
    temp.value = texto;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    listo();
  }
}

function descargarLua(nombre, contenido) {
  if (!contenido) return;
  let limpio = (nombre || "script").replace(/[^a-zA-Z0-9_-]/g, "_");
  let archivo = new Blob([contenido], { type: "text/plain;charset=utf-8" });
  let enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = limpio + ".lua";
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}

function textoTiempoRestante() {
  let falta = proHasta - Date.now();
  if (falta <= 0) return "Plan Gratis";
  let horas = Math.floor(falta / 3600000);
  let mins = Math.floor((falta % 3600000) / 60000);
  return "Pro activo (" + horas + "h " + mins + "m)";
}

function pintarEstadoPro() {
  agarrar("insigniaPro").hidden = !(miCuenta && esPro);
  let mini = agarrar("estadoPlanMini");
  mini.textContent = esPro ? "PRO" : "Gratis";
  mini.classList.toggle("pro", esPro);

  agarrar("textoEstadoPro").textContent = esPro ? textoTiempoRestante() : "Plan Gratis";
  agarrar("btnActivarPro").querySelector("span").textContent = esPro ? "Renovar Pro 24h" : "Desbloquear Pro 24h";
}

function pintarPantalla() {
  agarrar("tabGenerar").classList.toggle("activa", dondeEstoy === "generar");
  agarrar("tabGuardar").classList.toggle("activa", dondeEstoy === "guardar");
  agarrar("tabOfuscar").classList.toggle("activa", dondeEstoy === "ofuscar");
  agarrar("tabPro").classList.toggle("activa", dondeEstoy === "pro");

  agarrar("panelGenerar").hidden = dondeEstoy !== "generar";

  if (dondeEstoy === "generar") {
    agarrar("bloqueLogin").hidden = true;
    agarrar("barraUsuario").hidden = true;
    agarrar("panelGuardar").hidden = true;
    agarrar("panelOfuscar").hidden = true;
    agarrar("panelPro").hidden = true;
    return;
  }

  if (!miCuenta) {
    agarrar("bloqueLogin").hidden = false;
    agarrar("barraUsuario").hidden = true;
    agarrar("panelGuardar").hidden = true;
    agarrar("panelOfuscar").hidden = true;
    agarrar("panelPro").hidden = true;
    return;
  }

  agarrar("bloqueLogin").hidden = true;
  agarrar("barraUsuario").hidden = false;
  agarrar("panelGuardar").hidden = dondeEstoy !== "guardar";
  agarrar("panelOfuscar").hidden = dondeEstoy !== "ofuscar";
  agarrar("panelPro").hidden = dondeEstoy !== "pro";
  pintarEstadoPro();
}

function cambiarTab(cual) {
  dondeEstoy = cual;
  pintarPantalla();
}

agarrar("tabGenerar").addEventListener("click", () => cambiarTab("generar"));
agarrar("tabGuardar").addEventListener("click", () => cambiarTab("guardar"));
agarrar("tabOfuscar").addEventListener("click", () => cambiarTab("ofuscar"));
agarrar("tabPro").addEventListener("click", () => cambiarTab("pro"));

function armarLoadstring() {
  let link = agarrar("cajaLink").value.trim();
  let salida = agarrar("textoResultado");

  if (!link) {
    miLoadstring = "";
    salida.textContent = "Pon un link primero.";
    salida.classList.remove("listo");
    salida.classList.add("mal");
    agarrar("btnCopiarLink").hidden = true;
    agarrar("btnGuardarLink").hidden = true;
    agarrar("cajaLink").focus();
    return;
  }

  miLoadstring = `loadstring(game:HttpGet("${link.replace(/"/g, '\\"')}"))()`;
  salida.textContent = miLoadstring;
  salida.classList.remove("mal");
  salida.classList.add("listo");
  agarrar("btnCopiarLink").hidden = false;
  agarrar("btnGuardarLink").hidden = false;
}

agarrar("btnGenerar").addEventListener("click", armarLoadstring);

agarrar("btnArriba").addEventListener("click", () => {
  cambiarTab("generar");
  if (agarrar("cajaLink").value.trim()) {
    armarLoadstring();
  } else {
    agarrar("cajaLink").focus();
  }
});

agarrar("cajaLink").addEventListener("keydown", (e) => {
  if (e.key === "Enter") armarLoadstring();
});

agarrar("btnCopiarLink").addEventListener("click", function () {
  copiar(miLoadstring, this);
});

agarrar("btnGuardarLink").addEventListener("click", function () {
  if (!miLoadstring) return;
  let nombre = "Loadstring #" + (misLocales.length + 1);
  try {
    nombre = "Loadstring - " + new URL(agarrar("cajaLink").value.trim()).hostname;
  } catch {}
  misLocales.unshift({
    id: "loc_" + Date.now().toString(36),
    titulo: nombre,
    codigo: miLoadstring,
    esLocal: true,
    creadoEn: Date.now()
  });
  guardarLocal();
  pintarLista();
  let span = this.querySelector("span");
  span.textContent = "Guardado";
  setTimeout(() => {
    span.textContent = "Guardar";
  }, 1500);
});

async function entrarGoogle() {
  let boton = agarrar("btnGoogle");
  agarrar("errorLogin").hidden = true;
  boton.disabled = true;

  try {
    await signInWithPopup(auth, google);
  } catch (err) {
    if (err.code === "auth/unauthorized-domain") {
      avisar("errorLogin", "Agrega este dominio en Firebase Authorized domains.", false);
    } else if (err.code === "auth/popup-blocked") {
      avisar("errorLogin", "Permite ventanas emergentes para iniciar sesión.", false);
    } else if (err.code !== "auth/popup-closed-by-user") {
      avisar("errorLogin", "No se pudo entrar con Google.", false);
    }
  } finally {
    boton.disabled = false;
  }
}

agarrar("btnGoogle").addEventListener("click", entrarGoogle);
agarrar("btnSalir").addEventListener("click", () => signOut(auth));

async function jalarDeLaNube() {
  if (!miCuenta) return;
  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/list", {
      headers: { Authorization: "Bearer " + token }
    });
    if (!resp.ok) return;
    let datos = await resp.json();
    esPro = Boolean(datos.esPro);
    proHasta = Number(datos.expiraEn || 0);
    misScripts = Array.isArray(datos.scripts) ? datos.scripts : [];
    pintarEstadoPro();
    pintarLista();
  } catch {}
}

async function pedirCodigoCompleto(cosa) {
  if (cosa.codigo) return cosa.codigo;
  let token = await miCuenta.getIdToken();
  let resp = await fetch(miApi + "/api/script/" + encodeURIComponent(cosa.id), {
    headers: { Authorization: "Bearer " + token }
  });
  let datos = await resp.json();
  if (!resp.ok) throw new Error(datos.error || "No se pudo leer el código.");
  cosa.codigo = datos.code;
  return datos.code;
}

function cancelarEdicion() {
  editandoId = "";
  agarrar("bannerEdicion").hidden = true;
  agarrar("tituloFormGuardar").textContent = "Almacenar Código en la Nube";
  agarrar("grupoAlias").hidden = false;
  agarrar("cajaNombre").value = "";
  agarrar("cajaAlias").value = "";
  agarrar("cajaCodigo").value = "";
  agarrar("checkAntiNav").checked = false;
  agarrar("btnSubir").querySelector("span").textContent = "Guardar código y crear link";
}

agarrar("btnCancelarEdicion").addEventListener("click", cancelarEdicion);

async function cargarParaEditar(cosa, boton) {
  if (!esPro) {
    avisar("avisoGuardar", "Editar sin cambiar el link es del Plan Pro. Actívalo gratis en Plan Pro.", false);
    return;
  }
  boton.disabled = true;
  boton.textContent = "Cargando...";
  try {
    let code = await pedirCodigoCompleto(cosa);
    editandoId = cosa.id;
    agarrar("bannerEdicion").hidden = false;
    agarrar("textoEditando").textContent = "Editando /raw/" + cosa.id;
    agarrar("tituloFormGuardar").textContent = "Editar Script Existente";
    agarrar("grupoAlias").hidden = true;
    agarrar("cajaNombre").value = cosa.titulo || "";
    agarrar("cajaCodigo").value = code;
    agarrar("checkAntiNav").checked = Boolean(cosa.antiNav);
    agarrar("btnSubir").querySelector("span").textContent = "Guardar cambios en el mismo link";
    agarrar("cajaCodigo").focus();
  } catch (err) {
    avisar("avisoGuardar", err.message, false);
  } finally {
    boton.disabled = false;
    boton.textContent = "Editar";
  }
}

async function borrarCosa(cosa, boton) {
  if (cosa.esLocal) {
    misLocales = misLocales.filter((x) => x.id !== cosa.id);
    guardarLocal();
    pintarLista();
    return;
  }
  if (!miCuenta) return;
  boton.disabled = true;
  boton.textContent = "Borrando...";
  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/delete/" + encodeURIComponent(cosa.id), {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token }
    });
    if (!resp.ok) {
      let info = await resp.json().catch(() => ({}));
      throw new Error(info.error || "No se pudo borrar.");
    }
    if (editandoId === cosa.id) cancelarEdicion();
    misScripts = misScripts.filter((x) => x.id !== cosa.id);
    pintarLista();
    avisar("avisoGuardar", "Script borrado del servidor.", true);
  } catch (err) {
    boton.disabled = false;
    boton.textContent = "Eliminar";
    avisar("avisoGuardar", err.message, false);
  }
}

function pintarLista() {
  let caja = agarrar("listaScripts");
  let filtro = (agarrar("cajaBuscar").value || "").trim().toLowerCase();
  let todos = misScripts.concat(misLocales);
  let visibles = todos.filter((x) => {
    if (!filtro) return true;
    let t = (x.titulo || "").toLowerCase();
    let l = (x.loadstring || x.codigo || "").toLowerCase();
    return t.includes(filtro) || l.includes(filtro);
  });

  agarrar("totalScripts").textContent = String(todos.length);
  caja.innerHTML = "";

  if (visibles.length === 0) {
    let vacio = document.createElement("p");
    vacio.className = "vacio";
    vacio.textContent = filtro ? "No hay scripts que coincidan con tu búsqueda." : "Todavía no guardas ningún código.";
    caja.appendChild(vacio);
    return;
  }

  visibles.forEach((cosa) => {
    let tarjeta = document.createElement("div");
    tarjeta.className = "item-script";

    let arriba = document.createElement("div");
    arriba.className = "item-arriba";

    let meta = document.createElement("div");
    meta.className = "item-meta";

    let tit = document.createElement("span");
    tit.className = "item-titulo";
    tit.textContent = cosa.titulo || "Script";
    meta.appendChild(tit);

    if (!cosa.esLocal) {
      let nube = document.createElement("span");
      nube.className = "badge-mini azul";
      nube.textContent = cosa.personalizado ? "Custom" : "Nube";
      meta.appendChild(nube);

      if (cosa.antiNav) {
        let prot = document.createElement("span");
        prot.className = "badge-mini";
        prot.textContent = "Anti-Nav";
        meta.appendChild(prot);
      }

      let stats = document.createElement("span");
      stats.className = "badge-mini";
      stats.textContent = esPro ? (cosa.vistas || 0) + " ejecuciones" : "Stats (Pro)";
      meta.appendChild(stats);
    } else {
      let loc = document.createElement("span");
      loc.className = "badge-mini";
      loc.textContent = "Local";
      meta.appendChild(loc);
    }

    let fec = document.createElement("span");
    fec.className = "item-fecha";
    fec.textContent = cosa.creadoEn ? new Date(cosa.creadoEn).toLocaleDateString("es-ES", { day: "2-digit", month: "short" }) : "";

    arriba.appendChild(meta);
    arriba.appendChild(fec);

    let vista = document.createElement("pre");
    vista.className = "item-codigo";
    vista.textContent = cosa.loadstring || cosa.codigo || "";

    let fila = document.createElement("div");
    fila.className = "fila-botones";

    if (cosa.loadstring) {
      let bLoad = document.createElement("button");
      bLoad.type = "button";
      bLoad.className = "btn-azul btn-mini";
      bLoad.textContent = "Loadstring";
      bLoad.addEventListener("click", () => copiar(cosa.loadstring, bLoad));
      fila.appendChild(bLoad);

      let bCod = document.createElement("button");
      bCod.type = "button";
      bCod.className = "btn-gris";
      bCod.textContent = "Código";
      bCod.addEventListener("click", async () => {
        try {
          let code = await pedirCodigoCompleto(cosa);
          copiar(code, bCod);
        } catch (err) {
          avisar("avisoGuardar", err.message, false);
        }
      });
      fila.appendChild(bCod);

      let bEdit = document.createElement("button");
      bEdit.type = "button";
      bEdit.className = "btn-gris";
      bEdit.textContent = "Editar";
      bEdit.addEventListener("click", () => cargarParaEditar(cosa, bEdit));
      fila.appendChild(bEdit);

      let bLua = document.createElement("button");
      bLua.type = "button";
      bLua.className = "btn-gris";
      bLua.textContent = ".lua";
      bLua.addEventListener("click", async () => {
        try {
          let code = await pedirCodigoCompleto(cosa);
          descargarLua(cosa.titulo, code);
        } catch (err) {
          avisar("avisoGuardar", err.message, false);
        }
      });
      fila.appendChild(bLua);
    } else {
      let bCop = document.createElement("button");
      bCop.type = "button";
      bCop.className = "btn-azul btn-mini";
      bCop.textContent = "Copiar";
      bCop.addEventListener("click", () => copiar(cosa.codigo, bCop));
      fila.appendChild(bCop);

      let bLua = document.createElement("button");
      bLua.type = "button";
      bLua.className = "btn-gris";
      bLua.textContent = ".lua";
      bLua.addEventListener("click", () => descargarLua(cosa.titulo, cosa.codigo));
      fila.appendChild(bLua);
    }

    let bBorrar = document.createElement("button");
    bBorrar.type = "button";
    bBorrar.className = "btn-rojo";
    bBorrar.textContent = "Eliminar";
    bBorrar.addEventListener("click", () => borrarCosa(cosa, bBorrar));
    fila.appendChild(bBorrar);

    tarjeta.appendChild(arriba);
    tarjeta.appendChild(vista);
    tarjeta.appendChild(fila);
    caja.appendChild(tarjeta);
  });
}

agarrar("cajaBuscar").addEventListener("input", pintarLista);

async function subirOEditar() {
  if (!miCuenta) {
    avisar("avisoGuardar", "Inicia sesión con Google primero.", false);
    return;
  }

  let titulo = agarrar("cajaNombre").value.trim();
  let alias = agarrar("cajaAlias").value.trim();
  let codigo = agarrar("cajaCodigo").value.trim();
  let antiNav = agarrar("checkAntiNav").checked;

  if (!titulo || !codigo) {
    avisar("avisoGuardar", "Ponle un nombre y pega el código.", false);
    return;
  }

  let boton = agarrar("btnSubir");
  let textoAntes = boton.querySelector("span").textContent;
  boton.disabled = true;
  boton.querySelector("span").textContent = editandoId ? "Actualizando..." : "Subiendo...";

  try {
    let token = await miCuenta.getIdToken();
    let urlFinal = editandoId ? miApi + "/api/update/" + encodeURIComponent(editandoId) : miApi + "/api/save";
    let metodo = editandoId ? "PUT" : "POST";

    let resp = await fetch(urlFinal, {
      method: metodo,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({ title: titulo, code: codigo, alias, antiNav })
    });

    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(datos.error || "No se pudo guardar.");

    if (editandoId) {
      misScripts = misScripts.map((x) => (x.id === editandoId ? { ...x, titulo, antiNav, codigo } : x));
      cancelarEdicion();
      pintarLista();
      avisar("avisoGuardar", "Script actualizado sin cambiar el link.", true);
    } else {
      let itemNuevo = { ...datos.item, codigo };
      misScripts.unshift(itemNuevo);
      agarrar("cajaNombre").value = "";
      agarrar("cajaAlias").value = "";
      agarrar("cajaCodigo").value = "";
      agarrar("checkAntiNav").checked = false;
      pintarLista();
      avisar("avisoGuardar", "Link raw creado y sincronizado en la nube.", true);
    }
  } catch (err) {
    avisar("avisoGuardar", err.message || "Error de conexión.", false);
  } finally {
    boton.disabled = false;
    boton.querySelector("span").textContent = editandoId ? "Guardar cambios en el mismo link" : textoAntes;
  }
}

agarrar("btnSubir").addEventListener("click", subirOEditar);

async function pedirPro() {
  if (!miCuenta) return;
  let boton = agarrar("btnActivarPro");
  boton.disabled = true;
  boton.querySelector("span").textContent = "Preparando enlace...";
  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/pro/iniciar", {
      method: "POST",
      headers: { Authorization: "Bearer " + token }
    });
    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(datos.error || "No se pudo iniciar el desbloqueo.");
    window.location.href = datos.url;
  } catch (err) {
    avisar("avisoPro", err.message, false);
    boton.disabled = false;
    pintarEstadoPro();
  }
}

async function canjearProSiVuelve() {
  let params = new URLSearchParams(window.location.search);
  if (!params.has("desbloquear") || !miCuenta) return;

  cambiarTab("pro");
  avisar("avisoPro", "Esperando confirmación del servidor de LootLabs...", true);

  try {
    let token = await miCuenta.getIdToken();
    for (let intento = 0; intento < 4; intento++) {
      let resp = await fetch(miApi + "/api/pro/canjear", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + token
        },
        body: "{}"
      });
      let datos = await resp.json().catch(() => ({}));

      if (resp.status === 200 && datos.esPro) {
        esPro = true;
        proHasta = Number(datos.expiraEn || 0);
        window.history.replaceState({}, "", window.location.pathname);
        pintarEstadoPro();
        await jalarDeLaNube();
        avisar("avisoPro", "Plan Pro activado por 24 horas.", true);
        return;
      }

      if (resp.status === 202 || datos.esperando) {
        if (intento < 3) {
          await new Promise((r) => setTimeout(r, 2500));
          continue;
        }
        throw new Error(datos.error || "LootLabs no confirmó que completaste el enlace.");
      }

      throw new Error(datos.error || "No se pudo activar el Plan Pro.");
    }
  } catch (err) {
    window.history.replaceState({}, "", window.location.pathname);
    avisar("avisoPro", err.message, false);
  }
}

agarrar("btnActivarPro").addEventListener("click", pedirPro);

agarrar("selectNivel").addEventListener("change", () => {
  agarrar("grupoFecha").hidden = agarrar("selectNivel").value !== "3";
});

function nombreLoco(usados) {
  let letras = "Il1O0_";
  let nombre = "";
  do {
    nombre = "_";
    for (let i = 0; i < 8; i++) {
      nombre += letras[Math.floor(Math.random() * letras.length)];
    }
  } while (usados.has(nombre));
  usados.add(nombre);
  return nombre;
}

function envolverCapa(codigo, conSenuelos) {
  let bytes = new TextEncoder().encode(codigo);
  let llaves = [];
  for (let i = 0; i < 14; i++) {
    llaves.push(Math.floor(Math.random() * 210) + 20);
  }
  let salto = Math.floor(Math.random() * 180) + 19;

  let bloque = "";
  for (let i = 0; i < bytes.length; i++) {
    let k = llaves[i % llaves.length];
    let paso = ((i % 251) * salto) % 256;
    let cifrado = (bytes[i] + k + paso) % 256;
    bloque += "\\" + String(cifrado).padStart(3, "0");
  }

  let claveTexto = "";
  for (let i = 0; i < llaves.length; i++) {
    claveTexto += "\\" + String(llaves[i]).padStart(3, "0");
  }

  let usados = new Set();
  let v = [];
  for (let i = 0; i < 13; i++) {
    v.push(nombreLoco(usados));
  }

  let trampa = "";
  if (conSenuelos) {
    let a = Math.floor(Math.random() * 80) + 11;
    let b = Math.floor(Math.random() * 70) + 13;
    let c = Math.floor(Math.random() * 19) + 7;
    trampa = "local " + v[11] + "=(" + a + "*" + b + ")%" + c + ";if " + v[11] + "==" + (c + 5) + " then return nil end;local " + v[12] + '="' + nombreLoco(usados) + '";';
  }

  return (
    "return(function(" + v[0] + "," + v[1] + "," + v[2] + ")" +
    trampa +
    "local " + v[3] + "," + v[4] + "," + v[5] + "," + v[6] + "=string.byte,string.char,table.concat,loadstring or load;" +
    "local " + v[7] + "," + v[8] + "={},#" + v[1] + ";" +
    "for " + v[9] + "=1,#" + v[0] + " do " +
    v[7] + "[" + v[9] + "]=" + v[4] + "((" + v[3] + "(" + v[0] + "," + v[9] + ")-" +
    v[3] + "(" + v[1] + ",((" + v[9] + "-1)%" + v[8] + ")+1)-((((" + v[9] + "-1)%251)*" + v[2] + ")%256)+512)%256)" +
    "end;" +
    "local " + v[10] + "=" + v[6] + "(" + v[5] + "(" + v[7] + "));" +
    "if " + v[10] + " then return " + v[10] + "()end end)" +
    '("' + bloque + '","' + claveTexto + '",' + salto + ")"
  );
}

function ofuscarTodo() {
  if (!miCuenta) {
    avisar("avisoOfuscar", "Inicia sesión con Google primero.", false);
    return;
  }

  let nivel = agarrar("selectNivel").value;
  let original = agarrar("cajaOriginal").value.trim();
  let salida = agarrar("textoOfuscado");

  if (!original) {
    codigoOfuscado = "";
    salida.textContent = "Pega código Lua/Luau primero.";
    salida.classList.remove("listo");
    salida.classList.add("mal");
    agarrar("btnCopiarOfuscado").hidden = true;
    agarrar("btnEnviarGuardar").hidden = true;
    agarrar("btnBajarOfuscado").hidden = true;
    return;
  }

  if ((nivel === "2" || nivel === "3") && !esPro) {
    avisar("avisoOfuscar", "Los niveles 2 y 3 son del Plan Pro. Desbloquéalo gratis en la pestaña Plan Pro.", false);
    return;
  }

  let base = original;
  if (nivel === "3") {
    let fecha = agarrar("cajaFecha").value;
    if (!fecha) {
      avisar("avisoOfuscar", "Elige una fecha de expiración para el Nivel 3.", false);
      return;
    }
    let limite = Math.floor(new Date(fecha + "T23:59:59Z").getTime() / 1000);
    base = 'if os and os.time and os.time()>' + limite + ' then error("Este script ha expirado.") return end\n' + original;
  }

  if (nivel === "1") {
    codigoOfuscado = envolverCapa(base, false);
  } else {
    codigoOfuscado = envolverCapa(envolverCapa(base, true), true);
  }

  salida.textContent = codigoOfuscado;
  salida.classList.remove("mal");
  salida.classList.add("listo");
  agarrar("btnCopiarOfuscado").hidden = false;
  agarrar("btnEnviarGuardar").hidden = false;
  agarrar("btnBajarOfuscado").hidden = false;
  avisar("avisoOfuscar", "Código ofuscado (Nivel " + nivel + ") listo.", true);
}

agarrar("btnOfuscar").addEventListener("click", ofuscarTodo);

agarrar("btnCopiarOfuscado").addEventListener("click", function () {
  copiar(codigoOfuscado, this);
});

agarrar("btnBajarOfuscado").addEventListener("click", () => {
  descargarLua("ofuscado_" + Date.now().toString().slice(-4), codigoOfuscado);
});

agarrar("btnEnviarGuardar").addEventListener("click", () => {
  if (!codigoOfuscado) return;
  cancelarEdicion();
  agarrar("cajaCodigo").value = codigoOfuscado;
  agarrar("cajaNombre").value = "Ofuscado_" + Date.now().toString().slice(-4);
  cambiarTab("guardar");
  agarrar("cajaNombre").focus();
});

function abrirLegal(tipo) {
  let mapa = {
    privacy: ["Política de Privacidad", "privacyTemplate"],
    terms: ["Términos de Uso", "termsTemplate"],
    abuse: ["Reportar Abuso / DMCA", "abuseTemplate"]
  };
  let info = mapa[tipo];
  if (!info) return;
  agarrar("tituloModal").textContent = info[0];
  agarrar("cuerpoModal").innerHTML = "";
  agarrar("cuerpoModal").appendChild(agarrar(info[1]).content.cloneNode(true));
  agarrar("ventanaLegal").hidden = false;
}

document.querySelectorAll("[data-modal]").forEach((boton) => {
  boton.addEventListener("click", () => abrirLegal(boton.dataset.modal));
});

agarrar("btnCerrarModal").addEventListener("click", () => {
  agarrar("ventanaLegal").hidden = true;
});

agarrar("ventanaLegal").addEventListener("click", (e) => {
  if (e.target === agarrar("ventanaLegal")) agarrar("ventanaLegal").hidden = true;
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !agarrar("ventanaLegal").hidden) agarrar("ventanaLegal").hidden = true;
});

function ponerCursor() {
  let bolita = agarrar("miCursor");
  if (!bolita) return;

  document.addEventListener("mousemove", (e) => {
    let mitad = bolita.offsetWidth / 2;
    bolita.style.transform = "translate3d(" + (e.clientX - mitad) + "px," + (e.clientY - mitad) + "px,0)";
    bolita.classList.add("visible");
    let tocado = e.target && e.target.closest("button, a, input, textarea, select, label");
    bolita.classList.toggle("encima", Boolean(tocado));
  });

  document.addEventListener("mousedown", () => bolita.classList.add("clic"));
  document.addEventListener("mouseup", () => bolita.classList.remove("clic"));
  document.addEventListener("mouseleave", () => bolita.classList.remove("visible"));
}

onAuthStateChanged(auth, async (u) => {
  miCuenta = u;
  if (u) {
    agarrar("nombreUsuario").textContent = u.displayName || "Usuario";
    agarrar("correoUsuario").textContent = u.email || "";
    if (u.photoURL) {
      agarrar("fotoUsuario").src = u.photoURL;
      agarrar("fotoUsuario").hidden = false;
    } else {
      agarrar("fotoUsuario").hidden = true;
    }
    pintarPantalla();
    await jalarDeLaNube();
    await canjearProSiVuelve();
  } else {
    esPro = false;
    proHasta = 0;
    misScripts = [];
    cancelarEdicion();
    pintarPantalla();
    pintarLista();
  }
});

ponerCursor();
pintarLista();
pintarPantalla();
function quitarCarga() {
  let pantalla = agarrar("pantallaCarga");
  if (!pantalla || pantalla.classList.contains("chau")) return;
  pantalla.classList.add("chau");
  setTimeout(() => {
    pantalla.remove();
  }, 450);
}

if (document.readyState === "complete") {
  setTimeout(quitarCarga, 700);
} else {
  window.addEventListener("load", () => {
    setTimeout(quitarCarga, 8000);
  });
}

setTimeout(quitarCarga, 3500);