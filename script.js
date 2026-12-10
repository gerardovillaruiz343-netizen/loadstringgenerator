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
const claveIdioma = "loadstring_generator_lang";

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
    guardado: "Guardado",
    copiar: "Copiar",
    copiado: "Copiado",
    ponLink: "Pon un link primero.",
    titKey: "Generador de Key System",
    subKey: "Crea una plantilla Luau con ventana de llave para monetizar tus propios scripts.",
    lblKeyEstilo: "Estilo visual de la interfaz (solo Key System)",
    optKeyFluent: "Fluent — Acrílico moderno (Windows 11)",
    optKeyWindui: "WindUI — Minimalista oscuro redondeado",
    optKeyLinoria: "Linoria — Clásico compacto con bordes finos",
    optKeyRayfield: "Rayfield — Tarjetas oscuras estilo Sirius",
    lblKeyTitulo: "Nombre de tu Hub / Script",
    phKeyTitulo: "Ej: MiHub VIP",
    lblKeyLink: "Enlace para conseguir la Key (LootLabs, Discord, etc.)",
    lblKeyValor: "Llave válida",
    phKeyValor: "Ej: VIP-2026-KEY",
    lblKeyScript: "Código o Loadstring a ejecutar si la llave es correcta",
    btnGenerarKey: "Generar plantilla Key System",
    keyVacio: "Aquí aparecerá tu script con Key System...",
    enviarOfuscar: "Enviar a Ofuscar",
    keyFaltanDatos: "Completa el enlace de la key, la llave válida y el código a ejecutar.",
    keyListo: "Plantilla de Key System lista para usar.",
    titLogin: "Inicia sesión para continuar",
    subLogin: "Necesitas una cuenta de Google para sincronizar scripts en la nube, ofuscar código y activar el Plan Pro.",
    btnGoogle: "Iniciar sesión con Google",
    legalPre: "Al continuar aceptas los",
    legalY: "y la",
    terminos: "Términos de Uso",
    privacidad: "Política de Privacidad",
    abuso: "Reportar Abuso / DMCA",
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
    phCodigo: "Pega tu código aquí...",
    minificar: "Minificar Lua",
    minificadoOk: "Código minificado correctamente.",
    minificadoVacio: "Pega código Lua/Luau primero para minificar.",
    lblAntiNav: "Protección anti-navegador (bloquea Chrome/Edge en /raw/)",
    btnSubir: "Guardar código y crear link",
    btnGuardarCambios: "Guardar cambios en el mismo link",
    tusCodigos: "Tus códigos",
    phBuscar: "Buscar por nombre o link...",
    sinScripts: "Todavía no guardas ningún código.",
    sinCoincidencias: "No hay scripts que coincidan con tu búsqueda.",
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
    planGratis: "Plan Gratis",
    gratis: "Gratis",
    btnDesbloquearPro: "Desbloquear Pro 24h",
    btnRenovarPro: "Renovar Pro 24h",
    thFuncion: "Función",
    thGratis: "Gratis",
    fScripts: "Scripts en la nube",
    gScripts: "Hasta 10",
    pScripts: "Ilimitados",
    fPeso: "Tamaño máximo",
    fEditar: "Editar sin cambiar link",
    fPausar: "Activar / Pausar script",
    fCustom: "Link personalizado /raw/",
    fAntiNav: "Protección anti-navegador",
    fStats: "Estadísticas de ejecuciones",
    fOfu: "Ofuscador Nivel 2/3 + PlaceId",
    gOfu: "Solo Nivel 1",
    pOfu: "Todos + PlaceId",
    si: "Sí",
    no: "No",
    notaPie: "LoadstringGenerator es una herramienta independiente para alojar, formatear y ofuscar scripts Lua/Luau. No está afiliada, asociada ni respaldada por Roblox Corporation.",
    ejecuciones: "ejecuciones",
    pausado: "Pausado",
    pausar: "Pausar",
    activar: "Activar",
    compartir: "Página /s/",
    codigo: "Código",
    editar: "Editar",
    eliminar: "Eliminar",
    cargandoTxt: "Cargando...",
    borrandoTxt: "Borrando...",
    subiendoTxt: "Subiendo...",
    actualizandoTxt: "Actualizando...",
    preparandoTxt: "Preparando enlace...",
    esperandoLoot: "Esperando confirmación del servidor de LootLabs...",
    proActivado: "Plan Pro activado por 24 horas.",
    errorPlaceId: "El PlaceId debe contener solo números.",
    errorPlaceIdPro: "El bloqueo por PlaceId es solo para Plan Pro.",
    errorImgur: "La portada debe ser un enlace válido de Imgur (https://i.imgur.com/...).",
    errorEditarPro: "Editar sin cambiar el link es solo para Plan Pro.",
    errorPausaPro: "Activar o pausar scripts es solo para Plan Pro.",
    scriptGuardado: "Link /raw/ y página /s/ creados en la nube.",
    scriptActualizado: "Script actualizado sin cambiar el link.",
    scriptBorrado: "Script borrado del servidor.",
    scriptPausadoOk: "Script pausado temporalmente.",
    scriptActivadoOk: "Script reactivado correctamente.",
    legalPrivacy: "<p><strong>1. Datos que recopilamos:</strong> Al iniciar sesión con Google mediante Firebase Authentication, recibimos tu nombre, correo electrónico, foto de perfil y tu identificador único (UID). No usamos cookies de publicidad ni analíticas de terceros.</p><p><strong>2. Almacenamiento en la nube:</strong> Los scripts, su portada de Imgur y su índice se guardan en Cloudflare Workers KV asociados a tu UID para sincronizarse entre dispositivos.</p><p><strong>3. Uso y terceros:</strong> Los datos se procesan mediante Google Firebase (autenticación), Cloudflare (alojamiento) e Imgur (si decides enlazar una portada). Los enlaces de desbloqueo Pro se abren en LootLabs bajo sus propias políticas.</p><p><strong>4. Eliminación de datos:</strong> Puedes eliminar cualquier script del servidor en cualquier momento con el botón Eliminar.</p>",
    legalTerms: "<p><strong>1. Responsabilidad del usuario:</strong> Eres el único responsable del código y las portadas que almacenas, ofuscas y compartes mediante LoadstringGenerator.</p><p><strong>2. Contenido prohibido:</strong> Está prohibido subir malware, scripts para robar cuentas o credenciales, phishing, contenido ilegal o material con derechos de autor sin permiso.</p><p><strong>3. Límites y Plan Pro:</strong> El plan Gratis permite hasta 10 scripts y 100 KB por archivo; el Plan Pro amplía límites durante 24 horas completando el enlace oficial de LootLabs sin bypassers.</p><p><strong>4. Enlaces públicos:</strong> Los enlaces /raw/ y /s/ son públicos; no guardes contraseñas ni datos personales en tus scripts.</p>",
    legalAbuse: "<p>Si encuentras un enlace <strong>/raw/</strong> o <strong>/s/</strong> con código malicioso, phishing, datos privados o material con derechos de autor (DMCA), repórtalo para retirarlo.</p><p><strong>Correo de contacto:</strong> <a class='correo-modal' href='mailto:soporte.loadstring@gmail.com'>soporte.loadstring@gmail.com</a></p><p>Incluye el enlace exacto <code>/raw/...</code> o <code>/s/...</code> y el motivo del reporte.</p>"
  },
  en: {
    entrar: "Enter",
    cargando: "Loading...",
    btnArriba: "Generate loadstring",
    tabGenerar: "Generate",
    tabGuardar: "Cloud Save",
    tabOfuscar: "Obfuscate",
    tabKey: "Key System",
    tabPro: "Pro Plan",
    titGenerar: "Generate Loadstring",
    subGenerar: "Paste a raw link to turn it into a ready-to-run Roblox command.",
    lblLink: "Script URL",
    btnGenerar: "Generate loadstring",
    resVacio: "Your generated loadstring will appear here...",
    guardar: "Save",
    guardado: "Saved",
    copiar: "Copy",
    copiado: "Copied",
    ponLink: "Paste a link first.",
    titKey: "Key System Builder",
    subKey: "Generate a ready-to-use Luau Key System UI to monetize your own scripts.",
    lblKeyEstilo: "Key System UI style (does not modify your script)",
    optKeyFluent: "Fluent — Modern acrylic (Windows 11)",
    optKeyWindui: "WindUI — Sleek dark minimalist",
    optKeyLinoria: "Linoria — Classic compact sharp borders",
    optKeyRayfield: "Rayfield — Sirius-style dark cards",
    lblKeyTitulo: "Hub / Script Name",
    phKeyTitulo: "Ex: MyHub VIP",
    lblKeyLink: "Get Key Link (LootLabs, Discord, etc.)",
    lblKeyValor: "Valid Key",
    phKeyValor: "Ex: VIP-2026-KEY",
    lblKeyScript: "Code or Loadstring to execute on valid key",
    btnGenerarKey: "Generate Key System Template",
    keyVacio: "Your Key System Luau script will appear here...",
    enviarOfuscar: "Send to Obfuscator",
    keyFaltanDatos: "Fill in the key link, valid key, and script to execute.",
    keyListo: "Key System template ready.",
    titLogin: "Sign in to continue",
    subLogin: "Sign in with Google to sync scripts across devices, obfuscate code, and unlock Pro.",
    btnGoogle: "Sign in with Google",
    legalPre: "By continuing you accept the",
    legalY: "and",
    terminos: "Terms of Use",
    privacidad: "Privacy Policy",
    abuso: "Report Abuse / DMCA",
    salir: "Sign out",
    titGuardar: "Cloud Script Hosting",
    titEditar: "Edit Existing Script",
    subGuardar: "Your scripts sync across all devices and generate a public share page with cover image.",
    cancelar: "Cancel",
    lblNombre: "Script name",
    phNombre: "Ex: MyScriptV1",
    lblAlias: "Custom link (/raw/your-name)",
    phAlias: "my-vip-script (optional)",
    lblPortada: "Script or game cover image (Imgur, optional)",
    verTutorialImgur: "How to upload on Imgur?",
    tutImgurTit: "Quick tutorial to upload your cover via Imgur",
    abrirImgur: "Open Imgur",
    pasoImgur1: "Click Open Imgur and upload your script banner or a Roblox game screenshot.",
    pasoImgur2: "Once uploaded, long-press (mobile) or right-click (PC) the image and pick Copy image address.",
    pasoImgur3: "Make sure the URL starts with https://i.imgur.com/ and ends in .png, .jpg or .webp, then paste it above.",
    lblCodigo: "Lua / Luau Code",
    phCodigo: "Paste your code here...",
    minificar: "Minify Lua",
    minificadoOk: "Code minified successfully.",
    minificadoVacio: "Paste Lua/Luau code first to minify.",
    lblAntiNav: "Anti-browser protection (blocks Chrome/Edge on /raw/)",
    btnSubir: "Save code & create link",
    btnGuardarCambios: "Save changes on same link",
    tusCodigos: "Your scripts",
    phBuscar: "Search by name or link...",
    sinScripts: "You have not saved any scripts yet.",
    sinCoincidencias: "No scripts match your search.",
    titOfuscar: "Obfuscate Code",
    subOfuscar: "Choose your protection level; the output runs identically to the original.",
    lblNivel: "Obfuscation level",
    optN1: "Level 1 - Fast (Free)",
    optN2: "Level 2 - Dual layer + decoys (Pro)",
    optN3: "Level 3 - Multi-layer + expiration date (Pro)",
    lblFecha: "Script expiration date",
    lblPlaceId: "Lock to specific game (optional PlaceId)",
    phPlaceId: "Ex: 2753915549 (leave blank for any game)",
    lblOriginal: "Original code",
    btnOfuscar: "Obfuscate code",
    ofuVacio: "Your obfuscated code will appear here...",
    crearLinkRaw: "Create raw link",
    titPro: "Pro Plan (24 Hours Free)",
    subPro: "Complete one quick LootLabs link to unlock all Pro features for 24 hours.",
    avisoAdblock: "Disable your ad blocker (AdBlock, Brave Shields, or Private DNS) before continuing, otherwise LootLabs will load as a blank page.",
    estadoActual: "Current status",
    planGratis: "Free Plan",
    gratis: "Free",
    btnDesbloquearPro: "Unlock Pro 24h",
    btnRenovarPro: "Renew Pro 24h",
    thFuncion: "Feature",
    thGratis: "Free",
    fScripts: "Cloud scripts",
    gScripts: "Up to 10",
    pScripts: "Unlimited",
    fPeso: "Max file size",
    fEditar: "Edit without changing link",
    fPausar: "Enable / Pause script",
    fCustom: "Custom /raw/ link",
    fAntiNav: "Anti-browser protection",
    fStats: "Execution stats",
    fOfu: "Obfuscator Level 2/3 + PlaceId",
    gOfu: "Level 1 only",
    pOfu: "All + PlaceId",
    si: "Yes",
    no: "No",
    notaPie: "LoadstringGenerator is an independent tool for hosting, formatting, and obfuscating Lua/Luau scripts. Not affiliated with or endorsed by Roblox Corporation.",
    ejecuciones: "runs",
    pausado: "Paused",
    pausar: "Pause",
    activar: "Enable",
    compartir: "Share /s/",
    codigo: "Code",
    editar: "Edit",
    eliminar: "Delete",
    cargandoTxt: "Loading...",
    borrandoTxt: "Deleting...",
    subiendoTxt: "Uploading...",
    actualizandoTxt: "Updating...",
    preparandoTxt: "Preparing link...",
    esperandoLoot: "Waiting for LootLabs server confirmation...",
    proActivado: "Pro Plan activated for 24 hours.",
    errorPlaceId: "PlaceId must contain numbers only.",
    errorPlaceIdPro: "PlaceId locking is a Pro Plan feature.",
    errorImgur: "Cover must be a valid Imgur link (https://i.imgur.com/...).",
    errorEditarPro: "Editing without changing the link is a Pro Plan feature.",
    errorPausaPro: "Enabling or pausing scripts is a Pro Plan feature.",
    scriptGuardado: "/raw/ link and /s/ share page created in the cloud.",
    scriptActualizado: "Script updated without changing its link.",
    scriptBorrado: "Script deleted from server.",
    scriptPausadoOk: "Script temporarily paused.",
    scriptActivadoOk: "Script enabled again.",
    legalPrivacy: "<p><strong>1. Data collected:</strong> When signing in with Google via Firebase Authentication, we receive your name, email, profile photo, and UID. We do not use third-party ad cookies.</p><p><strong>2. Cloud storage:</strong> Scripts, optional Imgur cover URLs, and your script index are stored in Cloudflare Workers KV linked to your UID to sync across devices.</p><p><strong>3. Third parties:</strong> Data is processed by Google Firebase (auth), Cloudflare (hosting), and Imgur (if you link a cover). Pro unlock links open on LootLabs under their policies.</p><p><strong>4. Deletion:</strong> You can delete any script at any time using the Delete button.</p>",
    legalTerms: "<p><strong>1. User responsibility:</strong> You are solely responsible for the code and cover images you store, obfuscate, and share through LoadstringGenerator.</p><p><strong>2. Prohibited content:</strong> Malware, account stealers, phishing, illegal content, or unauthorized copyrighted material are strictly prohibited.</p><p><strong>3. Limits & Pro Plan:</strong> Free allows up to 10 scripts and 100 KB per file; Pro unlocks higher limits for 24 hours after completing the official LootLabs link without bypassers.</p><p><strong>4. Public links:</strong> /raw/ and /s/ links are public; never store passwords or private data in scripts.</p>",
    legalAbuse: "<p>If you find a <strong>/raw/</strong> or <strong>/s/</strong> link hosting malware, phishing, private data, or DMCA-protected material, report it for removal.</p><p><strong>Contact email:</strong> <a class='correo-modal' href='mailto:soporte.loadstring@gmail.com'>soporte.loadstring@gmail.com</a></p><p>Include the exact <code>/raw/...</code> or <code>/s/...</code> link and reason.</p>"
  }
};

