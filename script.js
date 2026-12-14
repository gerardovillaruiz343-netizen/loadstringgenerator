import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { seguirCursor, iniciarPersonaje3D } from "./personaje.js?v=1";
import {
  correoAdmin,
  redesSociales,
  textosPerfil,
  insigniaSvg,
  insigniaAdminSvg,
  esPermanente,
  escapar,
  validarUsuario,
  limpiarUsuario,
  validarVideo,
  normalizarAvatar,
  enlaceRed,
  htmlTarjetaPerfil,
  diasRestantes,
  enviarCorreoVerificacion
} from "./perfiles.js?v=4";
import { textosKs, crearKeySystem } from "./keysystem.js?v=5";
import { textosIa, crearPanelIa, crearBuscador } from "./ia.js?v=2";
import { textosEditor, prepararAreaCodigo } from "./editor-codigo.js?v=1";
import { crearVistaRoblox } from "./vista/vista-roblox.js?v=4";

const firebaseConfig = {
  apiKey: "AIzaSyDA_OLkqGAcLTrHHvV5-fYEodteZfrzefY",
  authDomain: "loadstring-generator-9cb6e.firebaseapp.com",
  projectId: "loadstring-generator-9cb6e",
  storageBucket: "loadstring-generator-9cb6e.firebasestorage.app",
  messagingSenderId: "203362926556",
  appId: "1:203362926556:web:7219a0136b055a2ebbd919"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const miApi = "https://loadstring-api.gerardovillaruiz343.workers.dev";
const claveLocal = "loadstring_generator_local_v2";
const claveIdioma = "loadstring_generator_lang";

let miCuenta = null;
let esPro = false;
let proHasta = 0;
let misScripts = [];
let tabActual = "generar";
let editandoId = null;
let idioma = detectarIdioma();
let miPerfil = null;
let miVerif = { verificadoHasta: 0, solicitud: null };
let proPorVerif = false;
let miAdmin = false;

const textos = {
  es: {
    entrar: "Entrar",
    cargando: "Cargando...",
    btnArriba: "Generar loadstring",
    tabGenerar: "Generar",
    tabGuardar: "Guardar",
    tabOfuscar: "Ofuscar",
    tabKey: "Key System",
    tabPro: "Plan Pro",
    titGenerar: "Generar Loadstring",
    subGenerar: "Pega un enlace raw para convertirlo en un comando listo para ejecutar.",
    lblLink: "Enlace del script",
    btnGenerar: "Generar loadstring",
    resVacio: "Aquí aparecerá tu loadstring generado...",
    guardar: "Guardar",
    copiar: "Copiar",
    copiado: "¡Copiado!",
    guardadoLocal: "Guardado",
    titKey: "Key System",
    subKey: "Crea proyectos, reparte llaves validadas en el servidor y monetiza tus scripts.",
    lblKeyEstilo: "Librería oficial para el Key System (no modifica tu script)",
    optKeyFluent: "Fluent (Oficial - dawid-scripts)",
    optKeyWindui: "WindUI (Oficial - Footagesus)",
    optKeyLinoria: "LinoriaLib (Oficial - violin-suzutsuki)",
    optKeyRayfield: "Rayfield (Oficial - Sirius)",
    lblKeyTitulo: "Nombre de tu Hub / Script",
    phKeyTitulo: "Ej: MiHub VIP",
    lblKeyLink: "Enlace para conseguir la Key (LootLabs, Discord, etc.)",
    lblKeyValor: "Llave válida",
    phKeyValor: "Ej: VIP-2026-KEY",
    lblKeyScript: "Código o Loadstring a ejecutar si la llave es correcta",
    btnGenerarKey: "Generar plantilla Key System",
    keyVacio: "Aquí aparecerá tu script con Key System...",
    enviarOfuscar: "Enviar a Ofuscar",
    titLogin: "Inicia sesión para continuar",
    subLogin: "Necesitas una cuenta de Google para sincronizar scripts en la nube, ofuscar código y activar el Plan Pro.",
    btnGoogle: "Iniciar sesión con Google",
    legalPre: "Al continuar aceptas los",
    terminos: "Términos de Uso",
    legalY: "y la",
    privacidad: "Política de Privacidad",
    salir: "Salir",
    titGuardar: "Almacenar Código en la Nube",
    titEditar: "Editar Script Existente",
    subGuardar: "Tus scripts se sincronizan en cualquier dispositivo y generan página pública con portada.",
    cancelar: "Cancelar",
    lblNombre: "Nombre del script",
    phNombre: "Ej: MiScriptV1",
    lblAlias: "Enlace personalizado (/raw/tu-nombre)",
    phAlias: "mi-script-vip (opcional)",
    lblPortada: "Portada del script o juego (Imgur, opcional)",
    verTutorialImgur: "¿Cómo subir a Imgur?",
    tutImgurTit: "Tutorial rápido para subir tu portada con Imgur",
    abrirImgur: "Abrir Imgur",
    pasoImgur1: "Pulsa Abrir Imgur y sube la portada de tu script o una captura del juego de Roblox.",
    pasoImgur2: "Cuando termine de subir, mantén presionada la imagen (en celular) o haz clic derecho (en PC) y elige Copiar dirección de imagen.",
    pasoImgur3: "Verifica que el link empiece con https://i.imgur.com/ y termine en .png, .jpg o .webp, y pégalo en la caja de arriba.",
    lblCodigo: "Código Lua / Luau",
    minificar: "Minificar Lua",
    phCodigo: "Pega tu código aquí...",
    lblAntiNav: "Protección anti-navegador (bloquea Chrome/Edge en /raw/)",
    btnSubir: "Guardar código y crear link",
    btnGuardarCambios: "Guardar cambios",
    tusCodigos: "Tus códigos",
    phBuscar: "Buscar por nombre o link...",
    titOfuscar: "Ofuscar Código",
    subOfuscar: "Elige el nivel de protección; el script resultante se ejecuta igual que el original.",
    lblNivel: "Nivel de ofuscación",
    optN1: "Nivel 1 - Rápido (Gratis)",
    optN2: "Nivel 2 - Doble capa + señuelos (Pro)",
    optN3: "Nivel 3 - Multinivel + expiración por fecha (Pro)",
    lblFecha: "Fecha límite del script",
    lblPlaceId: "Bloquear a un juego específico (PlaceId opcional)",
    phPlaceId: "Ej: 2753915549 (dejar vacío para cualquier juego)",
    lblOriginal: "Código original",
    btnOfuscar: "Ofuscar código",
    ofuVacio: "Aquí aparecerá tu código ofuscado...",
    crearLinkRaw: "Crear link raw",
    titPro: "Plan Pro (24 Horas Gratis)",
    subPro: "Completa un enlace rápido en LootLabs para desbloquear todas las funciones Pro por 24 horas.",
    avisoAdblock: "Desactiva tu bloqueador de anuncios (AdBlock, Brave Shields o DNS privado) antes de continuar o la página de LootLabs cargará en blanco.",
    estadoActual: "Estado actual",
    btnDesbloquearPro: "Desbloquear Pro 24h",
    renovarPro: "Renovar Pro +24h",
    thFuncion: "Función",
    thGratis: "Gratis",
    fScripts: "Scripts en la nube",
    gScripts: "Hasta 10",
    pScripts: "Ilimitados",
    fPeso: "Tamaño máximo por script",
    pPeso: "Sin límite",
    fIa: "Conectar IA (crear/ofuscar/editar)",
    fEditar: "Editar sin cambiar link",
    no: "No",
    si: "Sí",
    fPausar: "Activar / Pausar script",
    fCustom: "Link personalizado /raw/",
    fAntiNav: "Protección anti-navegador",
    fStats: "Estadísticas de ejecuciones",
    fOfu: "Ofuscador Nivel 2/3 + PlaceId",
    gOfu: "Solo Nivel 1",
    pOfu: "Todos + PlaceId",
    abuso: "Reportar Abuso / DMCA",
    notaPie: "LoadstringGenerator es una herramienta independiente para alojar, formatear y ofuscar scripts Lua/Luau. No está afiliada, asociada ni respaldada por Roblox Corporation.",
    planGratis: "Plan Gratis",
    planGratisMini: "Gratis",
    planProActivo: "Plan Pro Activo",
    esperandoLoot: "Activando Plan Pro...",
    proActivado: "¡Plan Pro activado por 24 horas!",
    abriendoLoot: "Abriendo LootLabs...",
    linkInvalido: "Pega un enlace válido que empiece con http:// o https://",
    pegaCodigo: "Escribe o pega código Lua antes de continuar.",
    subiendo: "Subiendo script...",
    guardandoCambios: "Guardando cambios...",
    subidoOk: "Script guardado y listo para usar.",
    actualizadoOk: "Script actualizado sin cambiar el link.",
    editandoEnlace: "Editando enlace: /raw/",
    sinScripts: "Todavía no tienes scripts guardados en la nube.",
    sinResultados: "No se encontraron scripts con esa búsqueda.",
    soloProEditar: "Editar sin cambiar el link requiere Plan Pro.",
    soloProPausar: "Pausar o activar scripts requiere Plan Pro.",
    soloProAlias: "Los enlaces personalizados son solo para Plan Pro.",
    soloProAntiNav: "La protección anti-navegador es solo para Plan Pro.",
    soloProNivel: "Los niveles 2 y 3 son exclusivos del Plan Pro.",
    soloProPlaceId: "El bloqueo por PlaceId es exclusivo del Plan Pro.",
    fechaRequerida: "Elige una fecha límite válida para el Nivel 3.",
    placeIdInvalido: "El PlaceId debe contener solo números.",
    minificadoOk: "Código minificado correctamente.",
    ofuListo: "Código ofuscado correctamente.",
    keyFaltanDatos: "Completa la llave válida y el código/loadstring a ejecutar.",
    keyGeneradaOk: "Plantilla Key System generada correctamente.",
    confirmarBorrar: "¿Seguro que deseas eliminar este script permanentemente?",
    pausado: "Pausado",
    activo: "Activo",
    pausar: "Pausar",
    activar: "Activar",
    editar: "Editar",
    borrar: "Borrar",
    compartir: "Página",
    ejecuciones: "ejecuciones",
    cargandoScript: "Cargando script...",
    errorPortada: "Usa un enlace directo de Imgur (https://i.imgur.com/...).",
    legalPrivacyTit: "Política de Privacidad",
    legalPrivacyHtml: "<p>LoadstringGenerator utiliza Firebase Authentication (Google Sign-In) únicamente para identificar tu cuenta y asociar tus scripts almacenados en Cloudflare Workers KV.</p><p>No vendemos ni compartimos tu correo electrónico con terceros. Puedes eliminar cualquiera de tus scripts en cualquier momento desde la pestaña Guardar.</p>",
    legalTermsTit: "Términos de Uso",
    legalTermsHtml: "<p>LoadstringGenerator es una herramienta independiente para alojar, formatear, ofuscar código Lua/Luau y generar interfaces de verificación de llaves.</p><p>Eres responsable del contenido que alojes. Queda prohibido subir malware, enlaces de phishing o contenido ilegal. Nos reservamos el derecho de suspender o eliminar scripts que incumplan estas normas.</p>",
    legalAbuseTit: "Reportar Abuso / DMCA",
    legalAbuseHtml: "<p>Si detectas un script alojado que infringe derechos de autor o contiene material abusivo, envía el enlace exacto (<code>/raw/...</code> o <code>/s/...</code>) junto con el motivo del reporte al administrador del sitio para su revisión y retiro inmediato.</p>"
  },
  en: {
    entrar: "Enter",
    cargando: "Loading...",
    btnArriba: "Generate loadstring",
    tabGenerar: "Generate",
    tabGuardar: "Save",
    tabOfuscar: "Obfuscate",
    tabKey: "Key System",
    tabPro: "Pro Plan",
    titGenerar: "Generate Loadstring",
    subGenerar: "Paste a raw link to convert it into a ready-to-run command.",
    lblLink: "Script link",
    btnGenerar: "Generate loadstring",
    resVacio: "Your generated loadstring will appear here...",
    guardar: "Save",
    copiar: "Copy",
    copiado: "Copied!",
    guardadoLocal: "Saved",
    titKey: "Key System",
    subKey: "Create projects, hand out server-validated keys and monetize your scripts.",
    lblKeyEstilo: "Official UI library for Key System (does not modify your script)",
    optKeyFluent: "Fluent (Official - dawid-scripts)",
    optKeyWindui: "WindUI (Official - Footagesus)",
    optKeyLinoria: "LinoriaLib (Official - violin-suzutsuki)",
    optKeyRayfield: "Rayfield (Official - Sirius)",
    lblKeyTitulo: "Your Hub / Script Name",
    phKeyTitulo: "Ex: MyHub VIP",
    lblKeyLink: "Link to get the Key (LootLabs, Discord, etc.)",
    lblKeyValor: "Valid Key",
    phKeyValor: "Ex: VIP-2026-KEY",
    lblKeyScript: "Code or Loadstring to execute when key is valid",
    btnGenerarKey: "Generate Key System template",
    keyVacio: "Your Key System script will appear here...",
    enviarOfuscar: "Send to Obfuscator",
    titLogin: "Sign in to continue",
    subLogin: "You need a Google account to sync scripts in the cloud, obfuscate code, and unlock the Pro Plan.",
    btnGoogle: "Sign in with Google",
    legalPre: "By continuing you accept the",
    terminos: "Terms of Use",
    legalY: "and",
    privacidad: "Privacy Policy",
    salir: "Sign out",
    titGuardar: "Store Code in the Cloud",
    titEditar: "Edit Existing Script",
    subGuardar: "Your scripts sync across devices and generate a public share page with cover.",
    cancelar: "Cancel",
    lblNombre: "Script name",
    phNombre: "Ex: MyScriptV1",
    lblAlias: "Custom link (/raw/your-name)",
    phAlias: "my-vip-script (optional)",
    lblPortada: "Script or game cover (Imgur, optional)",
    verTutorialImgur: "How to upload to Imgur?",
    tutImgurTit: "Quick tutorial to upload your cover on Imgur",
    abrirImgur: "Open Imgur",
    pasoImgur1: "Click Open Imgur and upload your script cover or Roblox game screenshot.",
    pasoImgur2: "Once uploaded, long-press the image (mobile) or right-click (PC) and choose Copy image address.",
    pasoImgur3: "Make sure the link starts with https://i.imgur.com/ and ends in .png, .jpg or .webp, then paste it above.",
    lblCodigo: "Lua / Luau Code",
    minificar: "Minify Lua",
    phCodigo: "Paste your code here...",
    lblAntiNav: "Anti-browser protection (blocks Chrome/Edge on /raw/)",
    btnSubir: "Save code & create link",
    btnGuardarCambios: "Save changes",
    tusCodigos: "Your scripts",
    phBuscar: "Search by name or link...",
    titOfuscar: "Obfuscate Code",
    subOfuscar: "Choose the protection level; the resulting script runs just like the original.",
    lblNivel: "Obfuscation level",
    optN1: "Level 1 - Fast (Free)",
    optN2: "Level 2 - Double layer + decoys (Pro)",
    optN3: "Level 3 - Multi-layer + expiration date (Pro)",
    lblFecha: "Script expiration date",
    lblPlaceId: "Lock to a specific game (optional PlaceId)",
    phPlaceId: "Ex: 2753915549 (leave empty for any game)",
    lblOriginal: "Original code",
    btnOfuscar: "Obfuscate code",
    ofuVacio: "Your obfuscated code will appear here...",
    crearLinkRaw: "Create raw link",
    titPro: "Pro Plan (24 Hours Free)",
    subPro: "Complete a quick LootLabs link to unlock all Pro features for 24 hours.",
    avisoAdblock: "Disable your ad blocker (AdBlock, Brave Shields, or private DNS) before continuing or the LootLabs page will load blank.",
    estadoActual: "Current status",
    btnDesbloquearPro: "Unlock Pro 24h",
    renovarPro: "Renew Pro +24h",
    thFuncion: "Feature",
    thGratis: "Free",
    fScripts: "Cloud scripts",
    gScripts: "Up to 10",
    pScripts: "Unlimited",
    fPeso: "Max size per script",
    pPeso: "No limit",
    fIa: "Connect AI (create/obfuscate/edit)",
    fEditar: "Edit without changing link",
    no: "No",
    si: "Yes",
    fPausar: "Enable / Pause script",
    fCustom: "Custom /raw/ link",
    fAntiNav: "Anti-browser protection",
    fStats: "Execution stats",
    fOfu: "Obfuscator Level 2/3 + PlaceId",
    gOfu: "Level 1 only",
    pOfu: "All + PlaceId",
    abuso: "Report Abuse / DMCA",
    notaPie: "LoadstringGenerator is an independent tool for hosting, formatting, and obfuscating Lua/Luau scripts. It is not affiliated with, associated with, or endorsed by Roblox Corporation.",
    planGratis: "Free Plan",
    planGratisMini: "Free",
    planProActivo: "Pro Plan Active",
    esperandoLoot: "Activating Pro Plan...",
    proActivado: "Pro Plan activated for 24 hours!",
    abriendoLoot: "Opening LootLabs...",
    linkInvalido: "Paste a valid link starting with http:// or https://",
    pegaCodigo: "Write or paste Lua code before continuing.",
    subiendo: "Uploading script...",
    guardandoCambios: "Saving changes...",
    subidoOk: "Script saved and ready to use.",
    actualizadoOk: "Script updated without changing the link.",
    editandoEnlace: "Editing link: /raw/",
    sinScripts: "You don't have any cloud scripts saved yet.",
    sinResultados: "No scripts matched your search.",
    soloProEditar: "Editing without changing the link requires Pro Plan.",
    soloProPausar: "Pausing or activating scripts requires Pro Plan.",
    soloProAlias: "Custom links are exclusive to Pro Plan.",
    soloProAntiNav: "Anti-browser protection is exclusive to Pro Plan.",
    soloProNivel: "Levels 2 and 3 are exclusive to Pro Plan.",
    soloProPlaceId: "PlaceId lock is exclusive to Pro Plan.",
    fechaRequerida: "Pick a valid expiration date for Level 3.",
    placeIdInvalido: "PlaceId must contain numbers only.",
    minificadoOk: "Code minified successfully.",
    ofuListo: "Code obfuscated successfully.",
    keyFaltanDatos: "Fill in the valid key and the code/loadstring to execute.",
    keyGeneradaOk: "Key System template generated successfully.",
    confirmarBorrar: "Are you sure you want to permanently delete this script?",
    pausado: "Paused",
    activo: "Active",
    pausar: "Pause",
    activar: "Enable",
    editar: "Edit",
    borrar: "Delete",
    compartir: "Page",
    ejecuciones: "runs",
    cargandoScript: "Loading script...",
    errorPortada: "Use a direct Imgur link (https://i.imgur.com/...).",
    legalPrivacyTit: "Privacy Policy",
    legalPrivacyHtml: "<p>LoadstringGenerator uses Firebase Authentication (Google Sign-In) solely to identify your account and link your scripts stored in Cloudflare Workers KV.</p><p>We do not sell or share your email address with third parties. You can delete any of your scripts at any time from the Save tab.</p>",
    legalTermsTit: "Terms of Use",
    legalTermsHtml: "<p>LoadstringGenerator is an independent tool for hosting, formatting, obfuscating Lua/Luau code, and generating key verification UIs.</p><p>You are responsible for the content you host. Uploading malware, phishing links, or illegal content is prohibited. We reserve the right to suspend or remove scripts that violate these rules.</p>",
    legalAbuseTit: "Report Abuse / DMCA",
    legalAbuseHtml: "<p>If you find a hosted script that infringes copyright or contains abusive material, send the exact link (<code>/raw/...</code> or <code>/s/...</code>) along with the reason to the site administrator for review and immediate removal.</p>"
  }
};

const textosVista = {
  es: { vistaTit: "Vista previa en Roblox", vistaSub: "Mira tu UI, botones, toggles y funciones como se verán en el juego", chipNuevo: "NUEVO" },
  en: { vistaTit: "Roblox preview", vistaSub: "See your UI, buttons, toggles and functions as they'll look in game", chipNuevo: "NEW" }
};
["es", "en"].forEach((l) => {
  textos[l] = Object.assign({}, textosPerfil[l], textosKs[l], textosIa[l], textosEditor[l], textosVista[l], textos[l]);
});

function agarrar(id) {
  return document.getElementById(id);
}

function detectarIdioma() {
  let guardado = localStorage.getItem(claveIdioma);
  if (guardado === "es" || guardado === "en") return guardado;
  let nav = (navigator.language || "es").toLowerCase();
  return nav.startsWith("es") ? "es" : "en";
}

function t(clave) {
  return (textos[idioma] && textos[idioma][clave]) || textos.es[clave] || clave;
}

function aplicarIdioma() {
  document.documentElement.lang = idioma;
  let btnIdioma = agarrar("btnIdioma");
  if (btnIdioma) btnIdioma.textContent = idioma === "es" ? "EN" : "ES";

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    let k = el.getAttribute("data-i18n");
    if (k && t(k)) el.textContent = t(k);
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    let k = el.getAttribute("data-i18n-placeholder");
    if (k && t(k)) el.setAttribute("placeholder", t(k));
  });

  if (editandoId) {
    let tit = agarrar("tituloFormGuardar");
    let txtEd = agarrar("textoEditando");
    let btnSub = agarrar("btnSubir");
    if (tit) tit.textContent = t("titEditar");
    if (txtEd) txtEd.textContent = t("editandoEnlace") + editandoId;
    if (btnSub) {
      let sp = btnSub.querySelector("span");
      if (sp) sp.textContent = t("btnGuardarCambios");
    }
  }

  pintarEstadoPro();
  pintarListaScripts();
  pintarPerfil();
  keySystem.alCambiarIdioma();
  panelIa.alCambiarIdioma();
  for (let ed of editores) ed.textos();
  if (vistaGuardar) vistaGuardar.cambiarIdioma();
}

