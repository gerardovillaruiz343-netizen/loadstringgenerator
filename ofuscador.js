const ofBloque = 65536;

export function ofMinificar(codigo) {
  let src = String(codigo || "").replace(/\r\n?/g, "\n");
  let n = src.length;
  let salida = [];
  let linea = "";
  let i = 0;

  const cerrar = () => {
    let l = linea.replace(/[ \t]+$/, "");
    if (l) salida.push(l);
    linea = "";
  };
  const poner = (x) => {
    linea += linea ? x : x.replace(/^[ \t]+/, "");
  };
  const largo = (p) => {
    if (src[p] !== "[") return -1;
    let j = p + 1;
    while (src[j] === "=") j++;
    if (src[j] !== "[") return -1;
    let cierre = "]" + "=".repeat(j - p - 1) + "]";
    let fin = src.indexOf(cierre, j + 1);
    return fin === -1 ? n : fin + cierre.length;
  };

  while (i < n) {
    let ch = src[i];
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      while (j < n && src[j] !== ch) j += src[j] === "\\" ? 2 : 1;
      j = Math.min(n, j + 1);
      linea += src.slice(i, j);
      i = j;
    } else if (ch === "[" && largo(i) !== -1) {
      let fin = largo(i);
      linea += src.slice(i, fin);
      i = fin;
    } else if (ch === "-" && src[i + 1] === "-") {
      let fin = largo(i + 2);
      if (fin !== -1) {
        poner(" ");
        i = fin;
      } else {
        while (i < n && src[i] !== "\n") i++;
      }
    } else if (ch === "\n") {
      cerrar();
      i++;
    } else {
      let j = i + 1;
      while (j < n && !"\"'`[-\n".includes(src[j])) j++;
      poner(src.slice(i, j));
      i = j;
    }
  }
  cerrar();
  return salida.join("\n");
}

function ofAzar(max) {
  return Math.floor(Math.random() * max);
}

function ofNombres() {
  let usados = new Set();
  return () => {
    let r;
    do {
      r = "_";
      for (let i = 0; i < 7; i++) r += "lIiLjJ1"[ofAzar(7)];
    } while (usados.has(r));
    usados.add(r);
    return r;
  };
}

function ofMezclar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    let j = ofAzar(i + 1);
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

function ofComprimir(b) {
  let n = b.length;
  let out = new Uint8Array(n + Math.ceil(n / 100) + 64);
  let o = 0;
  let tabla = new Int32Array(16384).fill(-1);
  let ancla = 0;
  let i = 0;
  const extra = (v) => {
    while (v >= 255) {
      out[o++] = 255;
      v -= 255;
    }
    out[o++] = v;
  };
  const emitir = (hasta, copia, dist) => {
    let lit = hasta - ancla;
    let m = copia ? copia - 4 : 0;
    out[o++] = (Math.min(lit, 15) << 4) | Math.min(m, 15);
    if (lit >= 15) extra(lit - 15);
    out.set(b.subarray(ancla, hasta), o);
    o += lit;
    if (copia) {
      out[o++] = dist & 255;
      out[o++] = dist >> 8;
      if (m >= 15) extra(m - 15);
    }
  };
  while (i + 4 <= n) {
    let h = Math.imul(b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24), 2654435761) >>> 18;
    let c = tabla[h];
    tabla[h] = i;
    if (c >= 0 && b[c] === b[i] && b[c + 1] === b[i + 1] && b[c + 2] === b[i + 2] && b[c + 3] === b[i + 3]) {
      let k = 4;
      while (i + k < n && b[c + k] === b[i + k]) k++;
      emitir(i, k, i - c);
      i += k;
      ancla = i;
    } else i++;
  }
  emitir(n, 0, 0);
  return out.subarray(0, o);
}

function ofEmpaquetar(b) {
  let lz = ofComprimir(b);
  let usa = lz.length < b.length;
  let datos = usa ? lz : b;
  let total = Math.ceil((datos.length + 4) / 4) * 4;
  let p = new Uint8Array(total);
  p[0] = usa ? 1 : 0;
  p[1] = datos.length & 255;
  p[2] = (datos.length >> 8) & 255;
  p[3] = (datos.length >> 16) & 255;
  p.set(datos, 4);
  return p;
}