let idioma = localStorage.getItem(claveIdioma) || ((navigator.language || "").toLowerCase().startsWith("en") ? "en" : "es");
let miCuenta = null;
let dondeEstoy = "generar";
let miLoadstring = "";
let codigoOfuscado = "";
let codigoKey = "";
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

function t(clave) {
  return (textos[idioma] && textos[idioma][clave]) || textos.es[clave] || clave;
}

function aplicarIdioma() {
  document.documentElement.lang = idioma;
  agarrar("btnIdioma").textContent = idioma === "es" ? "EN" : "ES";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    let k = el.getAttribute("data-i18n");
    if (el.id === "textoResultado" && miLoadstring) return;
    if (el.id === "textoOfuscado" && codigoOfuscado) return;
    if (el.id === "textoKeySalida" && codigoKey) return;
    if (k && textos[idioma][k]) el.textContent = textos[idioma][k];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    let k = el.getAttribute("data-i18n-placeholder");
    if (k && textos[idioma][k]) el.placeholder = textos[idioma][k];
  });
  agarrar("tituloFormGuardar").textContent = editandoId ? t("titEditar") : t("titGuardar");
  agarrar("btnSubir").querySelector("span").textContent = editandoId ? t("btnGuardarCambios") : t("btnSubir");
  pintarEstadoPro();
  pintarLista();
}

