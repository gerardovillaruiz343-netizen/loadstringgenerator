import { escapar } from "./perfiles.js?v=4";

export const textosKs = {
  es: {
    ksSubConfig: "Configurar",
    ksSubLlaves: "Llaves",
    ksSubStats: "Estadísticas",
    ksSubCodigo: "Código",
    ksLoginTit: "Inicia sesión para usar el Key System en la nube",
    ksLoginSub: "Tus llaves se guardan y validan en el servidor, así nadie las puede leer del script.",
    ksLoginBtn: "Iniciar sesión con Google",
    ksProyecto: "Proyecto",
    ksNuevo: "Nuevo proyecto",
    ksSinProyectos: "Aún no tienes proyectos. Crea el primero abajo.",
    ksNombre: "Nombre del Hub / Script",
    ksServicio: "Cómo consiguen la llave",
    ksSrvLootlabs: "LootLabs (tiempo mínimo + token)",
    ksSrvWorkink: "Work.ink (verificación real)",
    ksSrvLinkvertise: "Linkvertise (verificación real con token anti-bypass)",
    ksSrvPropio: "Link propio (tiempo mínimo + token)",
    ksLink: "Tu link de monetización",
    ksLinkVacio: "Déjalo vacío si solo vas a repartir llaves manuales.",
    ksTokenLv: "Token anti-bypass de Linkvertise",
    ksTokenLvGuardado: "Ya tienes un token guardado. Escribe otro para cambiarlo.",
    ksTiempo: "Tiempo mínimo en el link (segundos)",
    ksDuracion: "Duración de llaves por link (horas, 0 = sin vencimiento)",
    ksUnUso: "De un solo uso (la llave se queda con el primer jugador que la use)",
    ksAtar: "Atar a jugador por UserId + HWID",
    ksFirmas: "Respuestas firmadas (anti-falsificación)",
    ksDiscord: "Botón de Discord (opcional)",
    ksWeb: "Botón de Web (opcional)",
    ksPago: "Pago estimado por llave (USD, para estadísticas)",
    ksPausado: "Pausar Key System (nadie podrá validar)",
    ksGuardar: "Guardar proyecto",
    ksCrear: "Crear proyecto",
    ksBorrar: "Borrar proyecto",
    ksConfirmarBorrar: "Escribe el nombre del proyecto para borrarlo con todas sus llaves:",
    ksGuardado: "¡Proyecto guardado!",
    ksBorrado: "Proyecto borrado.",
    ksLinkJugadores: "Link para que los jugadores consigan la llave",
    ksDestino: "Pon esto como destino final en tu servicio",
    ksDestinoWorkink: "En Work.ink activa el Key System del link y pon este destino:",
    ksDestinoLv: "En Linkvertise activa Anti-Bypass y pon este destino:",
    ksDestinoOtro: "En tu servicio pon este destino final:",
    ksIdProyecto: "ID del proyecto",
    ksSecreto: "Secreto de firma (no lo compartas)",
    ksMostrar: "Mostrar",
    ksOcultar: "Ocultar",
    ksCopiar: "Copiar",
    ksCopiado: "¡Copiado!",
    ksCrearLlaves: "Crear llaves manuales",
    ksCantidad: "Cantidad (1-50)",
    ksDurManual: "Duración (horas desde el primer uso, 0 = permanente)",
    ksNota: "Nota (opcional)",
    ksPhNota: "Ej: Venta a Juan",
    ksBtnCrearLlaves: "Crear llaves",
    ksLlavesCreadas: "llaves creadas.",
    ksBuscar: "Buscar llave, UserId o nota...",
    ksFiltroTodas: "Todas",
    ksSinLlaves: "No hay llaves todavía.",
    ksEstNueva: "Sin usar",
    ksEstUsada: "Activa",
    ksEstVencida: "Vencida",
    ksEstRevocada: "Revocada",
    ksOrigenLink: "Link",
    ksOrigenManual: "Manual",
    ksVence: "Vence",
    ksPermanente: "Permanente",
    ksDuraDesdeUso: "Dura",
    ksDesdePrimerUso: "desde el primer uso",
    ksRevocar: "Revocar",
    ksReactivar: "Reactivar",
    ksDesvincular: "Desvincular",
    ksBorrarLlave: "Borrar",
    ksCopiarTodas: "Copiar llaves visibles",
    ksNegra: "Lista negra",
    ksNegraSub: "Bloquea jugadores o dispositivos aunque tengan una llave válida.",
    ksTipoU: "UserId",
    ksTipoH: "HWID",
    ksAgregar: "Agregar",
    ksQuitar: "Quitar",
    ksNegraVacia: "La lista negra está vacía.",
    ksStatCreadas: "Llaves totales",
    ksStatUsadas: "Llaves activadas",
    ksStatVencidas: "Vencidas",
    ksStatFallidas: "Intentos fallidos",
    ksStatBloqueos: "Bloqueos por IP",
    ksStatIngresos: "Ingresos estimados",
    ksStatLinks: "llaves por link",
    ksStat14: "últimos 14 días",
    ksGrafica: "Jugadores únicos por día",
    ksGraficaTabla: "Ver tabla",
    ksFecha: "Fecha",
    ksJugadores: "Jugadores",
    ksValidas: "Validaciones",
    ksFallidas: "Fallidas",
    ksStatsNota: "Las estadísticas se guardan cada 30 segundos y pueden tardar un poco en aparecer.",
    ksPro: "PRO",
    ksLimiteGratis: "Plan Gratis: 1 proyecto y 50 llaves por proyecto. Pro: ilimitado + HWID, firmas y lista negra.",
    ksCodigoNota: "Pronto: la plantilla se conectará a tu proyecto en la nube. Por ahora genera la plantilla clásica.",
    ksCargando: "Cargando...",
    ksConfirmarBorrarLlave: "¿Borrar esta llave?"
  },
  en: {
    ksSubConfig: "Setup",
    ksSubLlaves: "Keys",
    ksSubStats: "Stats",
    ksSubCodigo: "Code",
    ksLoginTit: "Sign in to use the cloud Key System",
    ksLoginSub: "Your keys are stored and validated on the server, so nobody can read them from the script.",
    ksLoginBtn: "Sign in with Google",
    ksProyecto: "Project",
    ksNuevo: "New project",
    ksSinProyectos: "No projects yet. Create your first one below.",
    ksNombre: "Hub / Script name",
    ksServicio: "How players get the key",
    ksSrvLootlabs: "LootLabs (minimum time + token)",
    ksSrvWorkink: "Work.ink (real verification)",
    ksSrvLinkvertise: "Linkvertise (real verification with anti-bypass token)",
    ksSrvPropio: "Own link (minimum time + token)",
    ksLink: "Your monetization link",
    ksLinkVacio: "Leave empty if you only hand out manual keys.",
    ksTokenLv: "Linkvertise anti-bypass token",
    ksTokenLvGuardado: "A token is already saved. Type a new one to change it.",
    ksTiempo: "Minimum time on the link (seconds)",
    ksDuracion: "Link key duration (hours, 0 = no expiration)",
    ksUnUso: "Single use (the key stays with the first player who uses it)",
    ksAtar: "Bind to player by UserId + HWID",
    ksFirmas: "Signed responses (anti-spoofing)",
    ksDiscord: "Discord button (optional)",
    ksWeb: "Website button (optional)",
    ksPago: "Estimated payout per key (USD, for stats)",
    ksPausado: "Pause Key System (nobody can validate)",
    ksGuardar: "Save project",
    ksCrear: "Create project",
    ksBorrar: "Delete project",
    ksConfirmarBorrar: "Type the project name to delete it with all its keys:",
    ksGuardado: "Project saved!",
    ksBorrado: "Project deleted.",
    ksLinkJugadores: "Link for players to get the key",
    ksDestino: "Set this as the final destination in your service",
    ksDestinoWorkink: "In Work.ink enable the link's Key System and set this destination:",
    ksDestinoLv: "In Linkvertise enable Anti-Bypass and set this destination:",
    ksDestinoOtro: "Set this as the final destination in your service:",
    ksIdProyecto: "Project ID",
    ksSecreto: "Signing secret (don't share it)",
    ksMostrar: "Show",
    ksOcultar: "Hide",
    ksCopiar: "Copy",
    ksCopiado: "Copied!",
    ksCrearLlaves: "Create manual keys",
    ksCantidad: "Amount (1-50)",
    ksDurManual: "Duration (hours from first use, 0 = permanent)",
    ksNota: "Note (optional)",
    ksPhNota: "Ex: Sold to John",
    ksBtnCrearLlaves: "Create keys",
    ksLlavesCreadas: "keys created.",
    ksBuscar: "Search key, UserId or note...",
    ksFiltroTodas: "All",
    ksSinLlaves: "No keys yet.",
    ksEstNueva: "Unused",
    ksEstUsada: "Active",
    ksEstVencida: "Expired",
    ksEstRevocada: "Revoked",
    ksOrigenLink: "Link",
    ksOrigenManual: "Manual",
    ksVence: "Expires",
    ksPermanente: "Permanent",
    ksDuraDesdeUso: "Lasts",
    ksDesdePrimerUso: "from first use",
    ksRevocar: "Revoke",
    ksReactivar: "Reactivate",
    ksDesvincular: "Unbind",
    ksBorrarLlave: "Delete",
    ksCopiarTodas: "Copy visible keys",
    ksNegra: "Blacklist",
    ksNegraSub: "Block players or devices even if they have a valid key.",
    ksTipoU: "UserId",
    ksTipoH: "HWID",
    ksAgregar: "Add",
    ksQuitar: "Remove",
    ksNegraVacia: "The blacklist is empty.",
    ksStatCreadas: "Total keys",
    ksStatUsadas: "Activated keys",
    ksStatVencidas: "Expired",
    ksStatFallidas: "Failed attempts",
    ksStatBloqueos: "IP blocks",
    ksStatIngresos: "Estimated revenue",
    ksStatLinks: "link keys",
    ksStat14: "last 14 days",
    ksGrafica: "Unique players per day",
    ksGraficaTabla: "View table",
    ksFecha: "Date",
    ksJugadores: "Players",
    ksValidas: "Validations",
    ksFallidas: "Failed",
    ksStatsNota: "Stats are saved every 30 seconds and may take a moment to show up.",
    ksPro: "PRO",
    ksLimiteGratis: "Free Plan: 1 project and 50 keys per project. Pro: unlimited + HWID, signatures and blacklist.",
    ksCodigoNota: "Coming soon: the template will connect to your cloud project. For now it generates the classic template.",
    ksCargando: "Loading...",
    ksConfirmarBorrarLlave: "Delete this key?"
  }
};

