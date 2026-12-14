import { escapar, insigniaSvg, insigniaAdminSvg } from "./perfiles.js?v=4";

export const textosIa = {
  es: {
    tabIa: "IA",
    titIa: "Conecta tu IA",
    subIa: "Deja que Claude, ChatGPT, Gemini, DeepSeek u otra IA cree, ofusque, edite y borre tus scripts, genere loadstrings, maneje tu perfil y tu Key System, y busque scripts y perfiles por ti.",
    iaPaso1: "1. Crea un token",
    iaNombreToken: "Nombre",
    iaPhNombre: "Ej: Claude de mi PC",
    iaPermiso: "Permiso",
    iaPermTotal: "Total (leer y modificar)",
    iaPermLectura: "Solo lectura",
    iaBtnCrear: "Crear token",
    iaTokenNuevo: "Tu token (cópialo ahora, no se vuelve a mostrar)",
    iaAvisoToken: "Este token entra a tu cuenta. No lo compartas. Si se filtra, bórralo.",
    iaMisTokens: "Mis tokens",
    iaSinTokens: "Aún no tienes tokens.",
    iaBorrar: "Borrar",
    iaBorrarSeguro: "¿Borrar este token? La IA que lo use dejará de funcionar.",
    iaTotal: "Total",
    iaLectura: "Lectura",
    iaPaso2: "2. Conecta tu IA",
    iaUrlMcp: "URL del servidor MCP",
    iaSinTokenUrl: "Crea un token para ver tu URL completa.",
    iaPaso3: "3. Pídele cosas",
    iaEjemplos: "\"Crea un script que imprima hola y dame el loadstring\" · \"Ofusca este código y súbelo\" · \"Cámbiame la foto de perfil y la descripción\" · \"Busca scripts de auto farm\" · \"Hazme 20 keys de 24h\"",
    iaCopiar: "Copiar",
    iaCopiado: "¡Copiado!",
    iaCopiarPrompt: "Copiar prompt para cualquier IA",
    iaNota: "Los menús de cada app pueden cambiar con el tiempo.",
    iaGuiaClaude: "<ol><li>Abre Claude (web, escritorio o celular) → <b>Ajustes → Conectores</b>.</li><li>Toca <b>Agregar conector personalizado</b>.</li><li>Ponle de nombre <b>LoadstringGenerator</b> y pega tu URL.</li><li>En el chat, activa el conector desde el botón de herramientas.</li></ol>",
    iaGuiaClaudeCode: "<ol><li>Abre tu terminal.</li><li>Pega este comando:</li></ol>",
    iaGuiaChatgpt: "<ol><li><b>Ajustes → Apps y conectores → Avanzado</b> y activa <b>Modo desarrollador</b>.</li><li>Crea un conector nuevo y pega tu URL MCP.</li><li>O en un GPT personalizado: <b>Acciones → Importar desde URL</b> con el link de abajo, y en Autenticación elige <b>Clave API → Bearer</b> con tu token.</li></ol>",
    iaGuiaGemini: "<ol><li>La app de Gemini aún no deja conectar servidores propios: usa <b>Gemini CLI</b>.</li><li>Abre <code>~/.gemini/settings.json</code> y agrega esto:</li></ol>",
    iaGuiaCodex: "<ol><li>Abre <code>~/.codex/config.toml</code> y agrega:</li></ol>",
    iaGuiaCursor: "<ol><li>Cursor: <code>~/.cursor/mcp.json</code>. VS Code: <code>.vscode/mcp.json</code>.</li><li>Pega esto:</li></ol>",
    iaGuiaDeepseek: "<ol><li>El chat web de DeepSeek no se puede conectar a webs.</li><li>Usa DeepSeek dentro de una app con MCP: <b>Cherry Studio, Chatbox, Cline, OpenCode</b>, etc.</li><li>Agrega un servidor MCP tipo <b>Streamable HTTP</b> con tu URL. Ejemplo para OpenCode (<code>opencode.json</code>):</li></ol>",
    iaGuiaOtra: "<ol><li>Cualquier app con MCP: agrega un servidor <b>HTTP / Streamable HTTP</b> con tu URL.</li><li>Sin MCP: usa la API normal con tu token (ejemplo abajo) o copia el prompt para que la IA te dé los comandos.</li></ol>",
    iaGuiaOtraTab: "Otra / API",
    buscarTit: "Buscar perfiles",
    buscarPh: "Escribe un usuario...",
    buscarNada: "No se encontraron perfiles.",
    buscarCargando: "Buscando..."
  },
  en: {
    tabIa: "AI",
    titIa: "Connect your AI",
    subIa: "Let Claude, ChatGPT, Gemini, DeepSeek or any other AI create, obfuscate, edit and delete your scripts, generate loadstrings, manage your profile and Key System, and search scripts and profiles for you.",
    iaPaso1: "1. Create a token",
    iaNombreToken: "Name",
    iaPhNombre: "E.g. Claude on my PC",
    iaPermiso: "Permission",
    iaPermTotal: "Full (read and modify)",
    iaPermLectura: "Read only",
    iaBtnCrear: "Create token",
    iaTokenNuevo: "Your token (copy it now, it won't be shown again)",
    iaAvisoToken: "This token opens your account. Don't share it. If it leaks, delete it.",
    iaMisTokens: "My tokens",
    iaSinTokens: "You don't have tokens yet.",
    iaBorrar: "Delete",
    iaBorrarSeguro: "Delete this token? Any AI using it will stop working.",
    iaTotal: "Full",
    iaLectura: "Read",
    iaPaso2: "2. Connect your AI",
    iaUrlMcp: "MCP server URL",
    iaSinTokenUrl: "Create a token to see your full URL.",
    iaPaso3: "3. Ask it things",
    iaEjemplos: "\"Create a script that prints hello and give me the loadstring\" · \"Obfuscate this code and upload it\" · \"Change my profile picture and bio\" · \"Search auto farm scripts\" · \"Make 20 keys of 24h\"",
    iaCopiar: "Copy",
    iaCopiado: "Copied!",
    iaCopiarPrompt: "Copy prompt for any AI",
    iaNota: "Each app's menus may change over time.",
    iaGuiaClaude: "<ol><li>Open Claude (web, desktop or mobile) → <b>Settings → Connectors</b>.</li><li>Tap <b>Add custom connector</b>.</li><li>Name it <b>LoadstringGenerator</b> and paste your URL.</li><li>In the chat, turn the connector on from the tools button.</li></ol>",
    iaGuiaClaudeCode: "<ol><li>Open your terminal.</li><li>Paste this command:</li></ol>",
    iaGuiaChatgpt: "<ol><li><b>Settings → Apps & Connectors → Advanced</b> and turn on <b>Developer mode</b>.</li><li>Create a new connector and paste your MCP URL.</li><li>Or in a custom GPT: <b>Actions → Import from URL</b> with the link below, and under Authentication pick <b>API Key → Bearer</b> with your token.</li></ol>",
    iaGuiaGemini: "<ol><li>The Gemini app can't connect custom servers yet: use <b>Gemini CLI</b>.</li><li>Open <code>~/.gemini/settings.json</code> and add this:</li></ol>",
    iaGuiaCodex: "<ol><li>Open <code>~/.codex/config.toml</code> and add:</li></ol>",
    iaGuiaCursor: "<ol><li>Cursor: <code>~/.cursor/mcp.json</code>. VS Code: <code>.vscode/mcp.json</code>.</li><li>Paste this:</li></ol>",
    iaGuiaDeepseek: "<ol><li>DeepSeek's web chat can't connect to websites.</li><li>Use DeepSeek inside an app with MCP: <b>Cherry Studio, Chatbox, Cline, OpenCode</b>, etc.</li><li>Add a <b>Streamable HTTP</b> MCP server with your URL. Example for OpenCode (<code>opencode.json</code>):</li></ol>",
    iaGuiaOtra: "<ol><li>Any app with MCP: add an <b>HTTP / Streamable HTTP</b> server with your URL.</li><li>No MCP: use the regular API with your token (example below) or copy the prompt so the AI gives you the commands.</li></ol>",
    iaGuiaOtraTab: "Other / API",
    buscarTit: "Search profiles",
    buscarPh: "Type a username...",
    buscarNada: "No profiles found.",
    buscarCargando: "Searching..."
  }
};