agarrar("btnIdioma").addEventListener("click", () => {
  idioma = idioma === "es" ? "en" : "es";
  localStorage.setItem(claveIdioma, idioma);
  aplicarIdioma();
});

function guardarLocal() {
  localStorage.setItem(claveLocal, JSON.stringify(misLocales));
}

function avisar(idCaja, texto, salioBien) {
  let caja = agarrar(idCaja);
  caja.textContent = texto;
  caja.classList.toggle("bien", Boolean(salioBien));
  caja.hidden = false;
  clearTimeout(caja._reloj);
  if (salioBien) {
    caja._reloj = setTimeout(() => {
      caja.hidden = true;
    }, 4500);
  }
}

function copiar(texto, boton) {
  if (!texto) return;
  let span = boton.querySelector("span");
  let textoAntes = span ? span.textContent : boton.textContent;

  function listo() {
    if (span) {
      span.textContent = t("copiado");
    } else {
      boton.textContent = t("copiado");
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

function normalizarPortada(enlace) {
  let texto = (enlace || "").trim();
  if (!texto) return "";
  try {
    let u = new URL(texto);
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

function actualizarPreviewPortada() {
  let valor = agarrar("cajaPortada").value.trim();
  let limpio = normalizarPortada(valor);
  let caja = agarrar("previewPortada");
  let img = agarrar("imgPreviewPortada");
  if (limpio) {
    img.src = limpio;
    caja.hidden = false;
  } else {
    img.removeAttribute("src");
    caja.hidden = true;
  }
}

agarrar("cajaPortada").addEventListener("input", actualizarPreviewPortada);
agarrar("imgPreviewPortada").addEventListener("error", () => {
  agarrar("previewPortada").hidden = true;
});

agarrar("btnTutorialImgur").addEventListener("click", () => {
  let caja = agarrar("cajaTutorialImgur");
  caja.hidden = !caja.hidden;
});

function minificarLua(codigo) {
  let out = "";
  let i = 0;
  let n = codigo.length;
  while (i < n) {
    let ch = codigo[i];
    if (ch === '"' || ch === "'") {
      let q = ch;
      out += ch;
      i++;
      while (i < n) {
        let c = codigo[i];
        out += c;
        i++;
        if (c === "\\" && i < n) {
          out += codigo[i];
          i++;
        } else if (c === q) {
          break;
        }
      }
      continue;
    }
    if (ch === "[" && (codigo[i + 1] === "[" || codigo[i + 1] === "=")) {
      let j = i + 1;
      while (j < n && codigo[j] === "=") j++;
      if (j < n && codigo[j] === "[") {
        let eq = "=".repeat(j - i - 1);
        let cierre = "]" + eq + "]";
        let fin = codigo.indexOf(cierre, j + 1);
        if (fin === -1) {
          out += codigo.slice(i);
          break;
        }
        out += codigo.slice(i, fin + cierre.length);
        i = fin + cierre.length;
        continue;
      }
    }
    if (ch === "-" && codigo[i + 1] === "-") {
      if (codigo[i + 2] === "[" && (codigo[i + 3] === "[" || codigo[i + 3] === "=")) {
        let j = i + 3;
        while (j < n && codigo[j] === "=") j++;
        if (j < n && codigo[j] === "[") {
          let eq = "=".repeat(j - i - 3);
          let cierre = "]" + eq + "]";
          let fin = codigo.indexOf(cierre, j + 1);
          if (fin === -1) break;
          i = fin + cierre.length;
          continue;
        }
      }
      while (i < n && codigo[i] !== "\n") i++;
      continue;
    }
    out += ch;
    i++;
  }
  return out
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter((linea) => linea.length > 0)
    .join("\n");
}

agarrar("btnMinificarGuardar").addEventListener("click", () => {
  let campo = agarrar("cajaCodigo");
  if (!campo.value.trim()) {
    avisar("avisoGuardar", t("minificadoVacio"), false);
    return;
  }
  campo.value = minificarLua(campo.value);
  avisar("avisoGuardar", t("minificadoOk"), true);
});

agarrar("btnMinificarOfuscar").addEventListener("click", () => {
  let campo = agarrar("cajaOriginal");
  if (!campo.value.trim()) {
    avisar("avisoOfuscar", t("minificadoVacio"), false);
    return;
  }
  campo.value = minificarLua(campo.value);
  avisar("avisoOfuscar", t("minificadoOk"), true);
});

function textoTiempoRestante() {
  let falta = proHasta - Date.now();
  if (falta <= 0) return t("planGratis");
  let horas = Math.floor(falta / 3600000);
  let mins = Math.floor((falta % 3600000) / 60000);
  return (idioma === "en" ? "Pro active (" : "Pro activo (") + horas + "h " + mins + "m)";
}

function pintarEstadoPro() {
  agarrar("insigniaPro").hidden = !(miCuenta && esPro);
  let mini = agarrar("estadoPlanMini");
  mini.textContent = esPro ? "PRO" : t("gratis");
  mini.classList.toggle("pro", esPro);

  agarrar("textoEstadoPro").textContent = esPro ? textoTiempoRestante() : t("planGratis");
  agarrar("btnActivarPro").querySelector("span").textContent = esPro ? t("btnRenovarPro") : t("btnDesbloquearPro");
}

function pintarPantalla() {
  agarrar("tabGenerar").classList.toggle("activa", dondeEstoy === "generar");
  agarrar("tabGuardar").classList.toggle("activa", dondeEstoy === "guardar");
  agarrar("tabOfuscar").classList.toggle("activa", dondeEstoy === "ofuscar");
  agarrar("tabKey").classList.toggle("activa", dondeEstoy === "key");
  agarrar("tabPro").classList.toggle("activa", dondeEstoy === "pro");

  agarrar("panelGenerar").hidden = dondeEstoy !== "generar";
  agarrar("panelKey").hidden = dondeEstoy !== "key";

  if (dondeEstoy === "generar" || dondeEstoy === "key") {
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
agarrar("tabKey").addEventListener("click", () => cambiarTab("key"));
agarrar("tabPro").addEventListener("click", () => cambiarTab("pro"));

function armarLoadstring() {
  let link = agarrar("cajaLink").value.trim();
  let salida = agarrar("textoResultado");

  if (!link) {
    miLoadstring = "";
    salida.textContent = t("ponLink");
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
  span.textContent = t("guardado");
  setTimeout(() => {
    span.textContent = t("guardar");
  }, 1500);
});

function escaparLua(texto) {
  return String(texto || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r?\n/g, " ");
}

function construirPlantillaKey(estilo, titulo, link, llave, payload) {
  const baseComun = [
    'local KEY_TITLE = "' + escaparLua(titulo) + '"',
    'local KEY_LINK = "' + escaparLua(link) + '"',
    'local VALID_KEY = "' + escaparLua(llave) + '"',
    'local Players = game:GetService("Players")',
    'local CoreGui = game:GetService("CoreGui")',
    'local UserInputService = game:GetService("UserInputService")',
    'local parentGui = (pcall(function() return CoreGui.Name end) and CoreGui) or Players.LocalPlayer:WaitForChild("PlayerGui")',
    'local old = parentGui:FindFirstChild("LGKeySystem")',
    'if old then old:Destroy() end',
    'local gui = Instance.new("ScreenGui")',
    'gui.Name = "LGKeySystem"',
    'gui.ResetOnSpawn = false',
    'gui.ZIndexBehavior = Enum.ZIndexBehavior.Sibling',
    'gui.Parent = parentGui',
    'local function makeDraggable(handle, target)',
    '  local dragging, dragInput, dragStart, startPos',
    '  handle.InputBegan:Connect(function(input)',
    '    if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then',
    '      dragging = true',
    '      dragStart = input.Position',
    '      startPos = target.Position',
    '      input.Changed:Connect(function()',
    '        if input.UserInputState == Enum.UserInputState.End then dragging = false end',
    '      end)',
    '    end',
    '  end)',
    '  handle.InputChanged:Connect(function(input)',
    '    if input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch then',
    '      dragInput = input',
    '    end',
    '  end)',
    '  UserInputService.InputChanged:Connect(function(input)',
    '    if input == dragInput and dragging then',
    '      local delta = input.Position - dragStart',
    '      target.Position = UDim2.new(startPos.X.Scale, startPos.X.Offset + delta.X, startPos.Y.Scale, startPos.Y.Offset + delta.Y)',
    '    end',
    '  end)',
    'end'
  ];

  const temas = {
    fluent: [
      'local frame = Instance.new("Frame", gui)',
      'frame.Size = UDim2.new(0, 380, 0, 232)',
      'frame.Position = UDim2.new(0.5, -190, 0.5, -116)',
      'frame.BackgroundColor3 = Color3.fromRGB(28, 28, 34)',
      'frame.BackgroundTransparency = 0.08',
      'frame.BorderSizePixel = 0',
      'Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 10)',
      'local fStroke = Instance.new("UIStroke", frame)',
      'fStroke.Color = Color3.fromRGB(80, 82, 96)',
      'fStroke.Transparency = 0.35',
      'fStroke.Thickness = 1',
      'local topBar = Instance.new("Frame", frame)',
      'topBar.Size = UDim2.new(1, 0, 0, 44)',
      'topBar.BackgroundTransparency = 1',
      'makeDraggable(topBar, frame)',
      'local divider = Instance.new("Frame", topBar)',
      'divider.Size = UDim2.new(1, 0, 0, 1)',
      'divider.Position = UDim2.new(0, 0, 1, -1)',
      'divider.BackgroundColor3 = Color3.fromRGB(64, 66, 78)',
      'divider.BackgroundTransparency = 0.35',
      'divider.BorderSizePixel = 0',
      'local title = Instance.new("TextLabel", topBar)',
      'title.Size = UDim2.new(1, -56, 0, 22)',
      'title.Position = UDim2.new(0, 16, 0, 6)',
      'title.BackgroundTransparency = 1',
      'title.Text = KEY_TITLE',
      'title.TextXAlignment = Enum.TextXAlignment.Left',
      'title.TextColor3 = Color3.fromRGB(245, 245, 250)',
      'title.Font = Enum.Font.GothamBold',
      'title.TextSize = 15',
      'local sub = Instance.new("TextLabel", topBar)',
      'sub.Size = UDim2.new(1, -56, 0, 14)',
      'sub.Position = UDim2.new(0, 16, 0, 25)',
      'sub.BackgroundTransparency = 1',
      'sub.Text = "Fluent Key System"',
      'sub.TextXAlignment = Enum.TextXAlignment.Left',
      'sub.TextColor3 = Color3.fromRGB(155, 160, 175)',
      'sub.Font = Enum.Font.Gotham',
      'sub.TextSize = 11',
      'local closeBtn = Instance.new("TextButton", topBar)',
      'closeBtn.Size = UDim2.new(0, 28, 0, 28)',
      'closeBtn.Position = UDim2.new(1, -38, 0, 8)',
      'closeBtn.BackgroundColor3 = Color3.fromRGB(44, 44, 54)',
      'closeBtn.BackgroundTransparency = 0.25',
      'closeBtn.Text = "X"',
      'closeBtn.TextColor3 = Color3.fromRGB(215, 215, 225)',
      'closeBtn.Font = Enum.Font.GothamMedium',
      'closeBtn.TextSize = 12',
      'Instance.new("UICorner", closeBtn).CornerRadius = UDim.new(0, 6)',
      'local lbl = Instance.new("TextLabel", frame)',
      'lbl.Size = UDim2.new(1, -32, 0, 18)',
      'lbl.Position = UDim2.new(0, 16, 0, 56)',
      'lbl.BackgroundTransparency = 1',
      'lbl.Text = "Enter your key"',
      'lbl.TextXAlignment = Enum.TextXAlignment.Left',
      'lbl.TextColor3 = Color3.fromRGB(200, 204, 216)',
      'lbl.Font = Enum.Font.GothamMedium',
      'lbl.TextSize = 12',
      'local box = Instance.new("TextBox", frame)',
      'box.Size = UDim2.new(1, -32, 0, 38)',
      'box.Position = UDim2.new(0, 16, 0, 78)',
      'box.BackgroundColor3 = Color3.fromRGB(38, 38, 46)',
      'box.TextColor3 = Color3.fromRGB(255, 255, 255)',
      'box.PlaceholderColor3 = Color3.fromRGB(130, 134, 148)',
      'box.PlaceholderText = "Paste key here..."',
      'box.Text = ""',
      'box.TextXAlignment = Enum.TextXAlignment.Left',
      'box.Font = Enum.Font.Gotham',
      'box.TextSize = 13',
      'box.ClearTextOnFocus = false',
      'Instance.new("UICorner", box).CornerRadius = UDim.new(0, 6)',
      'Instance.new("UIPadding", box).PaddingLeft = UDim.new(0, 10)',
      'local bStroke = Instance.new("UIStroke", box)',
      'bStroke.Color = Color3.fromRGB(76, 78, 92)',
      'bStroke.Thickness = 1',
      'local accentLine = Instance.new("Frame", box)',
      'accentLine.Size = UDim2.new(1, 0, 0, 2)',
      'accentLine.Position = UDim2.new(0, -10, 1, -2)',
      'accentLine.BackgroundColor3 = Color3.fromRGB(96, 205, 255)',
      'accentLine.BorderSizePixel = 0',
      'local status = Instance.new("TextLabel", frame)',
      'status.Size = UDim2.new(1, -32, 0, 20)',
      'status.Position = UDim2.new(0, 16, 0, 124)',
      'status.BackgroundTransparency = 1',
      'status.Text = ""',
      'status.TextXAlignment = Enum.TextXAlignment.Left',
      'status.TextColor3 = Color3.fromRGB(255, 118, 122)',
      'status.Font = Enum.Font.GothamMedium',
      'status.TextSize = 12',
      'local getBtn = Instance.new("TextButton", frame)',
      'getBtn.Size = UDim2.new(0.48, -14, 0, 38)',
      'getBtn.Position = UDim2.new(0, 16, 1, -54)',
      'getBtn.BackgroundColor3 = Color3.fromRGB(45, 45, 55)',
      'getBtn.TextColor3 = Color3.fromRGB(240, 240, 246)',
      'getBtn.Text = "Get Key"',
      'getBtn.Font = Enum.Font.GothamMedium',
      'getBtn.TextSize = 13',
      'Instance.new("UICorner", getBtn).CornerRadius = UDim.new(0, 6)',
      'local gStroke = Instance.new("UIStroke", getBtn)',
      'gStroke.Color = Color3.fromRGB(78, 80, 94)',
      'gStroke.Thickness = 1',
      'local checkBtn = Instance.new("TextButton", frame)',
      'checkBtn.Size = UDim2.new(0.48, -14, 0, 38)',
      'checkBtn.Position = UDim2.new(0.52, -2, 1, -54)',
      'checkBtn.BackgroundColor3 = Color3.fromRGB(96, 205, 255)',
      'checkBtn.TextColor3 = Color3.fromRGB(16, 20, 26)',
      'checkBtn.Text = "Verify Key"',
      'checkBtn.Font = Enum.Font.GothamBold',
      'checkBtn.TextSize = 13',
      'Instance.new("UICorner", checkBtn).CornerRadius = UDim.new(0, 6)'
    ],

    windui: [
      'local frame = Instance.new("Frame", gui)',
      'frame.Size = UDim2.new(0, 376, 0, 240)',
      'frame.Position = UDim2.new(0.5, -188, 0.5, -120)',
      'frame.BackgroundColor3 = Color3.fromRGB(16, 16, 20)',
      'frame.BorderSizePixel = 0',
      'Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 14)',
      'local fStroke = Instance.new("UIStroke", frame)',
      'fStroke.Color = Color3.fromRGB(44, 44, 54)',
      'fStroke.Thickness = 1.2',
      'local topBar = Instance.new("Frame", frame)',
      'topBar.Size = UDim2.new(1, 0, 0, 48)',
      'topBar.BackgroundColor3 = Color3.fromRGB(22, 22, 28)',
      'topBar.BorderSizePixel = 0',
      'Instance.new("UICorner", topBar).CornerRadius = UDim.new(0, 14)',
      'makeDraggable(topBar, frame)',
      'local topMask = Instance.new("Frame", topBar)',
      'topMask.Size = UDim2.new(1, 0, 0, 14)',
      'topMask.Position = UDim2.new(0, 0, 1, -14)',
      'topMask.BackgroundColor3 = Color3.fromRGB(22, 22, 28)',
      'topMask.BorderSizePixel = 0',
      'local dot = Instance.new("Frame", topBar)',
      'dot.Size = UDim2.new(0, 10, 0, 10)',
      'dot.Position = UDim2.new(0, 16, 0.5, -5)',
      'dot.BackgroundColor3 = Color3.fromRGB(99, 102, 241)',
      'dot.BorderSizePixel = 0',
      'Instance.new("UICorner", dot).CornerRadius = UDim.new(1, 0)',
      'local title = Instance.new("TextLabel", topBar)',
      'title.Size = UDim2.new(1, -120, 1, 0)',
      'title.Position = UDim2.new(0, 34, 0, 0)',
      'title.BackgroundTransparency = 1',
      'title.Text = KEY_TITLE',
      'title.TextXAlignment = Enum.TextXAlignment.Left',
      'title.TextColor3 = Color3.fromRGB(250, 250, 255)',
      'title.Font = Enum.Font.GothamBold',
      'title.TextSize = 15',
      'local pill = Instance.new("TextLabel", topBar)',
      'pill.Size = UDim2.new(0, 44, 0, 20)',
      'pill.Position = UDim2.new(1, -86, 0.5, -10)',
      'pill.BackgroundColor3 = Color3.fromRGB(34, 34, 44)',
      'pill.Text = "KEY"',
      'pill.TextColor3 = Color3.fromRGB(165, 170, 255)',
      'pill.Font = Enum.Font.GothamBold',
      'pill.TextSize = 10',
      'Instance.new("UICorner", pill).CornerRadius = UDim.new(1, 0)',
      'local closeBtn = Instance.new("TextButton", topBar)',
      'closeBtn.Size = UDim2.new(0, 26, 0, 26)',
      'closeBtn.Position = UDim2.new(1, -36, 0.5, -13)',
      'closeBtn.BackgroundColor3 = Color3.fromRGB(34, 34, 44)',
      'closeBtn.Text = "X"',
      'closeBtn.TextColor3 = Color3.fromRGB(195, 195, 210)',
      'closeBtn.Font = Enum.Font.GothamBold',
      'closeBtn.TextSize = 11',
      'Instance.new("UICorner", closeBtn).CornerRadius = UDim.new(1, 0)',
      'local card = Instance.new("Frame", frame)',
      'card.Size = UDim2.new(1, -28, 0, 74)',
      'card.Position = UDim2.new(0, 14, 0, 62)',
      'card.BackgroundColor3 = Color3.fromRGB(22, 22, 28)',
      'card.BorderSizePixel = 0',
      'Instance.new("UICorner", card).CornerRadius = UDim.new(0, 10)',
      'local cStroke = Instance.new("UIStroke", card)',
      'cStroke.Color = Color3.fromRGB(38, 38, 48)',
      'cStroke.Thickness = 1',
      'local lbl = Instance.new("TextLabel", card)',
      'lbl.Size = UDim2.new(1, -20, 0, 18)',
      'lbl.Position = UDim2.new(0, 12, 0, 8)',
      'lbl.BackgroundTransparency = 1',
      'lbl.Text = "License Key"',
      'lbl.TextXAlignment = Enum.TextXAlignment.Left',
      'lbl.TextColor3 = Color3.fromRGB(165, 165, 180)',
      'lbl.Font = Enum.Font.GothamMedium',
      'lbl.TextSize = 11',
      'local box = Instance.new("TextBox", card)',
      'box.Size = UDim2.new(1, -24, 0, 34)',
      'box.Position = UDim2.new(0, 12, 0, 30)',
      'box.BackgroundColor3 = Color3.fromRGB(14, 14, 18)',
      'box.TextColor3 = Color3.fromRGB(255, 255, 255)',
      'box.PlaceholderColor3 = Color3.fromRGB(110, 110, 128)',
      'box.PlaceholderText = "Enter key..."',
      'box.Text = ""',
      'box.TextXAlignment = Enum.TextXAlignment.Left',
      'box.Font = Enum.Font.Gotham',
      'box.TextSize = 13',
      'box.ClearTextOnFocus = false',
      'Instance.new("UICorner", box).CornerRadius = UDim.new(0, 8)',
      'Instance.new("UIPadding", box).PaddingLeft = UDim.new(0, 10)',
      'local bStroke = Instance.new("UIStroke", box)',
      'bStroke.Color = Color3.fromRGB(48, 48, 62)',
      'bStroke.Thickness = 1',
      'local status = Instance.new("TextLabel", frame)',
      'status.Size = UDim2.new(1, -28, 0, 20)',
      'status.Position = UDim2.new(0, 14, 0, 144)',
      'status.BackgroundTransparency = 1',
      'status.Text = ""',
      'status.TextXAlignment = Enum.TextXAlignment.Left',
      'status.TextColor3 = Color3.fromRGB(255, 107, 112)',
      'status.Font = Enum.Font.GothamMedium',
      'status.TextSize = 12',
      'local getBtn = Instance.new("TextButton", frame)',
      'getBtn.Size = UDim2.new(0.48, -12, 0, 38)',
      'getBtn.Position = UDim2.new(0, 14, 1, -52)',
      'getBtn.BackgroundColor3 = Color3.fromRGB(28, 28, 36)',
      'getBtn.TextColor3 = Color3.fromRGB(225, 225, 238)',
      'getBtn.Text = "Get Key"',
      'getBtn.Font = Enum.Font.GothamMedium',
      'getBtn.TextSize = 13',
      'Instance.new("UICorner", getBtn).CornerRadius = UDim.new(0, 9)',
      'local gStroke = Instance.new("UIStroke", getBtn)',
      'gStroke.Color = Color3.fromRGB(52, 52, 66)',
      'gStroke.Thickness = 1',
      'local checkBtn = Instance.new("TextButton", frame)',
      'checkBtn.Size = UDim2.new(0.48, -12, 0, 38)',
      'checkBtn.Position = UDim2.new(0.52, -2, 1, -52)',
      'checkBtn.BackgroundColor3 = Color3.fromRGB(255, 255, 255)',
      'checkBtn.TextColor3 = Color3.fromRGB(16, 16, 20)',
      'checkBtn.Text = "Verify Key"',
      'checkBtn.Font = Enum.Font.GothamBold',
      'checkBtn.TextSize = 13',
      'Instance.new("UICorner", checkBtn).CornerRadius = UDim.new(0, 9)'
    ],

    linoria: [
      'local frame = Instance.new("Frame", gui)',
      'frame.Size = UDim2.new(0, 360, 0, 212)',
      'frame.Position = UDim2.new(0.5, -180, 0.5, -106)',
      'frame.BackgroundColor3 = Color3.fromRGB(20, 20, 20)',
      'frame.BorderSizePixel = 1',
      'frame.BorderColor3 = Color3.fromRGB(0, 0, 0)',
      'local fStroke = Instance.new("UIStroke", frame)',
      'fStroke.Color = Color3.fromRGB(50, 50, 50)',
      'fStroke.Thickness = 1',
      'local accent = Instance.new("Frame", frame)',
      'accent.Size = UDim2.new(1, 0, 0, 2)',
      'accent.BackgroundColor3 = Color3.fromRGB(0, 85, 255)',
      'accent.BorderSizePixel = 0',
      'local topBar = Instance.new("Frame", frame)',
      'topBar.Size = UDim2.new(1, 0, 0, 28)',
      'topBar.Position = UDim2.new(0, 0, 0, 2)',
      'topBar.BackgroundColor3 = Color3.fromRGB(28, 28, 28)',
      'topBar.BorderSizePixel = 0',
      'makeDraggable(topBar, frame)',
      'local title = Instance.new("TextLabel", topBar)',
      'title.Size = UDim2.new(1, -44, 1, 0)',
      'title.Position = UDim2.new(0, 10, 0, 0)',
      'title.BackgroundTransparency = 1',
      'title.Text = KEY_TITLE .. " | Key System"',
      'title.TextXAlignment = Enum.TextXAlignment.Left',
      'title.TextColor3 = Color3.fromRGB(240, 240, 240)',
      'title.Font = Enum.Font.Code',
      'title.TextSize = 14',
      'local closeBtn = Instance.new("TextButton", topBar)',
      'closeBtn.Size = UDim2.new(0, 26, 0, 22)',
      'closeBtn.Position = UDim2.new(1, -30, 0, 3)',
      'closeBtn.BackgroundColor3 = Color3.fromRGB(24, 24, 24)',
      'closeBtn.BorderSizePixel = 0',
      'closeBtn.Text = "X"',
      'closeBtn.TextColor3 = Color3.fromRGB(210, 210, 210)',
      'closeBtn.Font = Enum.Font.Code',
      'closeBtn.TextSize = 13',
      'Instance.new("UIStroke", closeBtn).Color = Color3.fromRGB(50, 50, 50)',
      'local group = Instance.new("Frame", frame)',
      'group.Size = UDim2.new(1, -20, 1, -42)',
      'group.Position = UDim2.new(0, 10, 0, 36)',
      'group.BackgroundColor3 = Color3.fromRGB(24, 24, 24)',
      'group.BorderSizePixel = 0',
      'Instance.new("UIStroke", group).Color = Color3.fromRGB(50, 50, 50)',
      'local gAccent = Instance.new("Frame", group)',
      'gAccent.Size = UDim2.new(1, 0, 0, 2)',
      'gAccent.BackgroundColor3 = Color3.fromRGB(0, 85, 255)',
      'gAccent.BorderSizePixel = 0',
      'local lbl = Instance.new("TextLabel", group)',
      'lbl.Size = UDim2.new(1, -16, 0, 20)',
      'lbl.Position = UDim2.new(0, 8, 0, 6)',
      'lbl.BackgroundTransparency = 1',
      'lbl.Text = "Authentication"',
      'lbl.TextXAlignment = Enum.TextXAlignment.Left',
      'lbl.TextColor3 = Color3.fromRGB(220, 220, 220)',
      'lbl.Font = Enum.Font.Code',
      'lbl.TextSize = 13',
      'local box = Instance.new("TextBox", group)',
      'box.Size = UDim2.new(1, -16, 0, 32)',
      'box.Position = UDim2.new(0, 8, 0, 32)',
      'box.BackgroundColor3 = Color3.fromRGB(16, 16, 16)',
      'box.BorderSizePixel = 0',
      'box.TextColor3 = Color3.fromRGB(255, 255, 255)',
      'box.PlaceholderColor3 = Color3.fromRGB(120, 120, 120)',
      'box.PlaceholderText = "Enter key..."',
      'box.Text = ""',
      'box.TextXAlignment = Enum.TextXAlignment.Left',
      'box.Font = Enum.Font.Code',
      'box.TextSize = 13',
      'box.ClearTextOnFocus = false',
      'Instance.new("UIPadding", box).PaddingLeft = UDim.new(0, 8)',
      'Instance.new("UIStroke", box).Color = Color3.fromRGB(55, 55, 55)',
      'local status = Instance.new("TextLabel", group)',
      'status.Size = UDim2.new(1, -16, 0, 20)',
      'status.Position = UDim2.new(0, 8, 0, 72)',
      'status.BackgroundTransparency = 1',
      'status.Text = ""',
      'status.TextXAlignment = Enum.TextXAlignment.Left',
      'status.TextColor3 = Color3.fromRGB(255, 95, 95)',
      'status.Font = Enum.Font.Code',
      'status.TextSize = 12',
      'local getBtn = Instance.new("TextButton", group)',
      'getBtn.Size = UDim2.new(0.48, -6, 0, 30)',
      'getBtn.Position = UDim2.new(0, 8, 1, -40)',
      'getBtn.BackgroundColor3 = Color3.fromRGB(28, 28, 28)',
      'getBtn.BorderSizePixel = 0',
      'getBtn.TextColor3 = Color3.fromRGB(235, 235, 235)',
      'getBtn.Text = "Get Key"',
      'getBtn.Font = Enum.Font.Code',
      'getBtn.TextSize = 13',
      'Instance.new("UIStroke", getBtn).Color = Color3.fromRGB(55, 55, 55)',
      'local checkBtn = Instance.new("TextButton", group)',
      'checkBtn.Size = UDim2.new(0.48, -6, 0, 30)',
      'checkBtn.Position = UDim2.new(0.52, -2, 1, -40)',
      'checkBtn.BackgroundColor3 = Color3.fromRGB(28, 28, 28)',
      'checkBtn.BorderSizePixel = 0',
      'checkBtn.TextColor3 = Color3.fromRGB(255, 255, 255)',
      'checkBtn.Text = "Verify Key"',
      'checkBtn.Font = Enum.Font.Code',
      'checkBtn.TextSize = 13',
      'Instance.new("UIStroke", checkBtn).Color = Color3.fromRGB(0, 85, 255)'
    ],

    rayfield: [
      'local frame = Instance.new("Frame", gui)',
      'frame.Size = UDim2.new(0, 390, 0, 246)',
      'frame.Position = UDim2.new(0.5, -195, 0.5, -123)',
      'frame.BackgroundColor3 = Color3.fromRGB(25, 25, 25)',
      'frame.BorderSizePixel = 0',
      'Instance.new("UICorner", frame).CornerRadius = UDim.new(0, 10)',
      'local fStroke = Instance.new("UIStroke", frame)',
      'fStroke.Color = Color3.fromRGB(52, 52, 52)',
      'fStroke.Thickness = 1',
      'local topBar = Instance.new("Frame", frame)',
      'topBar.Size = UDim2.new(1, 0, 0, 52)',
      'topBar.BackgroundColor3 = Color3.fromRGB(32, 32, 32)',
      'topBar.BorderSizePixel = 0',
      'Instance.new("UICorner", topBar).CornerRadius = UDim.new(0, 10)',
      'makeDraggable(topBar, frame)',
      'local topMask = Instance.new("Frame", topBar)',
      'topMask.Size = UDim2.new(1, 0, 0, 12)',
      'topMask.Position = UDim2.new(0, 0, 1, -12)',
      'topMask.BackgroundColor3 = Color3.fromRGB(32, 32, 32)',
      'topMask.BorderSizePixel = 0',
      'local title = Instance.new("TextLabel", topBar)',
      'title.Size = UDim2.new(1, -60, 0, 22)',
      'title.Position = UDim2.new(0, 16, 0, 8)',
      'title.BackgroundTransparency = 1',
      'title.Text = KEY_TITLE',
      'title.TextXAlignment = Enum.TextXAlignment.Left',
      'title.TextColor3 = Color3.fromRGB(245, 245, 245)',
      'title.Font = Enum.Font.GothamBold',
      'title.TextSize = 16',
      'local sub = Instance.new("TextLabel", topBar)',
      'sub.Size = UDim2.new(1, -60, 0, 16)',
      'sub.Position = UDim2.new(0, 16, 0, 29)',
      'sub.BackgroundTransparency = 1',
      'sub.Text = "Key System"',
      'sub.TextXAlignment = Enum.TextXAlignment.Left',
      'sub.TextColor3 = Color3.fromRGB(165, 165, 165)',
      'sub.Font = Enum.Font.Gotham',
      'sub.TextSize = 12',
      'local closeBtn = Instance.new("TextButton", topBar)',
      'closeBtn.Size = UDim2.new(0, 28, 0, 28)',
      'closeBtn.Position = UDim2.new(1, -40, 0, 12)',
      'closeBtn.BackgroundColor3 = Color3.fromRGB(45, 45, 45)',
      'closeBtn.Text = "X"',
      'closeBtn.TextColor3 = Color3.fromRGB(220, 220, 220)',
      'closeBtn.Font = Enum.Font.GothamBold',
      'closeBtn.TextSize = 12',
      'Instance.new("UICorner", closeBtn).CornerRadius = UDim.new(0, 6)',
      'local card = Instance.new("Frame", frame)',
      'card.Size = UDim2.new(1, -28, 0, 78)',
      'card.Position = UDim2.new(0, 14, 0, 66)',
      'card.BackgroundColor3 = Color3.fromRGB(35, 35, 35)',
      'card.BorderSizePixel = 0',
      'Instance.new("UICorner", card).CornerRadius = UDim.new(0, 8)',
      'local cStroke = Instance.new("UIStroke", card)',
      'cStroke.Color = Color3.fromRGB(56, 56, 56)',
      'cStroke.Thickness = 1',
      'local lbl = Instance.new("TextLabel", card)',
      'lbl.Size = UDim2.new(1, -24, 0, 18)',
      'lbl.Position = UDim2.new(0, 12, 0, 9)',
      'lbl.BackgroundTransparency = 1',
      'lbl.Text = "Key"',
      'lbl.TextXAlignment = Enum.TextXAlignment.Left',
      'lbl.TextColor3 = Color3.fromRGB(235, 235, 235)',
      'lbl.Font = Enum.Font.GothamMedium',
      'lbl.TextSize = 13',
      'local box = Instance.new("TextBox", card)',
      'box.Size = UDim2.new(1, -24, 0, 34)',
      'box.Position = UDim2.new(0, 12, 0, 32)',
      'box.BackgroundColor3 = Color3.fromRGB(24, 24, 24)',
      'box.TextColor3 = Color3.fromRGB(255, 255, 255)',
      'box.PlaceholderColor3 = Color3.fromRGB(130, 130, 130)',
      'box.PlaceholderText = "Enter Key..."',
      'box.Text = ""',
      'box.TextXAlignment = Enum.TextXAlignment.Left',
      'box.Font = Enum.Font.Gotham',
      'box.TextSize = 13',
      'box.ClearTextOnFocus = false',
      'Instance.new("UICorner", box).CornerRadius = UDim.new(0, 6)',
      'Instance.new("UIPadding", box).PaddingLeft = UDim.new(0, 10)',
      'local bStroke = Instance.new("UIStroke", box)',
      'bStroke.Color = Color3.fromRGB(62, 62, 62)',
      'bStroke.Thickness = 1',
      'local status = Instance.new("TextLabel", frame)',
      'status.Size = UDim2.new(1, -28, 0, 20)',
      'status.Position = UDim2.new(0, 14, 0, 152)',
      'status.BackgroundTransparency = 1',
      'status.Text = ""',
      'status.TextXAlignment = Enum.TextXAlignment.Left',
      'status.TextColor3 = Color3.fromRGB(255, 107, 112)',
      'status.Font = Enum.Font.Gotham',
      'status.TextSize = 12',
      'local getBtn = Instance.new("TextButton", frame)',
      'getBtn.Size = UDim2.new(0.48, -12, 0, 38)',
      'getBtn.Position = UDim2.new(0, 14, 1, -52)',
      'getBtn.BackgroundColor3 = Color3.fromRGB(38, 38, 38)',
      'getBtn.TextColor3 = Color3.fromRGB(235, 235, 235)',
      'getBtn.Text = "Get Key"',
      'getBtn.Font = Enum.Font.GothamMedium',
      'getBtn.TextSize = 13',
      'Instance.new("UICorner", getBtn).CornerRadius = UDim.new(0, 7)',
      'local gStroke = Instance.new("UIStroke", getBtn)',
      'gStroke.Color = Color3.fromRGB(62, 62, 62)',
      'gStroke.Thickness = 1',
      'local checkBtn = Instance.new("TextButton", frame)',
      'checkBtn.Size = UDim2.new(0.48, -12, 0, 38)',
      'checkBtn.Position = UDim2.new(0.52, -2, 1, -52)',
      'checkBtn.BackgroundColor3 = Color3.fromRGB(50, 138, 220)',
      'checkBtn.TextColor3 = Color3.fromRGB(255, 255, 255)',
      'checkBtn.Text = "Verify Key"',
      'checkBtn.Font = Enum.Font.GothamBold',
      'checkBtn.TextSize = 13',
      'Instance.new("UICorner", checkBtn).CornerRadius = UDim.new(0, 7)'
    ]
  };

  const logicaFinal = [
    'closeBtn.MouseButton1Click:Connect(function()',
    '  gui:Destroy()',
    'end)',
    'getBtn.MouseButton1Click:Connect(function()',
    '  if setclipboard then setclipboard(KEY_LINK) end',
    '  status.TextColor3 = Color3.fromRGB(0, 230, 118)',
    '  status.Text = "Key link copied to clipboard!"',
    'end)',
    'checkBtn.MouseButton1Click:Connect(function()',
    '  local entered = box.Text:match("^%s*(.-)%s*$")',
    '  if entered == VALID_KEY then',
    '    gui:Destroy()',
    payload,
    '  else',
    '    status.TextColor3 = Color3.fromRGB(255, 107, 112)',
    '    status.Text = "Invalid key! Click Get Key."',
    '  end',
    'end)'
  ];

  const bloqueTema = temas[estilo] || temas.fluent;
  return baseComun.concat(bloqueTema, logicaFinal).join("\n");
}

function generarKeySystem() {
  let estilo = agarrar("selectKeyEstilo").value || "fluent";
  let titulo = agarrar("cajaKeyTitulo").value.trim() || "LoadstringGenerator Hub";
  let link = agarrar("cajaKeyLink").value.trim();
  let llave = agarrar("cajaKeyValor").value.trim();
  let payload = agarrar("cajaKeyScript").value.trim();
  let salida = agarrar("textoKeySalida");

  if (!link || !llave || !payload) {
    codigoKey = "";
    avisar("avisoKey", t("keyFaltanDatos"), false);
    salida.textContent = t("keyVacio");
    salida.classList.remove("listo");
    salida.classList.add("mal");
    agarrar("btnCopiarKey").hidden = true;
    agarrar("btnBajarKey").hidden = true;
    agarrar("btnOfuscarKey").hidden = true;
    return;
  }

  codigoKey = construirPlantillaKey(estilo, titulo, link, llave, payload);

  const nombresEstilo = {
    fluent: "Fluent",
    windui: "WindUI",
    linoria: "Linoria",
    rayfield: "Rayfield"
  };

  salida.textContent = codigoKey;
  salida.classList.remove("mal");
  salida.classList.add("listo");
  agarrar("btnCopiarKey").hidden = false;
  agarrar("btnBajarKey").hidden = false;
  agarrar("btnOfuscarKey").hidden = false;
  avisar("avisoKey", t("keyListo") + " (" + (nombresEstilo[estilo] || estilo) + ")", true);
}

agarrar("btnGenerarKey").addEventListener("click", generarKeySystem);

agarrar("btnCopiarKey").addEventListener("click", function () {
  copiar(codigoKey, this);
});

agarrar("btnBajarKey").addEventListener("click", () => {
  let estilo = agarrar("selectKeyEstilo").value || "fluent";
  descargarLua("key_system_" + estilo + "_" + Date.now().toString().slice(-4), codigoKey);
});

agarrar("btnOfuscarKey").addEventListener("click", () => {
  if (!codigoKey) return;
  agarrar("cajaOriginal").value = codigoKey;
  cambiarTab("ofuscar");
  agarrar("cajaOriginal").focus();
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
  cosa.portada = datos.portada || cosa.portada || "";
  cosa.pausado = Boolean(datos.pausado);
  return datos.code;
}

function cancelarEdicion() {
  editandoId = "";
  agarrar("bannerEdicion").hidden = true;
  agarrar("tituloFormGuardar").textContent = t("titGuardar");
  agarrar("grupoAlias").hidden = false;
  agarrar("cajaNombre").value = "";
  agarrar("cajaAlias").value = "";
  agarrar("cajaPortada").value = "";
  agarrar("cajaCodigo").value = "";
  agarrar("checkAntiNav").checked = false;
  actualizarPreviewPortada();
  agarrar("btnSubir").querySelector("span").textContent = t("btnSubir");
}

agarrar("btnCancelarEdicion").addEventListener("click", cancelarEdicion);

async function cargarParaEditar(cosa, boton) {
  if (!esPro) {
    avisar("avisoGuardar", t("errorEditarPro"), false);
    return;
  }
  boton.disabled = true;
  boton.textContent = t("cargandoTxt");
  try {
    let code = await pedirCodigoCompleto(cosa);
    editandoId = cosa.id;
    agarrar("bannerEdicion").hidden = false;
    agarrar("textoEditando").textContent = "Edit: /raw/" + cosa.id;
    agarrar("tituloFormGuardar").textContent = t("titEditar");
    agarrar("grupoAlias").hidden = true;
    agarrar("cajaNombre").value = cosa.titulo || "";
    agarrar("cajaPortada").value = cosa.portada || "";
    agarrar("cajaCodigo").value = code;
    agarrar("checkAntiNav").checked = Boolean(cosa.antiNav);
    actualizarPreviewPortada();
    agarrar("btnSubir").querySelector("span").textContent = t("btnGuardarCambios");
    agarrar("cajaCodigo").focus();
  } catch (err) {
    avisar("avisoGuardar", err.message, false);
  } finally {
    boton.disabled = false;
    boton.textContent = t("editar");
  }
}

async function alternarPausa(cosa, boton) {
  if (!esPro) {
    avisar("avisoGuardar", t("errorPausaPro"), false);
    return;
  }
  boton.disabled = true;
  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/toggle/" + encodeURIComponent(cosa.id), {
      method: "POST",
      headers: { Authorization: "Bearer " + token }
    });
    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(datos.error || "Error");
    cosa.pausado = Boolean(datos.pausado);
    pintarLista();
    avisar("avisoGuardar", cosa.pausado ? t("scriptPausadoOk") : t("scriptActivadoOk"), true);
  } catch (err) {
    avisar("avisoGuardar", err.message, false);
    boton.disabled = false;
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
  boton.textContent = t("borrandoTxt");
  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/delete/" + encodeURIComponent(cosa.id), {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token }
    });
    if (!resp.ok) {
      let info = await resp.json().catch(() => ({}));
      throw new Error(info.error || "Error");
    }
    if (editandoId === cosa.id) cancelarEdicion();
    misScripts = misScripts.filter((x) => x.id !== cosa.id);
    pintarLista();
    avisar("avisoGuardar", t("scriptBorrado"), true);
  } catch (err) {
    boton.disabled = false;
    boton.textContent = t("eliminar");
    avisar("avisoGuardar", err.message, false);
  }
}

function pintarLista() {
  let caja = agarrar("listaScripts");
  let filtro = (agarrar("cajaBuscar").value || "").trim().toLowerCase();
  let todos = misScripts.concat(misLocales);
  let visibles = todos.filter((x) => {
    if (!filtro) return true;
    let tit = (x.titulo || "").toLowerCase();
    let lnk = (x.loadstring || x.codigo || "").toLowerCase();
    return tit.includes(filtro) || lnk.includes(filtro);
  });

  agarrar("totalScripts").textContent = String(todos.length);
  caja.innerHTML = "";

  if (visibles.length === 0) {
    let vacio = document.createElement("p");
    vacio.className = "vacio";
    vacio.textContent = filtro ? t("sinCoincidencias") : t("sinScripts");
    caja.appendChild(vacio);
    return;
  }

  visibles.forEach((cosa) => {
    let tarjeta = document.createElement("div");
    tarjeta.className = "item-script";

    if (cosa.portada) {
      let img = document.createElement("img");
      img.className = "item-portada";
      img.src = cosa.portada;
      img.alt = cosa.titulo || "Cover";
      img.loading = "lazy";
      tarjeta.appendChild(img);
    }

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
      nube.textContent = cosa.personalizado ? "Custom" : "Cloud";
      meta.appendChild(nube);

      if (cosa.pausado) {
        let pBadge = document.createElement("span");
        pBadge.className = "badge-mini rojo";
        pBadge.textContent = t("pausado");
        meta.appendChild(pBadge);
      }

      if (cosa.antiNav) {
        let prot = document.createElement("span");
        prot.className = "badge-mini";
        prot.textContent = "Anti-Nav";
        meta.appendChild(prot);
      }

      let stats = document.createElement("span");
      stats.className = "badge-mini";
      stats.textContent = esPro ? (cosa.vistas || 0) + " " + t("ejecuciones") : "Stats (Pro)";
      meta.appendChild(stats);
    } else {
      let loc = document.createElement("span");
      loc.className = "badge-mini";
      loc.textContent = "Local";
      meta.appendChild(loc);
    }

    let fec = document.createElement("span");
    fec.className = "item-fecha";
    fec.textContent = cosa.creadoEn ? new Date(cosa.creadoEn).toLocaleDateString(idioma === "en" ? "en-US" : "es-ES", { day: "2-digit", month: "short" }) : "";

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

      let bShare = document.createElement("button");
      bShare.type = "button";
      bShare.className = "btn-gris";
      bShare.textContent = t("compartir");
      bShare.addEventListener("click", () => copiar(cosa.shareUrl || miApi + "/s/" + cosa.id, bShare));
      fila.appendChild(bShare);

      let bCod = document.createElement("button");
      bCod.type = "button";
      bCod.className = "btn-gris";
      bCod.textContent = t("codigo");
      bCod.addEventListener("click", async () => {
        try {
          let code = await pedirCodigoCompleto(cosa);
          copiar(code, bCod);
        } catch (err) {
          avisar("avisoGuardar", err.message, false);
        }
      });
      fila.appendChild(bCod);

      let bPausa = document.createElement("button");
      bPausa.type = "button";
      bPausa.className = cosa.pausado ? "btn-ambar" : "btn-gris";
      bPausa.textContent = cosa.pausado ? t("activar") : t("pausar");
      bPausa.addEventListener("click", () => alternarPausa(cosa, bPausa));
      fila.appendChild(bPausa);

      let bEdit = document.createElement("button");
      bEdit.type = "button";
      bEdit.className = "btn-gris";
      bEdit.textContent = t("editar");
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
      bCop.textContent = t("copiar");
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
    bBorrar.textContent = t("eliminar");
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
    avisar("avisoGuardar", t("titLogin"), false);
    return;
  }

  let titulo = agarrar("cajaNombre").value.trim();
  let alias = agarrar("cajaAlias").value.trim();
  let portadaRaw = agarrar("cajaPortada").value.trim();
  let codigo = agarrar("cajaCodigo").value.trim();
  let antiNav = agarrar("checkAntiNav").checked;

  let portada = "";
  if (portadaRaw) {
    let limpia = normalizarPortada(portadaRaw);
    if (!limpia) {
      avisar("avisoGuardar", t("errorImgur"), false);
      return;
    }
    portada = limpia;
  }

  if (!titulo || !codigo) {
    avisar("avisoGuardar", t("phNombre") + " / " + t("phCodigo"), false);
    return;
  }

  let boton = agarrar("btnSubir");
  boton.disabled = true;
  boton.querySelector("span").textContent = editandoId ? t("actualizandoTxt") : t("subiendoTxt");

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
      body: JSON.stringify({ title: titulo, code: codigo, alias, antiNav, portada })
    });

    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(datos.error || "Error");

    if (editandoId) {
      misScripts = misScripts.map((x) => (x.id === editandoId ? { ...x, titulo, antiNav, portada, codigo } : x));
      cancelarEdicion();
      pintarLista();
      avisar("avisoGuardar", t("scriptActualizado"), true);
    } else {
      let itemNuevo = { ...datos.item, codigo };
      misScripts.unshift(itemNuevo);
      agarrar("cajaNombre").value = "";
      agarrar("cajaAlias").value = "";
      agarrar("cajaPortada").value = "";
      agarrar("cajaCodigo").value = "";
      agarrar("checkAntiNav").checked = false;
      actualizarPreviewPortada();
      pintarLista();
      avisar("avisoGuardar", t("scriptGuardado"), true);
    }
  } catch (err) {
    avisar("avisoGuardar", err.message || "Error", false);
  } finally {
    boton.disabled = false;
    boton.querySelector("span").textContent = editandoId ? t("btnGuardarCambios") : t("btnSubir");
  }
}