export function crearKeySystem({ api, t, obtenerCuenta, iniciarSesion }) {
  let proyectos = [];
  let actual = null;
  let esPro = false;
  let llaves = [];
  let stats = null;
  let sub = "config";
  let filtro = "todas";
  let cargado = false;

  const $ = (id) => document.getElementById(id);

  function aviso(id, texto, ok) {
    let el = $(id);
    if (!el) return;
    el.textContent = texto || "";
    el.hidden = !texto;
    el.classList.toggle("ok", Boolean(ok));
    el.classList.toggle("error", !ok);
  }

  async function llamar(ruta, opciones = {}) {
    let cuenta = obtenerCuenta();
    if (!cuenta) throw new Error("Inicia sesión primero.");
    let token = await cuenta.getIdToken();
    let resp = await fetch(api + ruta, {
      method: opciones.method || "GET",
      headers: Object.assign({ Authorization: "Bearer " + token }, opciones.body ? { "Content-Type": "application/json" } : {}),
      body: opciones.body ? JSON.stringify(opciones.body) : undefined
    });
    let datos = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(datos.error || "Error");
    return datos;
  }

  function copiar(texto, boton) {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(texto).then(() => {
      if (!boton) return;
      let antes = boton.textContent;
      boton.textContent = t("ksCopiado");
      setTimeout(() => (boton.textContent = antes), 1300);
    });
  }

  function fechaCorta(ms) {
    return new Date(ms).toLocaleString(document.documentElement.lang === "en" ? "en-US" : "es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  function cambiarSub(nombre) {
    sub = nombre;
    document.querySelectorAll("#subtabsKey [data-sub]").forEach((b) => b.classList.toggle("activa", b.getAttribute("data-sub") === nombre));
    let sinCuenta = !obtenerCuenta() && nombre !== "codigo";
    $("ksLogin").hidden = !sinCuenta;
    $("ksConfig").hidden = sinCuenta || nombre !== "config";
    $("ksLlaves").hidden = sinCuenta || nombre !== "llaves";
    $("ksStats").hidden = sinCuenta || nombre !== "stats";
    $("ksCodigo").hidden = nombre !== "codigo";
    $("ksSelectorFila").hidden = sinCuenta || nombre === "codigo";
    if (sinCuenta) return;
    if (nombre === "llaves" && actual) cargarLlaves();
    if (nombre === "stats" && actual) cargarStats();
  }

  function pintarSelector() {
    let sel = $("ksSelectProyecto");
    sel.innerHTML =
      proyectos.map((p) => `<option value="${escapar(p.id)}">${escapar(p.nombre)}</option>`).join("") +
      `<option value="__nuevo">+ ${escapar(t("ksNuevo"))}</option>`;
    sel.value = actual ? actual.id : "__nuevo";
    $("ksLimite").textContent = esPro ? "" : t("ksLimiteGratis");
    $("ksLimite").hidden = esPro;
    document.querySelectorAll("#panelKey .solo-pro").forEach((el) => {
      let input = el.querySelector("input, select, button");
      if (input) input.disabled = !esPro;
      el.classList.toggle("bloqueado-pro", !esPro);
    });
  }

  function llenarForm() {
    let p = actual || { nombre: "", servicio: "lootlabs", linkMonetizacion: "", tiempoMinimo: 20, duracionHoras: 24, unSoloUso: false, atarJugador: false, firmas: false, discord: "", web: "", pagoPorLlave: 0, pausado: false };
    $("ksNombre").value = p.nombre || "";
    $("ksServicio").value = p.servicio || "lootlabs";
    $("ksLink").value = p.linkMonetizacion || "";
    $("ksTokenLv").value = "";
    $("ksTokenLv").placeholder = p.tieneTokenLinkvertise ? t("ksTokenLvGuardado") : "";
    $("ksTiempo").value = p.tiempoMinimo ?? 20;
    $("ksDuracion").value = p.duracionHoras ?? 24;
    $("ksUnUso").checked = Boolean(p.unSoloUso);
    $("ksAtar").checked = Boolean(p.atarJugador);
    $("ksFirmas").checked = Boolean(p.firmas);
    $("ksDiscord").value = p.discord || "";
    $("ksWeb").value = p.web || "";
    $("ksPago").value = p.pagoPorLlave || 0;
    $("ksPausado").checked = Boolean(p.pausado);
    $("ksBtnGuardar").querySelector("span").textContent = actual ? t("ksGuardar") : t("ksCrear");
    $("ksBtnBorrar").hidden = !actual;
    $("ksInfo").hidden = !actual;
    actualizarServicio();
    if (actual) {
      let base = api + "/k/" + actual.id;
      $("ksUrlJugadores").textContent = base;
      $("ksUrlDestino").textContent = base + "/fin" + (actual.servicio === "workink" ? "?token={TOKEN}" : "");
      $("ksTextoDestino").textContent = actual.servicio === "workink" ? t("ksDestinoWorkink") : actual.servicio === "linkvertise" ? t("ksDestinoLv") : t("ksDestinoOtro");
      $("ksIdTexto").textContent = actual.id;
      $("ksSecretoTexto").textContent = "•".repeat(24);
      $("ksSecretoTexto").dataset.visible = "0";
      $("ksBtnVerSecreto").textContent = t("ksMostrar");
      $("ksNegraCaja").hidden = false;
      pintarNegra();
    } else {
      $("ksNegraCaja").hidden = true;
    }
  }

  function actualizarServicio() {
    let srv = $("ksServicio").value;
    $("ksTokenLvFila").hidden = srv !== "linkvertise";
  }

  function leerForm() {
    return {
      id: actual ? actual.id : undefined,
      nombre: $("ksNombre").value.trim(),
      servicio: $("ksServicio").value,
      linkMonetizacion: $("ksLink").value.trim(),
      tokenLinkvertise: $("ksTokenLv").value.trim(),
      tiempoMinimo: Number($("ksTiempo").value || 0),
      duracionHoras: Number($("ksDuracion").value || 0),
      unSoloUso: $("ksUnUso").checked,
      atarJugador: esPro && $("ksAtar").checked,
      firmas: esPro && $("ksFirmas").checked,
      discord: $("ksDiscord").value.trim(),
      web: $("ksWeb").value.trim(),
      pagoPorLlave: Number($("ksPago").value || 0),
      pausado: $("ksPausado").checked
    };
  }

  async function cargarProyectos(idPreferido) {
    try {
      let datos = await llamar("/api/ks/proyectos");
      proyectos = datos.proyectos || [];
      esPro = Boolean(datos.esPro);
      actual = proyectos.find((p) => p.id === (idPreferido || (actual && actual.id))) || proyectos[0] || null;
      cargado = true;
      $("ksVacio").hidden = proyectos.length > 0;
      pintarSelector();
      llenarForm();
    } catch (err) {
      aviso("ksAvisoConfig", err.message, false);
    }
  }

  async function guardar() {
    let btn = $("ksBtnGuardar");
    btn.disabled = true;
    try {
      let datos = await llamar("/api/ks/proyectos", { method: "POST", body: leerForm() });
      await cargarProyectos(datos.proyecto.id);
      aviso("ksAvisoConfig", t("ksGuardado"), true);
    } catch (err) {
      aviso("ksAvisoConfig", err.message, false);
    }
    btn.disabled = false;
  }

  async function borrarProyecto() {
    if (!actual) return;
    let escrito = window.prompt(t("ksConfirmarBorrar") + " " + actual.nombre);
    if (escrito === null || escrito.trim() !== actual.nombre) return;
    try {
      await llamar("/api/ks/" + actual.id, { method: "DELETE" });
      actual = null;
      await cargarProyectos();
      aviso("ksAvisoConfig", t("ksBorrado"), true);
    } catch (err) {
      aviso("ksAvisoConfig", err.message, false);
    }
  }

  function pintarNegra() {
    let lista = $("ksNegraLista");
    if (!actual) return;
    let n = actual.negra || { u: [], h: [] };
    let items = [...(n.u || []).map((v) => ["u", v]), ...(n.h || []).map((v) => ["h", v])];
    lista.innerHTML = items.length
      ? items.map(([tipo, v]) => `<span class="chip-negra"><strong>${tipo === "u" ? "UserId" : "HWID"}</strong> ${escapar(v)}<button type="button" class="btn-x" data-negra-tipo="${tipo}" data-negra-valor="${escapar(v)}" aria-label="${escapar(t("ksQuitar"))}">×</button></span>`).join("")
      : `<p class="vacio">${escapar(t("ksNegraVacia"))}</p>`;
  }

  async function cambiarNegra(tipo, valor, accion) {
    try {
      let datos = await llamar("/api/ks/" + actual.id + "/negra", { method: "POST", body: { tipo, valor, accion } });
      actual.negra = datos.negra;
      $("ksNegraValor").value = "";
      pintarNegra();
      aviso("ksAvisoNegra", "", true);
    } catch (err) {
      aviso("ksAvisoNegra", err.message, false);
    }
  }

  async function cargarLlaves() {
    if (!actual) return;
    $("ksListaLlaves").innerHTML = `<p class="vacio">${escapar(t("ksCargando"))}</p>`;
    try {
      let datos = await llamar("/api/ks/" + actual.id + "/llaves");
      llaves = datos.llaves || [];
      pintarLlaves();
    } catch (err) {
      aviso("ksAvisoLlaves", err.message, false);
    }
  }

  function textoEstado(e) {
    return { nueva: t("ksEstNueva"), usada: t("ksEstUsada"), vencida: t("ksEstVencida"), revocada: t("ksEstRevocada") }[e] || e;
  }

  function claseEstado(e) {
    return { nueva: "azul", usada: "verde", vencida: "", revocada: "rojo" }[e] || "";
  }

  function llavesVisibles() {
    let q = ($("ksBuscarLlave").value || "").trim().toLowerCase();
    return llaves.filter((k) => {
      if (filtro !== "todas" && k.estado !== filtro) return false;
      if (!q) return true;
      return [k.llave, k.userId, k.hwid, k.nota].some((x) => String(x || "").toLowerCase().includes(q));
    });
  }

  function pintarLlaves() {
    let lista = $("ksListaLlaves");
    let vis = llavesVisibles();
    $("ksTotalLlaves").textContent = String(llaves.length);
    document.querySelectorAll("#ksFiltros [data-filtro]").forEach((b) => {
      let f = b.getAttribute("data-filtro");
      b.classList.toggle("activa", f === filtro);
      let n = f === "todas" ? llaves.length : llaves.filter((k) => k.estado === f).length;
      b.querySelector("em").textContent = String(n);
    });
    if (!vis.length) {
      lista.innerHTML = `<p class="vacio">${escapar(t("ksSinLlaves"))}</p>`;
      return;
    }
    lista.innerHTML = vis.slice(0, 300).map((k) => {
      let vence = k.expiraEn ? `${t("ksVence")}: ${fechaCorta(k.expiraEn)}` : k.duracion ? `${t("ksDuraDesdeUso")} ${Math.round(k.duracion / 3600000)}h ${t("ksDesdePrimerUso")}` : t("ksPermanente");
      let atado = k.userId ? `<span class="badge-script">UserId ${escapar(k.userId)}</span>` : "";
      let hw = k.hwid ? `<span class="badge-script" title="${escapar(k.hwid)}">HWID ✓</span>` : "";
      return `
        <div class="fila-llave" data-llave="${escapar(k.llave)}">
          <div class="llave-izq">
            <code class="codigo-llave">${escapar(k.llave)}</code>
            <div class="badges-script">
              <span class="badge-script ${claseEstado(k.estado)}">${escapar(textoEstado(k.estado))}</span>
              <span class="badge-script">${escapar(k.origen === "link" ? t("ksOrigenLink") : t("ksOrigenManual"))}</span>
              ${atado}${hw}
              ${k.nota ? `<span class="badge-script">${escapar(k.nota)}</span>` : ""}
            </div>
            <span class="mini-dato">${escapar(vence)}</span>
          </div>
          <div class="acciones-script">
            <button class="btn-azul btn-mini" type="button" data-ll="copiar">${escapar(t("ksCopiar"))}</button>
            ${k.revocada ? `<button class="btn-gris btn-mini" type="button" data-ll="reactivar">${escapar(t("ksReactivar"))}</button>` : `<button class="btn-gris btn-mini" type="button" data-ll="revocar">${escapar(t("ksRevocar"))}</button>`}
            ${k.userId || k.hwid ? `<button class="btn-gris btn-mini" type="button" data-ll="desvincular">${escapar(t("ksDesvincular"))}</button>` : ""}
            <button class="btn-gris btn-mini btn-peligro" type="button" data-ll="borrar">${escapar(t("ksBorrarLlave"))}</button>
          </div>
        </div>`;
    }).join("");
  }

  async function crearLlaves() {
    let btn = $("ksBtnCrearLlaves");
    btn.disabled = true;
    try {
      let datos = await llamar("/api/ks/" + actual.id + "/llaves", {
        method: "POST",
        body: {
          cantidad: Number($("ksCantidad").value || 1),
          duracionHoras: Number($("ksDurManual").value || 0),
          unSoloUso: $("ksUnUsoManual").checked,
          atarJugador: esPro && $("ksAtarManual").checked,
          nota: $("ksNotaManual").value.trim()
        }
      });
      llaves = [...(datos.llaves || []), ...llaves];
      filtro = "todas";
      pintarLlaves();
      aviso("ksAvisoLlaves", `${datos.llaves.length} ${t("ksLlavesCreadas")}`, true);
    } catch (err) {
      aviso("ksAvisoLlaves", err.message, false);
    }
    btn.disabled = false;
  }

  async function accionLlave(llave, accion, boton) {
    if (accion === "copiar") return copiar(llave, boton);
    if (accion === "borrar" && !window.confirm(t("ksConfirmarBorrarLlave"))) return;
    try {
      let datos = await llamar("/api/ks/" + actual.id + "/llaves/accion", { method: "POST", body: { llave, accion } });
      if (datos.borrada) llaves = llaves.filter((k) => k.llave !== llave);
      else {
        let i = llaves.findIndex((k) => k.llave === llave);
        if (i >= 0) {
          let m = { ...llaves[i], ...datos.llave };
          m.estado = m.revocada ? "revocada" : m.expiraEn && m.expiraEn < Date.now() ? "vencida" : m.usada ? "usada" : "nueva";
          llaves[i] = m;
        }
      }
      pintarLlaves();
    } catch (err) {
      aviso("ksAvisoLlaves", err.message, false);
    }
  }

  async function cargarStats() {
    if (!actual) return;
    $("ksTiles").innerHTML = `<p class="vacio">${escapar(t("ksCargando"))}</p>`;
    try {
      let [s, l] = await Promise.all([llamar("/api/ks/" + actual.id + "/stats"), llamar("/api/ks/" + actual.id + "/llaves")]);
      stats = s;
      llaves = l.llaves || [];
      pintarStats();
    } catch (err) {
      aviso("ksAvisoStats", err.message, false);
    }
  }

  function pintarStats() {
    let dias = stats.dias || [];
    let suma = (campo) => dias.reduce((a, d) => a + (d[campo] || 0), 0);
    let usadas = llaves.filter((k) => k.usada).length;
    let vencidas = llaves.filter((k) => k.estado === "vencida").length;
    let links = suma("llavesLink");
    let ingresos = links * (stats.pagoPorLlave || 0);
    let num = (n) => n.toLocaleString(document.documentElement.lang === "en" ? "en-US" : "es-MX");
    let tile = (titulo, valor, nota) => `<div class="tile-stat"><span class="tile-tit">${escapar(titulo)}</span><strong class="tile-num">${valor}</strong>${nota ? `<span class="tile-nota">${escapar(nota)}</span>` : ""}</div>`;
    $("ksTiles").innerHTML =
      tile(t("ksStatCreadas"), num(llaves.length)) +
      tile(t("ksStatUsadas"), num(usadas)) +
      tile(t("ksStatVencidas"), num(vencidas)) +
      tile(t("ksStatFallidas"), num(suma("fallidas")), t("ksStat14")) +
      tile(t("ksStatBloqueos"), num(suma("bloqueos")), t("ksStat14")) +
      tile(t("ksStatIngresos"), "$" + ingresos.toFixed(2), `${num(links)} ${t("ksStatLinks")}`);

    let max = Math.max(1, ...dias.map((d) => d.jugadores));
    let paso = max <= 4 ? 1 : Math.ceil(max / 4);
    let tope = Math.ceil(max / paso) * paso;
    let lineas = [];
    for (let v = 0; v <= tope; v += paso) lineas.push(v);
    $("ksGrafica").innerHTML = `
      <div class="graf-ejes">${lineas.slice().reverse().map((v) => `<span>${num(v)}</span>`).join("")}</div>
      <div class="graf-area">
        <div class="graf-grid">${lineas.map(() => "<i></i>").join("")}</div>
        <div class="graf-barras">
          ${dias.map((d) => {
            let alto = tope ? (d.jugadores / tope) * 100 : 0;
            let etiqueta = d.fecha.slice(5).split("-").reverse().join("/");
            return `<div class="graf-col" tabindex="0">
              <div class="graf-barra" style="height:${alto}%"></div>
              <span class="graf-tip">${escapar(etiqueta)}<br>${escapar(t("ksJugadores"))}: <strong>${num(d.jugadores)}</strong><br>${escapar(t("ksValidas"))}: ${num(d.validas)}</span>
              <span class="graf-x">${escapar(etiqueta)}</span>
            </div>`;
          }).join("")}
        </div>
      </div>`;
    $("ksTablaStats").innerHTML = `<table><thead><tr><th>${escapar(t("ksFecha"))}</th><th>${escapar(t("ksJugadores"))}</th><th>${escapar(t("ksValidas"))}</th><th>${escapar(t("ksFallidas"))}</th><th>${escapar(t("ksStatLinks"))}</th></tr></thead><tbody>${dias.slice().reverse().map((d) => `<tr><td>${escapar(d.fecha)}</td><td>${num(d.jugadores)}</td><td>${num(d.validas)}</td><td>${num(d.fallidas)}</td><td>${num(d.llavesLink)}</td></tr>`).join("")}</tbody></table>`;
  }

  function iniciar() {
    $("subtabsKey")?.addEventListener("click", (e) => {
      let b = e.target.closest("[data-sub]");
      if (b) cambiarSub(b.getAttribute("data-sub"));
    });
    $("ksBtnLogin")?.addEventListener("click", iniciarSesion);
    $("ksSelectProyecto")?.addEventListener("change", (e) => {
      actual = proyectos.find((p) => p.id === e.target.value) || null;
      llenarForm();
      aviso("ksAvisoConfig", "", true);
      if (sub === "llaves" || sub === "stats") cambiarSub(actual ? sub : "config");
    });
    $("ksServicio")?.addEventListener("change", actualizarServicio);
    $("ksBtnGuardar")?.addEventListener("click", guardar);
    $("ksBtnBorrar")?.addEventListener("click", borrarProyecto);
    $("ksBtnVerSecreto")?.addEventListener("click", () => {
      let el = $("ksSecretoTexto");
      let ver = el.dataset.visible !== "1";
      el.dataset.visible = ver ? "1" : "0";
      el.textContent = ver ? actual.secreto : "•".repeat(24);
      $("ksBtnVerSecreto").textContent = ver ? t("ksOcultar") : t("ksMostrar");
    });
    $("panelKey")?.addEventListener("click", (e) => {
      let b = e.target.closest("[data-copiar]");
      if (!b) return;
      let id = b.getAttribute("data-copiar");
      copiar(id === "ksSecretoTexto" ? actual.secreto : $(id).textContent, b);
    });
    $("ksBtnCrearLlaves")?.addEventListener("click", crearLlaves);
    $("ksBuscarLlave")?.addEventListener("input", pintarLlaves);
    $("ksFiltros")?.addEventListener("click", (e) => {
      let b = e.target.closest("[data-filtro]");
      if (!b) return;
      filtro = b.getAttribute("data-filtro");
      pintarLlaves();
    });
    $("ksBtnCopiarTodas")?.addEventListener("click", (e) => copiar(llavesVisibles().map((k) => k.llave).join("\n"), e.currentTarget));
    $("ksListaLlaves")?.addEventListener("click", (e) => {
      let b = e.target.closest("[data-ll]");
      if (!b) return;
      accionLlave(b.closest("[data-llave]").getAttribute("data-llave"), b.getAttribute("data-ll"), b);
    });
    $("ksBtnNegra")?.addEventListener("click", () => cambiarNegra($("ksNegraTipo").value, $("ksNegraValor").value.trim(), "agregar"));
    $("ksNegraLista")?.addEventListener("click", (e) => {
      let b = e.target.closest("[data-negra-tipo]");
      if (b) cambiarNegra(b.getAttribute("data-negra-tipo"), b.getAttribute("data-negra-valor"), "quitar");
    });
    $("ksVerTabla")?.addEventListener("click", () => {
      let tabla = $("ksTablaStats");
      tabla.hidden = !tabla.hidden;
    });
  }

  return {
    iniciar,
    alAbrir() {
      if (obtenerCuenta() && !cargado) cargarProyectos();
      cambiarSub(sub);
    },
    alCambiarCuenta() {
      proyectos = [];
      actual = null;
      llaves = [];
      cargado = false;
      if (!$("panelKey").hidden) {
        if (obtenerCuenta()) cargarProyectos();
        cambiarSub(sub);
      }
    },
    alCambiarIdioma() {
      if (!$("panelKey") || $("panelKey").hidden) return;
      if (cargado) {
        pintarSelector();
        llenarForm();
      }
      if (sub === "llaves" && llaves.length) pintarLlaves();
      if (sub === "stats" && stats) pintarStats();
    }
  };
}