export function ofOfuscar(codigo, nivel, fechaLimite, placeId) {
  nivel = Number(nivel) || 1;
  let cuerpo = String(codigo || "");
  if (placeId) cuerpo = `if game.PlaceId ~= ${placeId} then error("Unauthorized PlaceId",0) end\n` + cuerpo;
  if (nivel === 3 && fechaLimite) {
    let ts = Math.floor(new Date(fechaLimite + "T23:59:59Z").getTime() / 1000);
    if (!Number.isNaN(ts)) cuerpo = `if os.time() > ${ts} then error("Script expired",0) end\n` + cuerpo;
  }

  let signos = [];
  for (let c = 33; c < 127; c++) {
    let s = String.fromCharCode(c);
    if (!"\"'`\\<>&[]".includes(s)) signos.push(s);
  }
  let alfabeto = ofMezclar(signos).join("");
  let semillaA = 1000 + ofAzar(9000000);
  let semillaB = 1000 + ofAzar(9000000);
  let multA = 4 * (300 + ofAzar(15000)) + 1;
  let multB = 4 * (300 + ofAzar(15000)) + 1;
  let suma = 2 * (5000 + ofAzar(90000)) + 1;

  let bytes = new TextEncoder().encode(cuerpo);
  let bloques = [];
  let control = 7;
  for (let ini = 0, num = 1; ini < bytes.length || num === 1; ini += ofBloque, num++) {
    let p = ofEmpaquetar(bytes.subarray(ini, ini + ofBloque));
    let a = (semillaA + num * 7919) % 16777216;
    let b = (semillaB + num * 6101) % 16777216;
    let previo = num % 256;
    let partes = [];
    for (let i = 0; i < p.length; i += 4) {
      let v = 0;
      for (let j = 0; j < 4; j++) {
        let x = p[i + j];
        if (nivel === 3) control = (control * 31 + x) % 16777216;
        a = (a * multA + suma) % 16777216;
        x ^= Math.floor(a / 65536);
        if (nivel >= 2) {
          b = (b * multB + suma) % 16777216;
          x ^= Math.floor(b / 65536);
        }
        if (nivel === 3) {
          x ^= previo;
          previo = x;
        }
        v = v * 256 + x;
      }
      let t = "";
      for (let j = 0; j < 5; j++) {
        t = alfabeto[v % 85] + t;
        v = Math.floor(v / 85);
      }
      partes.push(t);
    }
    bloques.push(partes.join(""));
  }

  let orden = bloques.map((_, i) => i);
  if (nivel >= 2) ofMezclar(orden);
  let lugares = new Array(orden.length);
  orden.forEach((real, puesto) => (lugares[real] = puesto + 1));

  let nm = ofNombres();
  let [D, L, A, M, X, F, SB, CH, UN, R, C, S, N, H, SA, SBB, P, T, E, I, V, W, O, Q, K, G, J, Z, U, Y] = Array.from({ length: 30 }, nm);
  const num = (v) => {
    if (nivel === 1) return String(v);
    let r = ofAzar(90000) + 1;
    return ofAzar(2) ? `(${v + r}-${r})` : `(${r}+${v - r})`.replace("+-", "-");
  };
  const adorno = () => {
    let a = nm();
    let b = nm();
    return `local ${a}=function(${b}) return (${b} or ${100 + ofAzar(900)})*${100 + ofAzar(900)} end\n`;
  };

  let l = [];
  l.push("do\n");
  if (nivel >= 2) l.push(adorno());
  l.push(`local ${D}={${orden.map((r) => '"' + bloques[r] + '"').join(",")}}\n`);
  l.push(`local ${L}={${lugares.join(",")}}\n`);
  l.push(`local ${A}="${alfabeto}"\n`);
  if (nivel >= 2) l.push(adorno());
  l.push(`local ${X},${F},${SB},${CH},${UN}=bit32.bxor,math.floor,string.byte,string.char,table.unpack or unpack\n`);
  l.push(`local ${M}={} for ${I}=1,85 do ${M}[${SB}(${A},${I})]=${I}-1 end\n`);
  l.push(`local ${R},${C}={},7\n`);
  l.push(`for ${N}=1,#${L} do\n`);
  l.push(`local ${S}=${D}[${L}[${N}]]\n`);
  l.push(`local ${SA}=(${num(semillaA)}+${N}*7919)%16777216\n`);
  if (nivel >= 2) l.push(`local ${SBB}=(${num(semillaB)}+${N}*6101)%16777216\n`);
  if (nivel === 3) l.push(`local ${P}=${N}%256\n`);
  l.push(`local ${T},${H}={},0\n`);
  l.push(`for ${I}=1,#${S},5 do\n`);
  l.push(`local ${V},${W},${O},${Q},${K}=${SB}(${S},${I},${I}+4)\n`);
  l.push(`local ${E}=(((${M}[${V}]*85+${M}[${W}])*85+${M}[${O}])*85+${M}[${Q}])*85+${M}[${K}]\n`);
  l.push(`local ${G}=16777216\n`);
  l.push(`for ${J}=1,4 do\n`);
  l.push(`local ${Z}=${F}(${E}/${G}) ${E}=${E}-${Z}*${G} ${G}=${G}/256\n`);
  if (nivel === 3) l.push(`local ${U}=${Z} ${Z}=${X}(${Z},${P}) ${P}=${U}\n`);
  l.push(`${SA}=(${SA}*${num(multA)}+${num(suma)})%16777216 ${Z}=${X}(${Z},${F}(${SA}/65536))\n`);
  if (nivel >= 2) l.push(`${SBB}=(${SBB}*${num(multB)}+${num(suma)})%16777216 ${Z}=${X}(${Z},${F}(${SBB}/65536))\n`);
  if (nivel === 3) l.push(`${C}=(${C}*31+${Z})%16777216\n`);
  l.push(`${H}=${H}+1 ${T}[${H}]=${Z}\n`);
  l.push(`end end\n`);
  l.push(`local ${Y}=4+${T}[2]+${T}[3]*256+${T}[4]*65536\n`);
  l.push(`local ${O},${Q},${I}={},0,5\n`);
  l.push(`if ${T}[1]==1 then\n`);
  l.push(`while ${I}<=${Y} do\n`);
  l.push(`local ${K}=${T}[${I}] ${I}=${I}+1\n`);
  l.push(`local ${V},${W}=${F}(${K}/16),${K}%16\n`);
  l.push(`if ${V}==15 then repeat local ${J}=${T}[${I}] ${I}=${I}+1 ${V}=${V}+${J} until ${J}<255 end\n`);
  l.push(`for ${J}=1,${V} do ${O}[${Q}+${J}]=${T}[${I}+${J}-1] end\n`);
  l.push(`${Q}=${Q}+${V} ${I}=${I}+${V}\n`);
  l.push(`if ${I}<=${Y} then\n`);
  l.push(`local ${G}=${T}[${I}]+${T}[${I}+1]*256 ${I}=${I}+2\n`);
  l.push(`if ${W}==15 then repeat local ${J}=${T}[${I}] ${I}=${I}+1 ${W}=${W}+${J} until ${J}<255 end\n`);
  l.push(`for ${J}=${Q}+1,${Q}+${W}+4 do ${O}[${J}]=${O}[${J}-${G}] end\n`);
  l.push(`${Q}=${Q}+${W}+4\n`);
  l.push(`end end\n`);
  l.push(`else for ${J}=5,${Y} do ${Q}=${Q}+1 ${O}[${Q}]=${T}[${J}] end end\n`);
  l.push(`local ${Z}={} for ${J}=1,${Q},4096 do ${Z}[#${Z}+1]=${CH}(${UN}(${O},${J},math.min(${J}+4095,${Q}))) end\n`);
  l.push(`${R}[${N}]=table.concat(${Z})\n`);
  if (bloques.length > 24) l.push(`if ${N}%8==0 and task and coroutine.isyieldable() then task.wait() end\n`);
  l.push(`end\n`);
  if (nivel === 3) l.push(`if ${C}~=${num(control)} then error("[LoadstringGenerator] El script fue modificado o esta incompleto",0) end\n`);
  if (nivel === 3) l.push(adorno());
  l.push(`local ${V},${W}=(loadstring or load)(table.concat(${R}))\n`);
  l.push(`if not ${V} then error("[LoadstringGenerator] Error en el script original: "..tostring(${W}),0) end\n`);
  l.push(`do return ${V}() end\n`);
  l.push("end\n");
  let texto = l.join("");
  if (nivel === 1) return texto;
  let corte = texto.indexOf("\n", texto.indexOf(`local ${D}=`));
  return texto.slice(0, corte + 1) + texto.slice(corte + 1).replace(/\n(?=.)/g, " ");
}