function avisar(idElemento, mensaje, ok = false) {
  let el = agarrar(idElemento);
  if (!el) return;
  if (!mensaje) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.textContent = mensaje;
  el.classList.toggle("ok", Boolean(ok));
  el.classList.toggle("error", !ok);
  el.hidden = false;
}

function copiarTexto(texto, boton) {
  if (!texto) return;
  navigator.clipboard.writeText(texto).then(() => {
    if (!boton) return;
    let sp = boton.querySelector("span") || boton;
    let orig = sp.textContent;
    sp.textContent = t("copiado");
    setTimeout(() => {
      sp.textContent = orig;
    }, 1400);
  }).catch(() => {});
}

function descargarLua(nombre, contenido) {
  let limpio = (nombre || "script").replace(/[^a-zA-Z0-9_-]/g, "_") + ".lua";
  let blob = new Blob([contenido], { type: "text/plain;charset=utf-8" });
  let url = URL.createObjectURL(blob);
  let a = document.createElement("a");
  a.href = url;
  a.download = limpio;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escaparLua(str) {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r/g, "")
    .replace(/\n/g, "\\n");
}

function escaparHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizarPortadaImgur(valor) {
  let txt = String(valor || "").trim();
  if (!txt) return "";
  try {
    let u = new URL(txt);
    if (u.protocol !== "https:") return null;
    let host = u.hostname.toLowerCase();
    if (host === "i.imgur.com" && /\.(png|jpg|jpeg|webp|gif)$/i.test(u.pathname)) {
      return "https://i.imgur.com" + u.pathname;
    }
    if (host === "imgur.com" || host === "www.imgur.com") {
      let m = u.pathname.match(/^\/([a-zA-Z0-9]{5,12})$/);
      if (m) return "https://i.imgur.com/" + m[1] + ".png";
    }
    return null;
  } catch {
    return null;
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

  document.addEventListener("mouseleave", () => {
    cursor.classList.remove("visible");
  });

  document.addEventListener("mouseover", (e) => {
    let interactivo = e.target.closest("button, a, input, textarea, select, label, .tarjeta-script");
    cursor.classList.toggle("activo", Boolean(interactivo));
  });

  document.addEventListener("mousedown", () => cursor.classList.add("click"));
  document.addEventListener("mouseup", () => cursor.classList.remove("click"));
}

function prepararLetras3D(pantalla) {
  let main = pantalla.querySelector(".logo-carga-main");
  if (!main) return;
  let texto = main.textContent.trim();
  main.textContent = "";
  [...texto].forEach((ch, i) => {
    let letra = document.createElement("span");
    letra.className = "letra-3d";
    letra.style.setProperty("--i", i);
    letra.textContent = ch;
    main.appendChild(letra);
  });
}

function iniciarEfectoPolvo(pantalla) {
  let canvas = agarrar("canvasPolvo");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  let ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  let rafId = 0;
  let activo = true;
  let w = 0;
  let h = 0;
  let motas = [];

  function medir() {
    w = window.innerWidth;
    h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  medir();
  window.addEventListener("resize", medir);

  let totalMotas = w < 640 ? 35 : 65;
  for (let i = 0; i < totalMotas; i++) {
    let azul = Math.random() < 0.35;
    motas.push({
      x: Math.random() * w,
      y: Math.random() * h,
      z: 0.3 + Math.random() * 0.7,
      vx: -0.18 - Math.random() * 0.35,
      vy: -0.08 + (Math.random() - 0.5) * 0.22,
      r: 0.6 + Math.random() * 1.6,
      a: 0.08 + Math.random() * 0.24,
      rgb: azul ? "51,95,255" : "255,255,255"
    });
  }

  function cuadro() {
    if (!activo) return;
    let saliendo = pantalla.classList.contains("chau");
    ctx.clearRect(0, 0, w, h);
    let cx = w / 2;
    let cy = h / 2;
    for (let i = 0; i < motas.length; i++) {
      let m = motas[i];
      if (saliendo) {
        m.x += (m.x - cx) * 0.06 * m.z;
        m.y += (m.y - cy) * 0.06 * m.z;
        m.r *= 1.04;
      } else {
        m.x += m.vx * m.z;
        m.y += m.vy * m.z;
        if (m.x < -5) m.x = w + 5;
        if (m.y < -5) m.y = h + 5;
        if (m.y > h + 5) m.y = -5;
      }
      ctx.fillStyle = "rgba(" + m.rgb + "," + m.a + ")";
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * m.z, 0, Math.PI * 2);
      ctx.fill();
    }
    rafId = requestAnimationFrame(cuadro);
  }

  rafId = requestAnimationFrame(cuadro);

  return () => {
    activo = false;
    window.removeEventListener("resize", medir);
    if (rafId) cancelAnimationFrame(rafId);
  };
}

const claveMusica = "lsg_musica_apagada";
let musicaFondo = null;
let musicaFade = 0;
const volumenMusica = 0.35;

function musicaPreferidaApagada() {
  try {
    return localStorage.getItem(claveMusica) === "1";
  } catch (e) {
    return false;
  }
}

function guardarPreferenciaMusica(apagada) {
  try {
    localStorage.setItem(claveMusica, apagada ? "1" : "0");
  } catch (e) {}
}

function fundirMusica(destino, ms, alTerminar) {
  clearInterval(musicaFade);
  let inicio = musicaFondo.volume;
  let pasos = Math.max(1, Math.round(ms / 40));
  let paso = 0;
  musicaFade = setInterval(() => {
    paso++;
    musicaFondo.volume = Math.min(1, Math.max(0, inicio + (destino - inicio) * (paso / pasos)));
    if (paso >= pasos) {
      clearInterval(musicaFade);
      if (alTerminar) alTerminar();
    }
  }, 40);
}

function actualizarBotonMusica(sonando) {
  let btn = agarrar("btnMusica");
  if (!btn) return;
  btn.classList.toggle("sonando", sonando);
  btn.setAttribute("aria-pressed", sonando ? "true" : "false");
}

function prenderMusica() {
  if (!musicaFondo) return;
  musicaFondo.play().then(() => {
    actualizarBotonMusica(true);
    fundirMusica(volumenMusica, 2500);
  }).catch(() => actualizarBotonMusica(false));
}

function apagarMusica() {
  if (!musicaFondo) return;
  actualizarBotonMusica(false);
  fundirMusica(0, 600, () => musicaFondo.pause());
}

function prepararMusica() {
  musicaFondo = new Audio("musicafondo.mp3");
  musicaFondo.loop = true;
  musicaFondo.preload = "auto";
  musicaFondo.volume = 0;
  agarrar("btnMusica")?.addEventListener("click", () => {
    if (musicaFondo.paused || agarrar("btnMusica").getAttribute("aria-pressed") !== "true") {
      guardarPreferenciaMusica(false);
      prenderMusica();
    } else {
      guardarPreferenciaMusica(true);
      apagarMusica();
    }
  });
}

function prepararPantallaCarga() {
  let pantalla = agarrar("pantallaCarga");
  let boton = agarrar("btnEntrar");
  let estado = agarrar("estadoCarga");
  if (!pantalla) return;

  if (new URLSearchParams(window.location.search).has("desbloquear")) {
    pantalla.remove();
    return;
  }

  prepararLetras3D(pantalla);
  let detenerPolvo = iniciarEfectoPolvo(pantalla);
  let cursorCarga = seguirCursor(pantalla);
  let personaje = { festejar() {}, detener() {} };
  let personajeListo = iniciarPersonaje3D(agarrar("canvasPersonaje"), cursorCarga.puntero).then((p) => {
    personaje = p;
    return p;
  });

  if (!boton || !estado) return;

  let audioCarga = new Audio("cargasonido.mp3");
  let audioNotif = new Audio("sonidonotificacion.mp3");
  audioCarga.preload = "auto";
  audioNotif.preload = "auto";

  let iniciado = false;

  boton.addEventListener("click", () => {
    if (iniciado) return;
    iniciado = true;

    let termino = false;
    personajeListo.then((p) => p.festejar());
    boton.hidden = true;
    estado.hidden = false;

    audioCarga.currentTime = 0;
    audioCarga.play().catch(() => {});

    audioNotif.muted = true;
    audioNotif.play().then(() => {
      if (!termino) {
        audioNotif.pause();
        audioNotif.currentTime = 0;
        audioNotif.muted = false;
      }
    }).catch(() => {
      audioNotif.muted = false;
    });

    setTimeout(() => {
      termino = true;
      audioCarga.pause();
      audioCarga.currentTime = 0;
      audioNotif.muted = false;
      audioNotif.currentTime = 0;
      audioNotif.play().catch(() => {});

      pantalla.classList.add("chau");
      if (!musicaPreferidaApagada()) prenderMusica();
      setTimeout(() => {
        detenerPolvo();
        cursorCarga.detener();
        personaje.detener();
        pantalla.remove();
      }, 1150);
    }, 4000);
  });
}

function cambiarTab(nombre) {
  tabActual = nombre;
  let tabs = {
    generar: agarrar("tabGenerar"),
    guardar: agarrar("tabGuardar"),
    ofuscar: agarrar("tabOfuscar"),
    key: agarrar("tabKey"),
    perfil: agarrar("tabPerfil"),
    ia: agarrar("tabIa"),
    pro: agarrar("tabPro")
  };

  Object.entries(tabs).forEach(([k, btn]) => {
    if (btn) btn.classList.toggle("activa", k === nombre);
  });

  let requiereCuenta = nombre === "guardar" || nombre === "ofuscar" || nombre === "pro" || nombre === "perfil" || nombre === "ia";

  agarrar("panelGenerar").hidden = nombre !== "generar";
  agarrar("panelKey").hidden = nombre !== "key";
  agarrar("bloqueBuscar").hidden = nombre !== "perfil";

  if (requiereCuenta && !miCuenta) {
    agarrar("bloqueLogin").hidden = false;
    agarrar("barraUsuario").hidden = true;
    agarrar("panelGuardar").hidden = true;
    agarrar("panelOfuscar").hidden = true;
    agarrar("panelPro").hidden = true;
    agarrar("panelPerfil").hidden = true;
    agarrar("panelIa").hidden = true;
  } else {
    agarrar("bloqueLogin").hidden = true;
    agarrar("barraUsuario").hidden = !requiereCuenta || !miCuenta;
    agarrar("panelGuardar").hidden = nombre !== "guardar";
    agarrar("panelOfuscar").hidden = nombre !== "ofuscar";
    agarrar("panelPro").hidden = nombre !== "pro";
    agarrar("panelPerfil").hidden = nombre !== "perfil";
    agarrar("panelIa").hidden = nombre !== "ia";
  }
}

function minificarLua(codigo) {
  let src = String(codigo || "").replace(/\r\n/g, "\n");
  let out = "";
  let i = 0;
  let n = src.length;

  while (i < n) {
    let ch = src[i];

    if (ch === '"' || ch === "'") {
      let quote = ch;
      out += ch;
      i++;
      while (i < n) {
        let c = src[i];
        out += c;
        if (c === "\\" && i + 1 < n) {
          out += src[i + 1];
          i += 2;
          continue;
        }
        i++;
        if (c === quote) break;
      }
      continue;
    }

    if (ch === "[" && (src[i + 1] === "[" || src[i + 1] === "=")) {
      let m = src.slice(i).match(/^\[(=*)\[/);
      if (m) {
        let cierre = "]" + m[1] + "]";
        let fin = src.indexOf(cierre, i + m[0].length);
        if (fin !== -1) {
          out += src.slice(i, fin + cierre.length);
          i = fin + cierre.length;
          continue;
        }
      }
    }

    if (ch === "-" && src[i + 1] === "-") {
      let m = src.slice(i + 2).match(/^\[(=*)\[/);
      if (m) {
        let cierre = "]" + m[1] + "]";
        let fin = src.indexOf(cierre, i + 2 + m[0].length);
        if (fin !== -1) {
          i = fin + cierre.length;
        } else {
          i = n;
        }
        continue;
      } else {
        while (i < n && src[i] !== "\n") i++;
        continue;
      }
    }

    out += ch;
    i++;
  }

  return out
    .split("\n")
    .map((linea) => linea.trim())
    .filter((linea) => linea.length > 0)
    .join("\n");
}

function nombreVarAleatorio(prefijo = "_0x") {
  let chars = "abcdef0123456789";
  let res = prefijo;
  for (let i = 0; i < 6; i++) {
    res += chars[Math.floor(Math.random() * chars.length)];
  }
  return res;
}

function codificarCapaXor(codigo) {
  let bytes = new TextEncoder().encode(codigo);
  let clave = Math.floor(Math.random() * 200) + 23;
  let arr = [];
  for (let i = 0; i < bytes.length; i++) {
    let k = (clave + (i * 7)) % 256;
    arr.push((bytes[i] ^ k) & 255);
  }
  let vArr = nombreVarAleatorio("_d");
  let vKey = nombreVarAleatorio("_k");
  let vBuf = nombreVarAleatorio("_b");
  let vIdx = nombreVarAleatorio("_i");
  let vVal = nombreVarAleatorio("_v");
  let vXor = nombreVarAleatorio("_x");

  return (
    `local ${vArr}={${arr.join(",")}};` +
    `local ${vKey}=${clave};` +
    `local ${vBuf}={};` +
    `local function ${vXor}(a,b) local r,p=0,1 while a>0 or b>0 do local ra,rb=a%2,b%2 if ra~=rb then r=r+p end a=(a-ra)/2 b=(b-rb)/2 p=p*2 end return r end ` +
    `for ${vIdx}=1,#${vArr} do local ${vVal}=${vXor}(${vArr}[${vIdx}],(${vKey}+((${vIdx}-1)*7))%256) ${vBuf}[${vIdx}]=string.char(${vVal}) end ` +
    `local _f=loadstring(table.concat(${vBuf})) if _f then _f() end\n`
  );
}

function generarSenuelo() {
  let a = nombreVarAleatorio("_s");
  let b = nombreVarAleatorio("_t");
  let n1 = Math.floor(Math.random() * 900) + 100;
  let n2 = Math.floor(Math.random() * 900) + 100;
  return `local ${a}=function(${b}) return (${b} or ${n1})*${n2} end;\n`;
}

function ofuscarCodigo(codigo, nivel, fechaLimite, placeId) {
  let cuerpo = codigo;

  if (placeId) {
    cuerpo = `if game.PlaceId ~= ${placeId} then return error("Unauthorized PlaceId") end\n` + cuerpo;
  }

  if (nivel === "3" && fechaLimite) {
    let ts = Math.floor(new Date(fechaLimite + "T23:59:59Z").getTime() / 1000);
    if (!Number.isNaN(ts)) {
      cuerpo = `if os.time() > ${ts} then return error("Script expired") end\n` + cuerpo;
    }
  }

  let capa1 = codificarCapaXor(cuerpo);
  if (nivel === "1") {
    return capa1;
  }

  if (nivel === "2") {
    let conSenuelos = generarSenuelo() + capa1 + generarSenuelo();
    let capa2 = codificarCapaXor(conSenuelos);
    return generarSenuelo() + capa2;
  }

  let capa2 = codificarCapaXor(generarSenuelo() + capa1);
  let capa3 = codificarCapaXor(generarSenuelo() + capa2 + generarSenuelo());
  return generarSenuelo() + capa3;
}

function construirPlantillaKey(estilo, titulo, linkKey, llaveValida, scriptUsuario) {
  let tituloEsc = escaparLua(titulo || "MyHub Key System");
  let linkEsc = escaparLua(linkKey || "https://discord.gg/");
  let keyEsc = escaparLua(llaveValida);
  let payload = String(scriptUsuario || "").trim();

  if (estilo === "windui") {
    return `local WindUI = loadstring(game:HttpGet("https://github.com/Footagesus/WindUI/releases/latest/download/main.lua"))()

local Window = WindUI:CreateWindow({
    Title = "${tituloEsc}",
    Icon = "key",
    Author = "Key System",
    Folder = "LG_KeySystem",
    KeySystem = {
        Key = { "${keyEsc}" },
        Note = "Get your key from: ${linkEsc}",
        URL = "${linkEsc}",
        SaveKey = false
    }
})

if Window and Window.Destroy then
    Window:Destroy()
end

${payload}
`;
  }

  if (estilo === "rayfield") {
    return `local Rayfield = loadstring(game:HttpGet("https://sirius.menu/rayfield"))()

local Window = Rayfield:CreateWindow({
    Name = "${tituloEsc}",
    LoadingTitle = "${tituloEsc}",
    LoadingSubtitle = "Key Verification",
    ConfigurationSaving = {
        Enabled = false
    },
    KeySystem = true,
    KeySettings = {
        Title = "${tituloEsc} | Key System",
        Subtitle = "Key Verification",
        Note = "Get Key: ${linkEsc}",
        FileName = "LG_KeyFile",
        SaveKey = false,
        GrabKeyFromSite = false,
        Key = { "${keyEsc}" }
    }
})

Rayfield:Destroy()

${payload}
`;
  }

  if (estilo === "linoria") {
    return `local Library = loadstring(game:HttpGet("https://raw.githubusercontent.com/violin-suzutsuki/LinoriaLib/main/Library.lua"))()

local VALID_KEY = "${keyEsc}"
local KEY_LINK = "${linkEsc}"
local enteredKey = ""

local Window = Library:CreateWindow({
    Title = "${tituloEsc} | Key System",
    Center = true,
    AutoShow = true
})

local KeyTab = Window:AddTab("Key System")
local KeyBox = KeyTab:AddLeftGroupbox("Verification")

KeyBox:AddInput("KeyInput", {
    Default = "",
    Numeric = false,
    Finished = false,
    Text = "Enter Key",
    Tooltip = "Paste your key here",
    Placeholder = "Paste key...",
    Callback = function(Value)
        enteredKey = tostring(Value or "")
    end
})

KeyBox:AddButton({
    Text = "Get Key (Copy Link)",
    Func = function()
        if setclipboard then
            setclipboard(KEY_LINK)
            Library:Notify("Key link copied to clipboard!", 3)
        else
            Library:Notify("Key Link: " .. KEY_LINK, 5)
        end
    end
})

KeyBox:AddButton({
    Text = "Verify Key",
    Func = function()
        if enteredKey == VALID_KEY then
            Library:Notify("Key accepted! Loading script...", 2)
            task.wait(0.3)
            Library:Unload()
${payload}
        else
            Library:Notify("Invalid key. Please try again.", 3)
        end
    end
})
`;
  }

  return `local Fluent = loadstring(game:HttpGet("https://github.com/dawid-scripts/Fluent/releases/latest/download/main.lua"))()

local VALID_KEY = "${keyEsc}"
local KEY_LINK = "${linkEsc}"
local enteredKey = ""

local Window = Fluent:CreateWindow({
    Title = "${tituloEsc}",
    SubTitle = "Key System",
    TabWidth = 140,
    Size = UDim2.fromOffset(480, 320),
    Acrylic = true,
    Theme = "Dark",
    MinimizeKey = Enum.KeyCode.LeftControl
})

local Tabs = {
    Main = Window:AddTab({ Title = "Key System", Icon = "key" })
}

Tabs.Main:AddInput("KeyInput", {
    Title = "Enter Key",
    Default = "",
    Placeholder = "Paste your key here...",
    Numeric = false,
    Finished = false,
    Callback = function(Value)
        enteredKey = tostring(Value or "")
    end
})

Tabs.Main:AddButton({
    Title = "Get Key",
    Description = "Copy the key link to clipboard",
    Callback = function()
        if setclipboard then
            setclipboard(KEY_LINK)
            Fluent:Notify({
                Title = "${tituloEsc}",
                Content = "Key link copied to clipboard!",
                Duration = 3
            })
        else
            Fluent:Notify({
                Title = "${tituloEsc}",
                Content = "Link: " .. KEY_LINK,
                Duration = 5
            })
        end
    end
})

Tabs.Main:AddButton({
    Title = "Verify Key",
    Description = "Check your key and run the script",
    Callback = function()
        if enteredKey == VALID_KEY then
            Fluent:Notify({
                Title = "${tituloEsc}",
                Content = "Key accepted! Loading script...",
                Duration = 2
            })
            task.wait(0.3)
            Fluent:Destroy()
${payload}
        else
            Fluent:Notify({
                Title = "${tituloEsc}",
                Content = "Invalid key. Please try again.",
                Duration = 3
            })
        end
    end
})

Window:SelectTab(1)
`;
}

function formatearRestante(expiraEn) {
  if (esPermanente(expiraEn)) return t("proPermanente");
  let diff = Math.max(0, expiraEn - Date.now());
  if (diff > 172800000) return `${Math.floor(diff / 86400000)} ${t("dias")}`;
  let horas = Math.floor(diff / 3600000);
  let mins = Math.floor((diff % 3600000) / 60000);
  return `${horas}h ${mins}m`;
}

function pintarEstadoPro() {
  let activo = esPro && proHasta > Date.now();
  let insignia = agarrar("insigniaPro");
  let mini = agarrar("estadoPlanMini");
  let textoPro = agarrar("textoEstadoPro");
  let btnPro = agarrar("btnActivarPro");

  if (insignia) insignia.hidden = !activo;
  if (mini) {
    mini.textContent = activo ? "PRO" : t("planGratisMini");
    mini.classList.toggle("es-pro", activo);
  }
  if (textoPro) {
    textoPro.textContent = activo
      ? (esPermanente(proHasta) ? t("proPermanente") : `${proPorVerif ? t("proPorVerif") : t("planProActivo")} (${formatearRestante(proHasta)})`)
      : t("planGratis");
  }
  if (btnPro) {
    let sp = btnPro.querySelector("span");
    if (sp) sp.textContent = activo ? t("renovarPro") : t("btnDesbloquearPro");
    btnPro.hidden = activo && esPermanente(proHasta);
  }
}

async function iniciarPro() {
  if (!miCuenta) return;
  avisar("avisoPro", t("abriendoLoot"), true);
  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/pro/iniciar", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: "{}"
    });
    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok || !datos.url) {
      throw new Error(datos.error || "Error");
    }
    window.location.href = datos.url;
  } catch (err) {
    avisar("avisoPro", err.message, false);
  }
}

async function canjearProSiVuelve() {
  let params = new URLSearchParams(window.location.search);
  if (!params.has("desbloquear") || !miCuenta) return;

  cambiarTab("pro");
  avisar("avisoPro", t("esperandoLoot"), true);

  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/pro/canjear", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: "{}"
    });
    let datos = await resp.json().catch(() => ({}));

    if (!resp.ok || !datos.esPro) {
      throw new Error(datos.error || "Error");
    }

    esPro = true;
    proHasta = Number(datos.expiraEn || 0);
    window.history.replaceState({}, "", window.location.pathname);
    pintarEstadoPro();
    await jalarDeLaNube();
    avisar("avisoPro", t("proActivado"), true);
  } catch (err) {
    window.history.replaceState({}, "", window.location.pathname);
    avisar("avisoPro", err.message, false);
  }
}