const guias = [
  { id: "claude", nombre: "Claude", texto: "iaGuiaClaude", codigo: (u) => u.mcp },
  { id: "claudecode", nombre: "Claude Code", texto: "iaGuiaClaudeCode", codigo: (u) => "claude mcp add --transport http loadstring " + u.mcp },
  { id: "chatgpt", nombre: "ChatGPT", texto: "iaGuiaChatgpt", codigo: (u) => u.mcp + "\n\n" + u.openapi },
  { id: "gemini", nombre: "Gemini", texto: "iaGuiaGemini", codigo: (u) => JSON.stringify({ mcpServers: { loadstring: { httpUrl: u.mcp } } }, null, 2) },
  { id: "codex", nombre: "Codex CLI", texto: "iaGuiaCodex", codigo: (u) => '[mcp_servers.loadstring]\nurl = "' + u.mcp + '"' },
  { id: "cursor", nombre: "Cursor / VS Code", texto: "iaGuiaCursor", codigo: (u) => JSON.stringify({ mcpServers: { loadstring: { url: u.mcp } } }, null, 2) + "\n\n" + JSON.stringify({ servers: { loadstring: { type: "http", url: u.mcp } } }, null, 2) },
  { id: "deepseek", nombre: "DeepSeek", texto: "iaGuiaDeepseek", codigo: (u) => JSON.stringify({ mcp: { loadstring: { type: "remote", url: u.mcp } } }, null, 2) },
  { id: "otra", nombre: "", texto: "iaGuiaOtra", codigo: (u) => "curl -X POST " + u.api + "/api/ia/listar_scripts \\\n  -H \"Authorization: Bearer " + u.token + "\" \\\n  -H \"Content-Type: application/json\" -d '{}'\n\n" + u.api + "/llms.txt" }
];