agarrar("btnSubir").addEventListener("click", subirOEditar);

async function pedirPro() {
  if (!miCuenta) return;
  let boton = agarrar("btnActivarPro");
  boton.disabled = true;
  boton.querySelector("span").textContent = t("preparandoTxt");
  try {
    let token = await miCuenta.getIdToken();
    let resp = await fetch(miApi + "/api/pro/iniciar", {
      method: "POST",
      headers: { Authorization: "Bearer " + token }
    });
    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(datos.error || "Error");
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
  avisar("avisoPro", t("esperandoLoot"), true);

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
        avisar("avisoPro", t("proActivado"), true);
        return;
      }

      if (resp.status === 202 || datos.esperando) {
        if (intento < 3) {
          await new Promise((r) => setTimeout(r, 2500));
          continue;
        }
        throw new Error(datos.error || "LootLabs error");
      }

      throw new Error(datos.error || "Error");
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
    avisar("avisoOfuscar", t("titLogin"), false);
    return;
  }

  let nivel = agarrar("selectNivel").value;
  let original = agarrar("cajaOriginal").value.trim();
  let placeId = agarrar("cajaPlaceId").value.trim();
  let salida = agarrar("textoOfuscado");

  if (!original) {
    codigoOfuscado = "";
    salida.textContent = t("minificadoVacio");
    salida.classList.remove("listo");
    salida.classList.add("mal");
    agarrar("btnCopiarOfuscado").hidden = true;
    agarrar("btnEnviarGuardar").hidden = true;
    agarrar("btnBajarOfuscado").hidden = true;
    return;
  }

  if ((nivel === "2" || nivel === "3") && !esPro) {
    avisar("avisoOfuscar", "Pro Plan required.", false);
    return;
  }

  if (placeId) {
    if (!esPro) {
      avisar("avisoOfuscar", t("errorPlaceIdPro"), false);
      return;
    }
    if (!/^\d+$/.test(placeId)) {
      avisar("avisoOfuscar", t("errorPlaceId"), false);
      return;
    }
  }

  let base = original;
  if (placeId) {
    base = 'if game and game.PlaceId and game.PlaceId~=' + placeId + ' then error("Unsupported Roblox game.") return end\n' + base;
  }
  if (nivel === "3") {
    let fecha = agarrar("cajaFecha").value;
    if (!fecha) {
      avisar("avisoOfuscar", t("lblFecha"), false);
      return;
    }
    let limite = Math.floor(new Date(fecha + "T23:59:59Z").getTime() / 1000);
    base = 'if os and os.time and os.time()>' + limite + ' then error("This script has expired.") return end\n' + base;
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
  avisar("avisoOfuscar", "OK (Nivel " + nivel + ")", true);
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
    privacy: [t("privacidad"), t("legalPrivacy")],
    terms: [t("terminos"), t("legalTerms")],
    abuse: [t("abuso"), t("legalAbuse")]
  };
  let info = mapa[tipo];
  if (!info) return;
  agarrar("tituloModal").textContent = info[0];
  agarrar("cuerpoModal").innerHTML = info[1];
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

function prepararPantallaCarga() {
  let pantalla = agarrar("pantallaCarga");
  let boton = agarrar("btnEntrar");
  let estado = agarrar("estadoCarga");
  if (!pantalla) return;

  if (new URLSearchParams(window.location.search).has("desbloquear")) {
    pantalla.remove();
    return;
  }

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
      setTimeout(() => {
        pantalla.remove();
      }, 450);
    }, 4000);
  });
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
prepararPantallaCarga();
aplicarIdioma();
pintarPantalla();