async function jalarDeLaNube() {
  if (!miCuenta) return;
  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/list", {
      headers: { Authorization: "Bearer " + token }
    });
    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(datos.error || "Error");

    esPro = Boolean(datos.esPro);
    proHasta = Number(datos.expiraEn || 0);
    proPorVerif = datos.proFuente === "verificacion";
    misScripts = Array.isArray(datos.scripts) ? datos.scripts : [];

    pintarEstadoPro();
    pintarListaScripts();
  } catch (err) {
    avisar("avisoGuardar", err.message, false);
  }
}

function pintarListaScripts() {
  let cont = agarrar("listaScripts");
  let total = agarrar("totalScripts");
  let buscador = agarrar("cajaBuscar");
  if (!cont || !total) return;

  let q = (buscador ? buscador.value : "").trim().toLowerCase();
  let filtrados = q
    ? misScripts.filter((s) =>
        (s.titulo || "").toLowerCase().includes(q) ||
        (s.id || "").toLowerCase().includes(q) ||
        (s.rawUrl || "").toLowerCase().includes(q)
      )
    : misScripts;

  total.textContent = String(misScripts.length);

  if (misScripts.length === 0) {
    cont.innerHTML = `<p class="vacio">${escaparHtml(t("sinScripts"))}</p>`;
    return;
  }

  if (filtrados.length === 0) {
    cont.innerHTML = `<p class="vacio">${escaparHtml(t("sinResultados"))}</p>`;
    return;
  }

  cont.innerHTML = filtrados.map((item) => {
    let portadaHtml = item.portada
      ? `<div class="mini-portada"><img src="${escaparHtml(item.portada)}" alt="${escaparHtml(item.titulo)}"></div>`
      : "";
    let badgeEstado = item.pausado
      ? `<span class="badge-script rojo">${escaparHtml(t("pausado"))}</span>`
      : `<span class="badge-script verde">${escaparHtml(t("activo"))}</span>`;
    let badgePriv = item.privado
      ? `<span class="badge-script rojo">${escaparHtml(t("visPrivado"))}</span>`
      : "";
    let badgeAnti = item.antiNav ? `<span class="badge-script azul">Anti-Browser</span>` : "";
    let badgeVistas = typeof item.vistas === "number"
      ? `<span class="badge-script">${item.vistas} ${escaparHtml(t("ejecuciones"))}</span>`
      : "";

    return `
      <div class="tarjeta-script" data-id="${escaparHtml(item.id)}">
        ${portadaHtml}
        <div class="info-script">
          <div class="fila-titulo-script">
            <strong class="nombre-script">${escaparHtml(item.titulo || item.id)}</strong>
            <div class="badges-script">${badgePriv}${badgeEstado}${badgeAnti}${badgeVistas}</div>
          </div>
          ${item.privado
            ? `<p class="nota-privado">${escaparHtml(t("scriptPrivadoNota"))}</p>`
            : `<code class="linea-loadstring">${escaparHtml(item.loadstring)}</code>`}
          <div class="acciones-script">
            ${item.privado ? "" : `<button class="btn-azul btn-mini" type="button" data-accion="copiar">${escaparHtml(t("copiar"))}</button>
            <a class="btn-gris btn-mini link-externo" href="${escaparHtml(item.shareUrl || (miApi + "/s/" + item.id))}" target="_blank" rel="noopener noreferrer">${escaparHtml(t("compartir"))}</a>`}
            <button class="btn-gris btn-mini" type="button" data-accion="editar">${escaparHtml(t("editar"))}</button>
            <button class="btn-gris btn-mini" type="button" data-accion="toggle">${escaparHtml(item.pausado ? t("activar") : t("pausar"))}</button>
            <button class="btn-gris btn-mini" type="button" data-accion="bajar">.lua</button>
            <button class="btn-gris btn-mini btn-peligro" type="button" data-accion="borrar">${escaparHtml(t("borrar"))}</button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function cancelarEdicion() {
  editandoId = null;
  agarrar("bannerEdicion").hidden = true;
  agarrar("grupoAlias").hidden = false;
  agarrar("tituloFormGuardar").textContent = t("titGuardar");
  let sp = agarrar("btnSubir").querySelector("span");
  if (sp) sp.textContent = t("btnSubir");
  agarrar("cajaNombre").value = "";
  agarrar("cajaAlias").value = "";
  agarrar("cajaPortada").value = "";
  agarrar("cajaCodigo").value = "";
  agarrar("checkAntiNav").checked = false;
  agarrar("visPublico").checked = true;
  actualizarPreviewPortada("");
}

function actualizarPreviewPortada(urlRaw) {
  let box = agarrar("previewPortada");
  let img = agarrar("imgPreviewPortada");
  if (!box || !img) return;
  let limpia = normalizarPortadaImgur(urlRaw);
  if (limpia) {
    img.src = limpia;
    box.hidden = false;
  } else {
    img.removeAttribute("src");
    box.hidden = true;
  }
}

async function subirOEditarScript() {
  if (!miCuenta) return;

  let titulo = agarrar("cajaNombre").value.trim() || "Script";
  let alias = agarrar("cajaAlias").value.trim();
  let portadaInput = agarrar("cajaPortada").value.trim();
  let code = agarrar("cajaCodigo").value.trim();
  let antiNav = agarrar("checkAntiNav").checked;
  let privado = agarrar("visPrivado").checked;

  if (!code) {
    avisar("avisoGuardar", t("pegaCodigo"), false);
    return;
  }

  let portada = "";
  if (portadaInput) {
    portada = normalizarPortadaImgur(portadaInput);
    if (!portada) {
      avisar("avisoGuardar", t("errorPortada"), false);
      return;
    }
  }

  if (!editandoId && alias && !esPro) {
    avisar("avisoGuardar", t("soloProAlias"), false);
    return;
  }
  if (antiNav && !esPro) {
    avisar("avisoGuardar", t("soloProAntiNav"), false);
    return;
  }

  avisar("avisoGuardar", editandoId ? t("guardandoCambios") : t("subiendo"), true);

  try {
    let token = await miCuenta.getIdToken();
    let url = editandoId ? `${miApi}/api/update/${editandoId}` : `${miApi}/api/save`;
    let method = editandoId ? "PUT" : "POST";

    let resp = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + token
      },
      body: JSON.stringify({
        title: titulo,
        code,
        alias: editandoId ? "" : alias,
        antiNav,
        portada,
        privado
      })
    });
    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(datos.error || "Error");

    let eraEdicion = Boolean(editandoId);
    cancelarEdicion();
    await jalarDeLaNube();
    avisar("avisoGuardar", eraEdicion ? t("actualizadoOk") : t("subidoOk"), true);
  } catch (err) {
    avisar("avisoGuardar", err.message, false);
  }
}

async function manejarAccionScript(e) {
  let btn = e.target.closest("button[data-accion]");
  if (!btn || !miCuenta) return;

  let card = btn.closest(".tarjeta-script");
  if (!card) return;
  let id = card.getAttribute("data-id");
  let item = misScripts.find((x) => x.id === id);
  if (!item) return;

  let accion = btn.getAttribute("data-accion");

  if (accion === "copiar") {
    if (item.privado) return;
    copiarTexto(item.loadstring, btn);
    return;
  }

  if (accion === "editar") {
    if (!esPro) {
      avisar("avisoGuardar", t("soloProEditar"), false);
      return;
    }
    avisar("avisoGuardar", t("cargandoScript"), true);
    try {
      let token = await miCuenta.getIdToken();
      let resp = await fetch(`${miApi}/api/script/${id}`, {
        headers: { Authorization: "Bearer " + token }
      });
      let datos = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(datos.error || "Error");

      editandoId = id;
      agarrar("bannerEdicion").hidden = false;
      agarrar("textoEditando").textContent = t("editandoEnlace") + id;
      agarrar("grupoAlias").hidden = true;
      agarrar("tituloFormGuardar").textContent = t("titEditar");
      let sp = agarrar("btnSubir").querySelector("span");
      if (sp) sp.textContent = t("btnGuardarCambios");

      agarrar("cajaNombre").value = datos.titulo || "";
      agarrar("cajaPortada").value = datos.portada || "";
      agarrar("cajaCodigo").value = datos.code || "";
      agarrar("checkAntiNav").checked = Boolean(datos.antiNav);
      agarrar(datos.privado ? "visPrivado" : "visPublico").checked = true;
      actualizarPreviewPortada(datos.portada || "");
      avisar("avisoGuardar", "");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      avisar("avisoGuardar", err.message, false);
    }
    return;
  }

  if (accion === "toggle") {
    if (!esPro) {
      avisar("avisoGuardar", t("soloProPausar"), false);
      return;
    }
    try {
      let token = await miCuenta.getIdToken();
      let resp = await fetch(`${miApi}/api/toggle/${id}`, {
        method: "POST",
        headers: { Authorization: "Bearer " + token }
      });
      let datos = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(datos.error || "Error");
      await jalarDeLaNube();
    } catch (err) {
      avisar("avisoGuardar", err.message, false);
    }
    return;
  }

  if (accion === "bajar") {
    try {
      let token = await miCuenta.getIdToken();
      let resp = await fetch(`${miApi}/api/script/${id}`, {
        headers: { Authorization: "Bearer " + token }
      });
      let datos = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(datos.error || "Error");
      descargarLua(datos.titulo || id, datos.code || "");
    } catch (err) {
      avisar("avisoGuardar", err.message, false);
    }
    return;
  }

  if (accion === "borrar") {
    if (!window.confirm(t("confirmarBorrar"))) return;
    try {
      let token = await miCuenta.getIdToken();
      let resp = await fetch(`${miApi}/api/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: "Bearer " + token }
      });
      let datos = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(datos.error || "Error");
      if (editandoId === id) cancelarEdicion();
      await jalarDeLaNube();
    } catch (err) {
      avisar("avisoGuardar", err.message, false);
    }
  }
}