function copiarTexto(texto, boton, t) {
  let fin = () => {
    if (!boton || boton.dataset.copiando) return;
    let antes = boton.innerHTML;
    boton.dataset.copiando = "1";
    boton.textContent = t("iaCopiado");
    setTimeout(() => {
      boton.innerHTML = antes;
      delete boton.dataset.copiando;
    }, 1400);
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(fin, fin);
  else {
    let a = document.createElement("textarea");
    a.value = texto;
    document.body.appendChild(a);
    a.select();
    try {
      document.execCommand("copy");
    } catch {}
    a.remove();
    fin();
  }
}

export function crearPanelIa({ api, t, obtenerCuenta }) {
  const $ = (id) => document.getElementById(id);
  let tokens = [];
  let tokenNuevo = "";
  let guia = "claude";
  let cargado = false;

  function aviso(texto, ok) {
    let el = $("iaAviso");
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
    let d = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(d.error || "Error");
    return d;
  }

  function urls() {
    let token = tokenNuevo || "TU_TOKEN";
    return { token, api, mcp: api + "/mcp/" + token, openapi: api + "/openapi.json" };
  }

  function pintarTokens() {
    let caja = $("iaListaTokens");
    if (!caja) return;
    if (!tokens.length) {
      caja.innerHTML = `<p class="vacio">${escapar(t("iaSinTokens"))}</p>`;
      return;
    }
    caja.innerHTML = tokens
      .map(
        (x) => `
      <div class="fila-token" data-id="${escapar(x.id)}">
        <div class="token-datos">
          <strong>${escapar(x.nombre)}</strong>
          <span class="nota-mini">lgk_••••${escapar(x.pista)} · ${escapar(x.permiso === "lectura" ? t("iaLectura") : t("iaTotal"))} · ${escapar(new Date(x.creadoEn).toLocaleDateString())}</span>
        </div>
        <button class="btn-gris btn-mini btn-peligro" type="button" data-borrar-token="${escapar(x.id)}">${escapar(t("iaBorrar"))}</button>
      </div>`
      )
      .join("");
  }

  function pintarGuia() {
    let u = urls();
    let g = guias.find((x) => x.id === guia) || guias[0];
    $("iaTabsGuia").innerHTML = guias
      .map((x) => `<button class="subtab${x.id === guia ? " activa" : ""}" type="button" data-guia="${x.id}"><span>${escapar(x.nombre || t("iaGuiaOtraTab"))}</span></button>`)
      .join("");
    $("iaGuiaTexto").innerHTML = t(g.texto);
    $("iaGuiaCodigo").textContent = g.codigo(u);
    $("iaUrlMcp").textContent = u.mcp;
    $("iaNotaUrl").hidden = Boolean(tokenNuevo);
  }

  function pintar() {
    pintarTokens();
    pintarGuia();
    $("iaCajaNuevo").hidden = !tokenNuevo;
    if (tokenNuevo) $("iaTokenTexto").textContent = tokenNuevo;
    let btn = $("iaBtnCrear");
    if (btn) btn.disabled = tokens.length >= 5;
  }

  async function cargar() {
    if (!obtenerCuenta()) return;
    try {
      let d = await llamar("/api/tokens");
      tokens = d.tokens || [];
      cargado = true;
      pintar();
    } catch (e) {
      aviso(e.message, false);
    }
  }

  async function crear() {
    aviso("");
    let btn = $("iaBtnCrear");
    btn.disabled = true;
    try {
      let d = await llamar("/api/tokens", { method: "POST", body: { nombre: $("iaNombre").value.trim(), permiso: $("iaPermiso").value } });
      tokenNuevo = d.token;
      tokens.push(d.info);
      $("iaNombre").value = "";
      pintar();
      $("iaCajaNuevo").scrollIntoView({ behavior: "smooth", block: "center" });
    } catch (e) {
      aviso(e.message, false);
    } finally {
      btn.disabled = tokens.length >= 5;
    }
  }

  async function borrar(id) {
    if (!confirm(t("iaBorrarSeguro"))) return;
    try {
      await llamar("/api/tokens/" + id, { method: "DELETE" });
      tokens = tokens.filter((x) => x.id !== id);
      if (tokenNuevo && tokens.every((x) => !tokenNuevo.endsWith(x.pista))) tokenNuevo = "";
      pintar();
    } catch (e) {
      aviso(e.message, false);
    }
  }

  function prompt() {
    let u = urls();
    return [
      "Quiero que manejes mi cuenta de LoadstringGenerator (scripts de Roblox y Key System).",
      "Si tienes herramientas MCP conectadas, úsalas. Si no, dame los comandos curl para ejecutarlos yo.",
      "API: POST " + api + "/api/ia/{herramienta} con header 'Authorization: Bearer " + u.token + "' y un JSON con los parámetros.",
      "Lista de herramientas y parámetros: " + api + "/llms.txt",
      "Reglas: usa mi_cuenta primero, lista antes de usar IDs y pregúntame antes de borrar algo."
    ].join("\n");
  }

  function iniciar() {
    $("iaBtnCrear")?.addEventListener("click", crear);
    $("panelIa")?.addEventListener("click", (e) => {
      let b = e.target.closest("[data-borrar-token]");
      if (b) return borrar(b.getAttribute("data-borrar-token"));
      let g = e.target.closest("[data-guia]");
      if (g) {
        guia = g.getAttribute("data-guia");
        return pintarGuia();
      }
      let c = e.target.closest("[data-copiar-ia]");
      if (c) {
        let id = c.getAttribute("data-copiar-ia");
        copiarTexto(id === "prompt" ? prompt() : $(id).textContent, c, t);
      }
    });
  }

  iniciar();
  pintarGuia();

  return {
    alAbrir() {
      if (!cargado) cargar();
      else pintar();
    },
    alCambiarCuenta() {
      tokens = [];
      tokenNuevo = "";
      cargado = false;
      pintar();
      if (obtenerCuenta() && !$("panelIa").hidden) cargar();
    },
    alCambiarIdioma() {
      pintar();
    }
  };
}

export function crearBuscador({ api, t, entrada, resultados, enlace }) {
  let reloj = null;
  let ultima = "";
  let cache = new Map();

  function tarjeta(p) {
    let inicial = escapar((p.nombre || p.usuario || "?").trim().charAt(0).toUpperCase() || "?");
    let foto = p.avatar ? `<img class="foto-busqueda" src="${escapar(p.avatar)}" alt="" referrerpolicy="no-referrer">` : `<div class="foto-busqueda foto-inicial">${inicial}</div>`;
    return `
      <a class="resultado-perfil" href="${escapar(enlace(p.usuario))}">
        ${foto}
        <div class="resultado-datos">
          <div class="perfil-nombre"><strong>${escapar(p.nombre || p.usuario)}</strong>${p.verificado ? `<span class="insignia-wrap">${insigniaSvg(16)}</span>` : ""}${p.admin ? `<span class="insignia-wrap pegada">${insigniaAdminSvg(16)}</span>` : ""}</div>
          <span class="perfil-usuario">@${escapar(p.usuario)}</span>
          ${p.descripcion ? `<span class="resultado-desc">${escapar(p.descripcion)}</span>` : ""}
        </div>
      </a>`;
  }

  function pintar(lista) {
    resultados.hidden = false;
    resultados.innerHTML = lista.length ? lista.map(tarjeta).join("") : `<p class="vacio">${escapar(t("buscarNada"))}</p>`;
  }

  async function buscar(q) {
    if (cache.has(q)) return pintar(cache.get(q));
    resultados.hidden = false;
    resultados.innerHTML = `<p class="vacio">${escapar(t("buscarCargando"))}</p>`;
    try {
      let r = await fetch(api + "/api/buscar?q=" + encodeURIComponent(q));
      let d = await r.json();
      cache.set(q, d.resultados || []);
      if (q === ultima) pintar(d.resultados || []);
    } catch {
      if (q === ultima) pintar([]);
    }
  }

  entrada.addEventListener("input", () => {
    let q = entrada.value.trim().replace(/^@+/, "").toLowerCase().replace(/[^a-z0-9_.]/g, "");
    ultima = q;
    clearTimeout(reloj);
    if (!q) {
      resultados.hidden = true;
      resultados.innerHTML = "";
      return;
    }
    reloj = setTimeout(() => buscar(q), 350);
  });
}