async function llamarApi(ruta, opciones = {}) {
  let token = await miCuenta.getIdToken();
  let resp = await fetch(miApi + ruta, {
    method: opciones.method || "GET",
    headers: Object.assign(
      { Authorization: "Bearer " + token },
      opciones.body ? { "Content-Type": "application/json" } : {}
    ),
    body: opciones.body ? JSON.stringify(opciones.body) : undefined
  });
  let datos = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(datos.error || "Error");
  return datos;
}

function esAdmin() {
  return Boolean(miCuenta && miAdmin);
}

function estoyVerificado() {
  return Number(miVerif.verificadoHasta || 0) > Date.now();
}

function armarGridRedes() {
  let grid = agarrar("gridRedes");
  if (!grid || grid.childElementCount) return;
  grid.innerHTML = redesSociales.map((r) => `
    <label class="campo-red">
      <span class="etiqueta-red"><span class="punto-red" style="background:${r.color}"></span>${escapar(r.nombre)}</span>
      <input type="text" class="campo" data-red="${r.clave}" placeholder="${escapar(r.ph)}" autocomplete="off" maxlength="120">
    </label>
  `).join("");
}

function leerFormPerfil() {
  let redes = {};
  document.querySelectorAll("#gridRedes [data-red]").forEach((el) => {
    let v = el.value.trim();
    if (v) redes[el.getAttribute("data-red")] = v;
  });
  return {
    nombre: agarrar("cajaPerfilNombre").value.trim(),
    usuario: limpiarUsuario(agarrar("cajaPerfilUsuario").value),
    descripcion: agarrar("cajaPerfilDesc").value.trim(),
    avatar: agarrar("cajaPerfilAvatar").value.trim(),
    redes,
    publico: !agarrar("perfilPrivado").checked
  };
}

function llenarFormPerfil(p) {
  armarGridRedes();
  let perfil = p || {};
  agarrar("cajaPerfilNombre").value = perfil.nombre || (miCuenta ? miCuenta.displayName || "" : "");
  agarrar("cajaPerfilUsuario").value = perfil.usuario || "";
  agarrar("cajaPerfilDesc").value = perfil.descripcion || "";
  agarrar("cajaPerfilAvatar").value = perfil.avatar || "";
  document.querySelectorAll("#gridRedes [data-red]").forEach((el) => {
    el.value = (perfil.redes && perfil.redes[el.getAttribute("data-red")]) || "";
  });
  agarrar(perfil.publico === false ? "perfilPrivado" : "perfilPublico").checked = true;
}

function pintarVistaPerfil() {
  let vista = agarrar("vistaPerfil");
  if (!vista || !miCuenta) return;
  let datos = leerFormPerfil();
  let avatar = normalizarAvatar(datos.avatar) || "";
  let redes = {};
  Object.entries(datos.redes).forEach(([k, v]) => {
    if (enlaceRed(k, v).ok) redes[k] = v;
  });
  vista.innerHTML = htmlTarjetaPerfil(
    Object.assign({}, datos, { avatar, redes }),
    { verificado: estoyVerificado(), admin: miAdmin, fotoRespaldo: miCuenta.photoURL || "", mostrarPrivado: true },
    t
  );
  let contador = agarrar("contadorDesc");
  if (contador) contador.textContent = `${datos.descripcion.length}/200`;
}

function pintarPerfil() {
  if (!agarrar("panelPerfil")) return;
  let insBarra = agarrar("insigniaBarra");
  if (insBarra) {
    insBarra.innerHTML = (estoyVerificado() ? insigniaSvg(16) : "") + (miAdmin ? insigniaAdminSvg(16) : "");
    insBarra.hidden = !estoyVerificado();
  }
  if (!miCuenta) return;

  pintarVistaPerfil();

  let link = agarrar("linkVerPerfil");
  if (link) {
    let u = miPerfil && miPerfil.usuario;
    link.hidden = !u;
    if (u) link.href = "perfil.html?u=" + encodeURIComponent(u);
  }

  let grande = agarrar("insigniaGrande");
  if (grande) {
    grande.innerHTML = insigniaSvg(40);
    grande.classList.toggle("apagada", !estoyVerificado());
  }

  let estado = agarrar("estadoVerif");
  let sol = miVerif.solicitud;
  let texto = t("estNinguna");
  let permanente = esPermanente(miVerif.verificadoHasta);
  if (permanente) {
    texto = t("estPermanente");
  } else if (estoyVerificado()) {
    texto = `${t("estVerificado")} ${diasRestantes(miVerif.verificadoHasta)} ${t("dias")}`;
    if (sol && sol.estado === "pendiente") texto += " · " + t("estPendiente");
  } else if (sol && sol.estado === "pendiente") {
    texto = t("estPendiente");
  } else if (sol && sol.estado === "rechazada") {
    texto = t("estRechazada");
  } else if (Number(miVerif.verificadoHasta || 0) > 0) {
    texto = t("estVencida");
  }
  if (estado) {
    estado.textContent = texto;
    estado.classList.toggle("ok", estoyVerificado());
  }

  let btn = agarrar("btnEnviarVerif");
  if (btn) {
    let sp = btn.querySelector("span");
    if (sp) sp.textContent = estoyVerificado() ? t("btnRenovarVerif") : t("btnEnviarVerif");
    btn.disabled = Boolean(sol && sol.estado === "pendiente");
  }
  ["btnEnviarVerif", "cajaVideoVerif"].forEach((id) => {
    let el = agarrar(id);
    if (el) el.hidden = permanente;
  });
  let etiquetaVideo = document.querySelector('label[for="cajaVideoVerif"]');
  if (etiquetaVideo) etiquetaVideo.hidden = permanente;
  let avisoVerifEl = agarrar("avisoVerif");
  if (avisoVerifEl && permanente) avisoVerifEl.hidden = true;

  let admin = agarrar("panelAdmin");
  if (admin) admin.hidden = !esAdmin();

  document.querySelectorAll("#btnIrVerif .insignia-wrap").forEach((el) => {
    el.innerHTML = insigniaSvg(18);
  });
}

async function jalarPerfil() {
  if (!miCuenta) return;
  try {
    let datos = await llamarApi("/api/perfil");
    miPerfil = datos.perfil || null;
    miVerif = datos.verificacion || { verificadoHasta: 0, solicitud: null };
    miAdmin = Boolean(datos.admin);
  } catch (err) {
    miPerfil = null;
    miAdmin = false;
    miVerif = { verificadoHasta: 0, solicitud: null };
  }
  llenarFormPerfil(miPerfil);
  pintarPerfil();
}

async function guardarPerfil() {
  if (!miCuenta) return;
  let datos = leerFormPerfil();

  if (!datos.nombre) return avisar("avisoPerfil", t("errNombre"), false);
  if (!validarUsuario(datos.usuario)) return avisar("avisoPerfil", t("errUsuario"), false);

  let avatar = normalizarAvatar(datos.avatar);
  if (avatar === null) return avisar("avisoPerfil", t("errAvatar"), false);
  datos.avatar = avatar;

  for (let [clave, valor] of Object.entries(datos.redes)) {
    if (!enlaceRed(clave, valor).ok) {
      let red = redesSociales.find((r) => r.clave === clave);
      return avisar("avisoPerfil", `${t("errRed")} ${red ? red.nombre : clave}.`, false);
    }
  }

  avisar("avisoPerfil", t("guardandoPerfil"), true);
  try {
    let resp = await llamarApi("/api/perfil", { method: "PUT", body: datos });
    miPerfil = resp.perfil || datos;
    llenarFormPerfil(miPerfil);
    pintarPerfil();
    avisar("avisoPerfil", t("perfilGuardado"), true);
  } catch (err) {
    avisar("avisoPerfil", err.message, false);
  }
}

async function enviarVerificacion() {
  if (!miCuenta) return;
  if (!miPerfil || !miPerfil.usuario) return avisar("avisoVerif", t("errPerfilAntes"), false);

  let video = validarVideo(agarrar("cajaVideoVerif").value);
  if (!video) return avisar("avisoVerif", t("errVideo"), false);

  let btn = agarrar("btnEnviarVerif");
  btn.disabled = true;
  avisar("avisoVerif", t("enviandoVerif"), true);
  try {
    let renovacion = estoyVerificado();
    let resp = await llamarApi("/api/verificacion", { method: "POST", body: { video } });
    miVerif = resp.verificacion || miVerif;
    await enviarCorreoVerificacion({
      usuario: miPerfil.usuario,
      nombre: miPerfil.nombre,
      correo: miCuenta.email,
      uid: miCuenta.uid,
      video,
      renovacion
    }).catch(() => false);
    agarrar("cajaVideoVerif").value = "";
    pintarPerfil();
    avisar("avisoVerif", t("verifEnviada"), true);
  } catch (err) {
    btn.disabled = false;
    avisar("avisoVerif", err.message, false);
  }
}

async function cargarAdmin() {
  if (!esAdmin()) return;
  let lista = agarrar("listaAdmin");
  try {
    let datos = await llamarApi("/api/admin/verificaciones");
    let items = Array.isArray(datos.solicitudes) ? datos.solicitudes : [];
    if (!items.length) {
      lista.innerHTML = `<p class="vacio">${escapar(t("sinSolicitudes"))}</p>`;
      return;
    }
    lista.innerHTML = items.map((it) => `
      <div class="tarjeta-script" data-uid="${escapar(it.uid)}">
        <div class="info-script">
          <div class="fila-titulo-script">
            <strong class="nombre-script">@${escapar(it.usuario || "?")} ${Number(it.verificadoHasta || 0) > Date.now() ? insigniaSvg(16) : ""}</strong>
            <div class="badges-script"><span class="badge-script">${escapar(new Date(it.fecha || Date.now()).toLocaleString())}</span></div>
          </div>
          <span class="correo-u">${escapar(it.nombre || "")} · ${escapar(it.correo || "")}</span>
          <div class="acciones-script">
            <a class="btn-gris btn-mini link-externo" href="${escapar(validarVideo(it.video) || "#")}" target="_blank" rel="noopener noreferrer nofollow">${escapar(t("verVideo"))}</a>
            <button class="btn-azul btn-mini" type="button" data-admin="aprobar">${escapar(t("aprobar"))}</button>
            <button class="btn-gris btn-mini btn-peligro" type="button" data-admin="rechazar">${escapar(t("rechazar"))}</button>
          </div>
        </div>
      </div>
    `).join("");
  } catch (err) {
    avisar("avisoAdmin", err.message, false);
  }
}

async function accionAdmin(cuerpo) {
  try {
    await llamarApi("/api/admin/verificar", { method: "POST", body: cuerpo });
    avisar("avisoAdmin", t("accionHecha"), true);
    await cargarAdmin();
    if (cuerpo.uid === miCuenta.uid || cuerpo.usuario === (miPerfil && miPerfil.usuario)) {
      await jalarPerfil();
      await jalarDeLaNube();
    }
  } catch (err) {
    avisar("avisoAdmin", err.message, false);
  }
}

async function entrarConGoogle() {
  await signInWithPopup(auth, googleProvider);
}

const editores = [];
let vistaGuardar = null;
let relojVistaGuardar = null;

function correrVistaGuardar(forzar) {
  let bloque = agarrar("bloqueVistaGuardar");
  if (!bloque || !bloque.open) return;
  if (!vistaGuardar) {
    vistaGuardar = crearVistaRoblox(agarrar("vistaGuardar"), {
      idioma: () => idioma,
      alEjecutar: () => correrVistaGuardar(true)
    });
  }
  let codigo = agarrar("cajaCodigo").value;
  if (!forzar && codigo === vistaGuardar.codigo) return;
  if (!forzar && codigo.length > 400000) return;
  vistaGuardar.ejecutar(codigo);
}

function iniciarEditores() {
  const filaDe = (id) => agarrar(id) && agarrar(id).closest(".etiqueta-fila");
  let edGuardar = prepararAreaCodigo(agarrar("cajaCodigo"), {
    t,
    fila: filaDe("btnMinificarGuardar"),
    aviso: (m, ok) => avisar("avisoGuardar", m, ok),
    alArchivo: (nombre) => {
      let caja = agarrar("cajaNombre");
      if (caja && !caja.value.trim()) caja.value = nombre.replace(/\.(lua|luau|txt)$/i, "").slice(0, 60);
    }
  });
  let edOfuscar = prepararAreaCodigo(agarrar("cajaOriginal"), {
    t,
    fila: filaDe("btnMinificarOfuscar"),
    aviso: (m, ok) => avisar("avisoOfuscar", m, ok)
  });
  let edKs = prepararAreaCodigo(agarrar("ksScriptCodigo"), {
    t,
    aviso: (m, ok) => avisar("ksAvisoCodigo", m, ok)
  });
  for (let ed of [edGuardar, edOfuscar, edKs]) if (ed) editores.push(ed);
  agarrar("bloqueVistaGuardar")?.addEventListener("toggle", () => {
    if (agarrar("bloqueVistaGuardar").open) {
      correrVistaGuardar(true);
      if (vistaGuardar) vistaGuardar.ajustar();
    } else if (vistaGuardar) vistaGuardar.detener();
  });
  agarrar("cajaCodigo")?.addEventListener("input", () => {
    clearTimeout(relojVistaGuardar);
    relojVistaGuardar = setTimeout(() => correrVistaGuardar(false), 900);
  });
}

const keySystem = crearKeySystem({
  api: miApi,
  t: (k) => t(k),
  obtenerCuenta: () => miCuenta,
  iniciarSesion: () => entrarConGoogle().catch(() => {}),
  ofuscar: (codigo) => ofuscarCodigo(minificarLua(codigo), "1")
});

const panelIa = crearPanelIa({
  api: miApi,
  t: (k) => t(k),
  obtenerCuenta: () => miCuenta
});

crearBuscador({
  api: miApi,
  t: (k) => t(k),
  entrada: agarrar("cajaBuscarPerfil"),
  resultados: agarrar("resultadosBuscar"),
  enlace: (u) => "perfil.html?u=" + encodeURIComponent(u)
});

function iniciarEventosPerfil() {
  armarGridRedes();
  agarrar("tabPerfil")?.addEventListener("click", () => {
    cambiarTab("perfil");
    if (esAdmin()) cargarAdmin();
  });
  agarrar("panelPerfil")?.addEventListener("input", (e) => {
    if (e.target.closest("#cajaVideoVerif, #cajaQuitarUsuario")) return;
    pintarVistaPerfil();
  });
  agarrar("panelPerfil")?.addEventListener("change", (e) => {
    if (e.target.name === "visPerfil") pintarVistaPerfil();
  });
  agarrar("btnGuardarPerfil")?.addEventListener("click", guardarPerfil);
  agarrar("btnEnviarVerif")?.addEventListener("click", enviarVerificacion);
  agarrar("btnRecargarAdmin")?.addEventListener("click", cargarAdmin);
  agarrar("listaAdmin")?.addEventListener("click", (e) => {
    let btn = e.target.closest("button[data-admin]");
    if (!btn) return;
    let card = btn.closest("[data-uid]");
    if (!card) return;
    accionAdmin({ uid: card.getAttribute("data-uid"), accion: btn.getAttribute("data-admin") });
  });
  agarrar("btnQuitarVerif")?.addEventListener("click", () => {
    let usuario = limpiarUsuario(agarrar("cajaQuitarUsuario").value);
    if (!validarUsuario(usuario)) return avisar("avisoAdmin", t("errUsuario"), false);
    accionAdmin({ usuario, accion: "quitar" });
  });
  agarrar("btnIrVerif")?.addEventListener("click", () => {
    cambiarTab("perfil");
    agarrar("cajaVideoVerif")?.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

function abrirModalLegal(tipo) {
  let modal = agarrar("ventanaLegal");
  let titulo = agarrar("tituloModal");
  let cuerpo = agarrar("cuerpoModal");
  if (!modal || !titulo || !cuerpo) return;

  if (tipo === "privacy") {
    titulo.textContent = t("legalPrivacyTit");
    cuerpo.innerHTML = t("legalPrivacyHtml");
  } else if (tipo === "terms") {
    titulo.textContent = t("legalTermsTit");
    cuerpo.innerHTML = t("legalTermsHtml");
  } else {
    titulo.textContent = t("legalAbuseTit");
    cuerpo.innerHTML = t("legalAbuseHtml");
  }
  modal.hidden = false;
}

function cerrarModalLegal() {
  let modal = agarrar("ventanaLegal");
  if (modal) modal.hidden = true;
}

function iniciarEventos() {
  agarrar("btnIdioma")?.addEventListener("click", () => {
    idioma = idioma === "es" ? "en" : "es";
    localStorage.setItem(claveIdioma, idioma);
    aplicarIdioma();
  });

  agarrar("btnArriba")?.addEventListener("click", () => {
    cambiarTab("generar");
    agarrar("cajaLink")?.focus();
  });

  agarrar("tabGenerar")?.addEventListener("click", () => cambiarTab("generar"));
  agarrar("tabGuardar")?.addEventListener("click", () => cambiarTab("guardar"));
  agarrar("tabOfuscar")?.addEventListener("click", () => cambiarTab("ofuscar"));
  agarrar("tabKey")?.addEventListener("click", () => {
    cambiarTab("key");
    keySystem.alAbrir();
  });
  agarrar("tabPro")?.addEventListener("click", () => cambiarTab("pro"));
  agarrar("tabIa")?.addEventListener("click", () => {
    cambiarTab("ia");
    panelIa.alAbrir();
  });

  let ultimoLoadstring = "";
  agarrar("btnGenerar")?.addEventListener("click", () => {
    let enlace = agarrar("cajaLink").value.trim();
    if (!/^https?:\/\/.+/i.test(enlace)) {
      agarrar("textoResultado").textContent = t("linkInvalido");
      agarrar("btnCopiarLink").hidden = true;
      agarrar("btnGuardarLink").hidden = true;
      ultimoLoadstring = "";
      return;
    }
    ultimoLoadstring = `loadstring(game:HttpGet("${enlace}"))()`;
    agarrar("textoResultado").textContent = ultimoLoadstring;
    agarrar("btnCopiarLink").hidden = false;
    agarrar("btnGuardarLink").hidden = false;
  });

  agarrar("btnCopiarLink")?.addEventListener("click", (e) => {
    copiarTexto(ultimoLoadstring, e.currentTarget);
  });

  agarrar("btnGuardarLink")?.addEventListener("click", (e) => {
    if (!ultimoLoadstring) return;
    let lista = [];
    try {
      lista = JSON.parse(localStorage.getItem(claveLocal) || "[]");
      if (!Array.isArray(lista)) lista = [];
    } catch {
      lista = [];
    }
    lista.unshift({ loadstring: ultimoLoadstring, fecha: Date.now() });
    localStorage.setItem(claveLocal, JSON.stringify(lista.slice(0, 50)));
    let sp = e.currentTarget.querySelector("span") || e.currentTarget;
    let orig = sp.textContent;
    sp.textContent = t("guardadoLocal");
    setTimeout(() => { sp.textContent = orig; }, 1400);
  });

  agarrar("btnTutorialImgur")?.addEventListener("click", () => {
    let caja = agarrar("cajaTutorialImgur");
    if (caja) caja.hidden = !caja.hidden;
  });

  agarrar("cajaPortada")?.addEventListener("input", (e) => {
    actualizarPreviewPortada(e.target.value);
  });

  agarrar("btnMinificarGuardar")?.addEventListener("click", () => {
    let area = agarrar("cajaCodigo");
    if (!area.value.trim()) {
      avisar("avisoGuardar", t("pegaCodigo"), false);
      return;
    }
    area.value = minificarLua(area.value);
    avisar("avisoGuardar", t("minificadoOk"), true);
  });

  agarrar("btnSubir")?.addEventListener("click", subirOEditarScript);
  agarrar("btnCancelarEdicion")?.addEventListener("click", cancelarEdicion);
  agarrar("cajaBuscar")?.addEventListener("input", pintarListaScripts);
  agarrar("listaScripts")?.addEventListener("click", manejarAccionScript);

  let ultimoOfuscado = "";
  agarrar("selectNivel")?.addEventListener("change", (e) => {
    agarrar("grupoFecha").hidden = e.target.value !== "3";
  });

  agarrar("btnMinificarOfuscar")?.addEventListener("click", () => {
    let area = agarrar("cajaOriginal");
    if (!area.value.trim()) {
      avisar("avisoOfuscar", t("pegaCodigo"), false);
      return;
    }
    area.value = minificarLua(area.value);
    avisar("avisoOfuscar", t("minificadoOk"), true);
  });

  agarrar("btnOfuscar")?.addEventListener("click", () => {
    let codigo = agarrar("cajaOriginal").value.trim();
    let nivel = agarrar("selectNivel").value;
    let fecha = agarrar("cajaFecha").value;
    let placeId = agarrar("cajaPlaceId").value.trim();

    if (!codigo) {
      avisar("avisoOfuscar", t("pegaCodigo"), false);
      return;
    }
    if ((nivel === "2" || nivel === "3") && !esPro) {
      avisar("avisoOfuscar", t("soloProNivel"), false);
      return;
    }
    if (nivel === "3" && !fecha) {
      avisar("avisoOfuscar", t("fechaRequerida"), false);
      return;
    }
    if (placeId) {
      if (!esPro) {
        avisar("avisoOfuscar", t("soloProPlaceId"), false);
        return;
      }
      if (!/^\d+$/.test(placeId)) {
        avisar("avisoOfuscar", t("placeIdInvalido"), false);
        return;
      }
    }

    ultimoOfuscado = ofuscarCodigo(codigo, nivel, fecha, placeId);
    agarrar("textoOfuscado").textContent = ultimoOfuscado;
    agarrar("btnCopiarOfuscado").hidden = false;
    agarrar("btnBajarOfuscado").hidden = false;
    agarrar("btnEnviarGuardar").hidden = false;
    avisar("avisoOfuscar", t("ofuListo"), true);
  });

  agarrar("btnCopiarOfuscado")?.addEventListener("click", (e) => {
    copiarTexto(ultimoOfuscado, e.currentTarget);
  });

  agarrar("btnBajarOfuscado")?.addEventListener("click", () => {
    if (ultimoOfuscado) descargarLua("obfuscated_script", ultimoOfuscado);
  });

  agarrar("btnEnviarGuardar")?.addEventListener("click", () => {
    if (!ultimoOfuscado) return;
    cancelarEdicion();
    agarrar("cajaCodigo").value = ultimoOfuscado;
    cambiarTab("guardar");
  });

  let ultimaKey = "";
  agarrar("btnGenerarKey")?.addEventListener("click", () => {
    let estilo = agarrar("selectKeyEstilo")?.value || "fluent";
    let titulo = agarrar("cajaKeyTitulo").value.trim();
    let link = agarrar("cajaKeyLink").value.trim();
    let valor = agarrar("cajaKeyValor").value.trim();
    let scriptUser = agarrar("cajaKeyScript").value.trim();

    if (!valor || !scriptUser) {
      avisar("avisoKey", t("keyFaltanDatos"), false);
      return;
    }

    ultimaKey = construirPlantillaKey(estilo, titulo, link, valor, scriptUser);
    agarrar("textoKeySalida").textContent = ultimaKey;
    agarrar("btnCopiarKey").hidden = false;
    agarrar("btnBajarKey").hidden = false;
    agarrar("btnOfuscarKey").hidden = false;
    avisar("avisoKey", t("keyGeneradaOk"), true);
  });

  agarrar("btnCopiarKey")?.addEventListener("click", (e) => {
    copiarTexto(ultimaKey, e.currentTarget);
  });

  agarrar("btnBajarKey")?.addEventListener("click", () => {
    if (ultimaKey) descargarLua(agarrar("cajaKeyTitulo").value.trim() || "key_system", ultimaKey);
  });

  agarrar("btnOfuscarKey")?.addEventListener("click", () => {
    if (!ultimaKey) return;
    agarrar("cajaOriginal").value = ultimaKey;
    cambiarTab("ofuscar");
  });

  agarrar("btnActivarPro")?.addEventListener("click", iniciarPro);

  agarrar("btnGoogle")?.addEventListener("click", async () => {
    avisar("errorLogin", "");
    try {
      await entrarConGoogle();
    } catch (err) {
      avisar("errorLogin", err.message, false);
    }
  });

  agarrar("btnSalir")?.addEventListener("click", async () => {
    await signOut(auth);
  });

  document.querySelectorAll("[data-modal]").forEach((btn) => {
    btn.addEventListener("click", () => abrirModalLegal(btn.getAttribute("data-modal")));
  });
  agarrar("btnCerrarModal")?.addEventListener("click", cerrarModalLegal);
  agarrar("ventanaLegal")?.addEventListener("click", (e) => {
    if (e.target.id === "ventanaLegal") cerrarModalLegal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarModalLegal();
  });
}

prepararCursor();
prepararMusica();
prepararPantallaCarga();
iniciarEventos();
iniciarEventosPerfil();
keySystem.iniciar();
iniciarEditores();
aplicarIdioma();
cambiarTab("generar");

onAuthStateChanged(auth, async (user) => {
  miCuenta = user || null;

  if (miCuenta) {
    let foto = agarrar("fotoUsuario");
    let nombre = agarrar("nombreUsuario");
    let correo = agarrar("correoUsuario");
    if (foto) foto.src = miCuenta.photoURL || "";
    if (nombre) nombre.textContent = miCuenta.displayName || "Usuario";
    if (correo) correo.textContent = miCuenta.email || "";

    cambiarTab(tabActual);
    await jalarDeLaNube();
    await jalarPerfil();
    keySystem.alCambiarCuenta();
    panelIa.alCambiarCuenta();
    await canjearProSiVuelve();
    if (new URLSearchParams(window.location.search).get("admin") === "1" && esAdmin()) {
      cambiarTab("perfil");
      await cargarAdmin();
      agarrar("panelAdmin")?.scrollIntoView({ behavior: "smooth" });
    }
  } else {
    esPro = false;
    proHasta = 0;
    misScripts = [];
    miPerfil = null;
    miVerif = { verificadoHasta: 0, solicitud: null };
    proPorVerif = false;
    miAdmin = false;
    pintarPerfil();
    cancelarEdicion();
    pintarEstadoPro();
    pintarListaScripts();
    cambiarTab(tabActual);
    keySystem.alCambiarCuenta();
    panelIa.alCambiarCuenta();
  }
});
