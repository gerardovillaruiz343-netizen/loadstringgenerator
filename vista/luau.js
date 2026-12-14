var LuauVM = (function () {
  "use strict";

  const PALABRAS = new Set(["and", "break", "do", "else", "elseif", "end", "false", "for", "function", "if", "in", "local", "nil", "not", "or", "repeat", "return", "then", "true", "until", "while"]);

  class ErrorLua extends Error {
    constructor(valor) {
      super(typeof valor === "string" ? valor : "error");
      this.valor = valor;
    }
  }

  class Detener extends Error {
    constructor(m) {
      super(m || "detenido");
    }
  }

  function aBytes(texto) {
    let b = new TextEncoder().encode(String(texto));
    let partes = [];
    for (let i = 0; i < b.length; i += 8192) partes.push(String.fromCharCode.apply(null, b.subarray(i, i + 8192)));
    return partes.join("");
  }

  function deBytes(s) {
    s = String(s);
    let simple = true;
    for (let i = 0; i < s.length; i++) {
      if (s.charCodeAt(i) > 127) {
        simple = false;
        break;
      }
    }
    if (simple) return s;
    let b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255;
    return new TextDecoder("utf-8", { fatal: false }).decode(b);
  }

  function lex(src) {
    let i = 0;
    let n = src.length;
    let linea = 1;
    const fallo = (m) => {
      throw new ErrorLua("script:" + linea + ": " + m);
    };
    const esLetra = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c > 127;
    const esDigito = (c) => c >= 48 && c <= 57;
    const esHex = (c) => esDigito(c) || (c >= 65 && c <= 70) || (c >= 97 && c <= 102);

    function nivelLargo() {
      let j = i + 1;
      let nivel = 0;
      while (src.charCodeAt(j) === 61) {
        nivel++;
        j++;
      }
      return src.charCodeAt(j) === 91 ? nivel : -1;
    }

    function leerLargo(nivel) {
      i += nivel + 2;
      if (src[i] === "\r") i++;
      if (src[i] === "\n") {
        linea++;
        i++;
      }
      let cierre = "]" + "=".repeat(nivel) + "]";
      let fin = src.indexOf(cierre, i);
      if (fin < 0) fallo("unfinished long string/comment");
      let s = src.slice(i, fin);
      for (let k = 0; k < s.length; k++) if (s.charCodeAt(k) === 10) linea++;
      i = fin + cierre.length;
      return s;
    }

    function utf8(cp) {
      if (cp < 0x80) return String.fromCharCode(cp);
      if (cp < 0x800) return String.fromCharCode(0xc0 | (cp >> 6), 0x80 | (cp & 63));
      if (cp < 0x10000) return String.fromCharCode(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      return String.fromCharCode(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    }

    function escape() {
      i++;
      let c = src[i];
      switch (c) {
        case "n": i++; return "\n";
        case "t": i++; return "\t";
        case "r": i++; return "\r";
        case "a": i++; return "\x07";
        case "b": i++; return "\b";
        case "f": i++; return "\f";
        case "v": i++; return "\v";
        case "\\": case '"': case "'": case "`": case "{": case "}":
          i++;
          return c;
        case "\n":
          linea++;
          i++;
          return "\n";
        case "\r":
          i++;
          if (src[i] === "\n") i++;
          linea++;
          return "\n";
        case "z":
          i++;
          while (i < n && /\s/.test(src[i])) {
            if (src[i] === "\n") linea++;
            i++;
          }
          return "";
        case "x": {
          let h = src.substr(i + 1, 2);
          if (!/^[0-9a-fA-F]{2}$/.test(h)) fallo("invalid hex escape");
          i += 3;
          return String.fromCharCode(parseInt(h, 16));
        }
        case "u": {
          if (src[i + 1] !== "{") fallo("invalid unicode escape");
          let fin = src.indexOf("}", i);
          let cp = parseInt(src.slice(i + 2, fin), 16);
          if (fin < 0 || isNaN(cp)) fallo("invalid unicode escape");
          i = fin + 1;
          return utf8(cp);
        }
        default: {
          if (c !== undefined && esDigito(c.charCodeAt(0))) {
            let d = "";
            while (d.length < 3 && i < n && esDigito(src.charCodeAt(i))) d += src[i++];
            let v = parseInt(d, 10);
            if (v > 255) fallo("invalid decimal escape");
            return String.fromCharCode(v);
          }
          fallo("invalid escape sequence '\\" + (c || "") + "'");
        }
      }
    }

    function leerCadena(q) {
      i++;
      let out = "";
      while (true) {
        if (i >= n) fallo("unfinished string");
        let c = src[i];
        if (c === q) {
          i++;
          return out;
        }
        if (c === "\n") fallo("unfinished string");
        if (c === "\\") out += escape();
        else {
          let j = i;
          while (j < n && src[j] !== q && src[j] !== "\\" && src[j] !== "\n") j++;
          out += src.slice(i, j);
          i = j;
        }
      }
    }

    function leerNumero() {
      let ini = i;
      let c = src[i];
      if (c === "0" && (src[i + 1] === "x" || src[i + 1] === "X")) {
        i += 2;
        while (i < n && (esHex(src.charCodeAt(i)) || src[i] === "_")) i++;
        let v = parseInt(src.slice(ini + 2, i).replace(/_/g, ""), 16);
        if (isNaN(v)) fallo("malformed number");
        return v;
      }
      if (c === "0" && (src[i + 1] === "b" || src[i + 1] === "B")) {
        i += 2;
        while (i < n && (src[i] === "0" || src[i] === "1" || src[i] === "_")) i++;
        return parseInt(src.slice(ini + 2, i).replace(/_/g, ""), 2);
      }
      while (i < n && (esDigito(src.charCodeAt(i)) || src[i] === "_" || src[i] === ".")) {
        if (src[i] === "." && src[i + 1] === ".") break;
        i++;
      }
      if (src[i] === "e" || src[i] === "E") {
        i++;
        if (src[i] === "+" || src[i] === "-") i++;
        while (i < n && esDigito(src.charCodeAt(i))) i++;
      }
      let t = src.slice(ini, i).replace(/_/g, "");
      let v = Number(t);
      if (isNaN(v) || esLetra(src.charCodeAt(i))) fallo("malformed number near '" + t + "'");
      return v;
    }

    const OPS3 = ["...", "..=", "//="];
    const OPS2 = ["..", "//", "==", "~=", "<=", ">=", "+=", "-=", "*=", "/=", "%=", "^=", "::", "->"];

    function token() {
      while (i < n) {
        let c = src.charCodeAt(i);
        if (c === 10) {
          linea++;
          i++;
        } else if (c === 32 || c === 9 || c === 13 || c === 11 || c === 12) i++;
        else if (c === 45 && src.charCodeAt(i + 1) === 45) {
          i += 2;
          if (src[i] === "[") {
            let nv = nivelLargo();
            if (nv >= 0) {
              leerLargo(nv);
              continue;
            }
          }
          while (i < n && src.charCodeAt(i) !== 10) i++;
        } else break;
      }
      if (i >= n) return { t: "eof", v: "<eof>", l: linea };
      let l = linea;
      let c = src.charCodeAt(i);
      let ch = src[i];
      if (esLetra(c)) {
        let j = i + 1;
        while (j < n) {
          let d = src.charCodeAt(j);
          if (esLetra(d) || esDigito(d)) j++;
          else break;
        }
        let w = src.slice(i, j);
        i = j;
        return { t: PALABRAS.has(w) ? "k" : "n", v: w, l };
      }
      if (esDigito(c) || (ch === "." && esDigito(src.charCodeAt(i + 1)))) return { t: "num", v: leerNumero(), l };
      if (ch === '"' || ch === "'") return { t: "str", v: leerCadena(ch), l };
      if (ch === "[") {
        let nv = nivelLargo();
        if (nv >= 0) return { t: "str", v: leerLargo(nv), l };
      }
      if (ch === "`") return leerInterpolada(l);
      let s3 = src.substr(i, 3);
      if (OPS3.includes(s3)) {
        i += 3;
        return { t: "o", v: s3, l };
      }
      let s2 = src.substr(i, 2);
      if (OPS2.includes(s2)) {
        i += 2;
        return { t: "o", v: s2, l };
      }
      if ("+-*/%^#&~|<>=(){}[];:,.?@!".includes(ch)) {
        i++;
        return { t: "o", v: ch, l };
      }
      fallo("unexpected symbol near '" + ch + "'");
    }

    function leerInterpolada(l) {
      i++;
      let partes = [];
      let actual = "";
      while (true) {
        if (i >= n) fallo("unfinished interpolated string");
        let ch = src[i];
        if (ch === "`") {
          i++;
          break;
        }
        if (ch === "\n") fallo("unfinished interpolated string");
        if (ch === "\\") {
          actual += escape();
          continue;
        }
        if (ch === "{") {
          i++;
          partes.push(actual);
          actual = "";
          let toks = [];
          let prof = 0;
          while (true) {
            let tk = token();
            if (tk.t === "eof") fallo("unfinished interpolated string");
            if (tk.t === "o" && tk.v === "{") prof++;
            if (tk.t === "o" && tk.v === "}") {
              if (prof === 0) break;
              prof--;
            }
            toks.push(tk);
          }
          toks.push({ t: "eof", v: "<eof>", l: linea });
          partes.push(toks);
          continue;
        }
        actual += ch;
        i++;
      }
      partes.push(actual);
      return { t: "is", v: partes, l };
    }

    const toks = [];
    while (true) {
      let tk = token();
      toks.push(tk);
      if (tk.t === "eof") break;
    }
    return toks;
  }

  const PRIO = {
    or: [1, 1], and: [2, 2],
    "<": [3, 3], ">": [3, 3], "<=": [3, 3], ">=": [3, 3], "~=": [3, 3], "==": [3, 3],
    "..": [9, 8], "+": [10, 10], "-": [10, 10],
    "*": [11, 11], "/": [11, 11], "//": [11, 11], "%": [11, 11],
    "^": [14, 13]
  };
  const PRIO_UNARIO = 12;

  function parsear(toks) {
    let p = 0;
    const ver = (o = 0) => toks[p + o];
    const sig = () => toks[p++];
    const esOp = (v, o = 0) => {
      let t = toks[p + o];
      return t.t === "o" && t.v === v;
    };
    const esK = (v, o = 0) => {
      let t = toks[p + o];
      return t.t === "k" && t.v === v;
    };
    const mostrar = (t) => (t.t === "eof" ? "<eof>" : t.t === "str" ? "string" : t.t === "is" ? "string" : "'" + t.v + "'");
    const fallo = (m, t) => {
      t = t || ver();
      throw new ErrorLua("script:" + t.l + ": " + m);
    };
    const aceptar = (v) => {
      if (esOp(v) || esK(v)) {
        p++;
        return true;
      }
      return false;
    };
    const esperar = (v, que, linea) => {
      if (aceptar(v)) return;
      if (que) fallo("Expected '" + v + "' (to close '" + que + "' at line " + linea + "), got " + mostrar(ver()));
      fallo("Expected '" + v + "', got " + mostrar(ver()));
    };
    const nombre = () => {
      let t = ver();
      if (t.t !== "n") fallo("Expected identifier, got " + mostrar(t));
      p++;
      return t.v;
    };

    function saltarBalanceado(abre, cierra) {
      let prof = 0;
      do {
        let t = sig();
        if (t.t === "eof") fallo("unexpected end of type");
        if (t.t === "o" && t.v === abre) prof++;
        else if (t.t === "o" && t.v === cierra) prof--;
        else if (abre === "<" && t.t === "o" && t.v === ">>") prof -= 2;
      } while (prof > 0);
    }

    function saltarTipoSimple() {
      let t = ver();
      if (t.t === "o" && t.v === "<") {
        saltarBalanceado("<", ">");
        t = ver();
      }
      if (t.t === "o" && t.v === "(") {
        saltarBalanceado("(", ")");
        if (aceptar("->")) saltarTipo();
      } else if (t.t === "o" && t.v === "{") saltarBalanceado("{", "}");
      else if (t.t === "o" && t.v === "...") {
        p++;
        saltarTipoSimple();
      } else if (t.t === "str" || t.t === "is" || t.t === "num") p++;
      else if (t.t === "k" && (t.v === "nil" || t.v === "true" || t.v === "false")) p++;
      else if (t.t === "k" && t.v === "function") {
        p++;
        saltarBalanceado("(", ")");
        if (aceptar("->")) saltarTipo();
      } else if (t.t === "n") {
        p++;
        if (t.v === "typeof" && esOp("(")) saltarBalanceado("(", ")");
        while (esOp(".") && ver(1).t === "n") p += 2;
        if (esOp("<")) saltarBalanceado("<", ">");
      } else fallo("Expected type, got " + mostrar(t));
      while (esOp("?")) p++;
    }

    function saltarTipo() {
      aceptar("|") || aceptar("&");
      saltarTipoSimple();
      while (esOp("|") || esOp("&") || esOp("?")) {
        if (aceptar("?")) continue;
        p++;
        saltarTipoSimple();
      }
    }

    function bloque() {
      let cuerpo = [];
      while (true) {
        let t = ver();
        if (t.t === "eof") break;
        if (t.t === "k" && (t.v === "end" || t.v === "else" || t.v === "elseif" || t.v === "until")) break;
        if (t.t === "k" && t.v === "return") {
          p++;
          let exps = [];
          let tt = ver();
          if (!(tt.t === "eof" || (tt.t === "k" && ["end", "else", "elseif", "until"].includes(tt.v)) || (tt.t === "o" && tt.v === ";"))) exps = listaExp();
          aceptar(";");
          cuerpo.push({ k: "return", exps, l: t.l });
          break;
        }
        let s = sentencia();
        if (s) cuerpo.push(s);
      }
      return cuerpo;
    }

    function esContinue() {
      let t = ver();
      if (t.t !== "n" || t.v !== "continue") return false;
      let s = ver(1);
      if (s.t === "eof" || s.t === "k" || s.t === "n") return true;
      if (s.t === "o" && s.v === ";") return true;
      return false;
    }

    function sentencia() {
      let t = ver();
      let l = t.l;
      if (t.t === "o" && t.v === ";") {
        p++;
        return null;
      }
      if (t.t === "k") {
        switch (t.v) {
          case "if": {
            p++;
            let clausulas = [];
            let c = expr();
            esperar("then");
            clausulas.push([c, bloque()]);
            let sino = null;
            while (true) {
              if (aceptar("elseif")) {
                let c2 = expr();
                esperar("then");
                clausulas.push([c2, bloque()]);
              } else if (aceptar("else")) {
                sino = bloque();
                esperar("end", "if", l);
                break;
              } else {
                esperar("end", "if", l);
                break;
              }
            }
            return { k: "if", clausulas, sino, l };
          }
          case "while": {
            p++;
            let c = expr();
            esperar("do");
            let b = bloque();
            esperar("end", "while", l);
            return { k: "while", c, b, l };
          }
          case "do": {
            p++;
            let b = bloque();
            esperar("end", "do", l);
            return { k: "do", b, l };
          }
          case "for": {
            p++;
            let n1 = nombre();
            if (aceptar(":")) saltarTipo();
            if (aceptar("=")) {
              let a = expr();
              esperar(",");
              let b = expr();
              let c = null;
              if (aceptar(",")) c = expr();
              esperar("do");
              let cuerpo = bloque();
              esperar("end", "for", l);
              return { k: "fornum", v: n1, a, b, c, cuerpo, l };
            }
            let nombres = [n1];
            while (aceptar(",")) {
              nombres.push(nombre());
              if (aceptar(":")) saltarTipo();
            }
            esperar("in");
            let exps = listaExp();
            esperar("do");
            let cuerpo = bloque();
            esperar("end", "for", l);
            return { k: "forin", nombres, exps, cuerpo, l };
          }
          case "repeat": {
            p++;
            let b = bloque();
            esperar("until", "repeat", l);
            let c = expr();
            return { k: "repeat", b, c, l };
          }
          case "function": {
            p++;
            let ruta = [nombre()];
            let metodo = false;
            while (aceptar(".")) ruta.push(nombre());
            if (aceptar(":")) {
              ruta.push(nombre());
              metodo = true;
            }
            let f = cuerpoFuncion(metodo, ruta.join(metodo ? ":" : "."), l);
            return { k: "function", ruta, metodo, f, l };
          }
          case "local": {
            p++;
            if (aceptar("function")) {
              let nm = nombre();
              let f = cuerpoFuncion(false, nm, l);
              return { k: "localfunc", n: nm, f, l };
            }
            let nombres = [];
            do {
              nombres.push(nombre());
              if (aceptar("<")) {
                nombre();
                esperar(">");
              }
              if (aceptar(":")) saltarTipo();
            } while (aceptar(","));
            let exps = [];
            if (aceptar("=")) exps = listaExp();
            return { k: "local", nombres, exps, l };
          }
          case "return":
            fallo("'return' must be the last statement");
            break;
          case "break":
            p++;
            return { k: "break", l };
        }
      }
      if (esContinue()) {
        p++;
        return { k: "continue", l };
      }
      if (t.t === "n" && (t.v === "type" || t.v === "export")) {
        let o = t.v === "export" ? 1 : 0;
        let esTipo = o === 0 || (ver(1).t === "n" && ver(1).v === "type");
        if (esTipo && ver(o + 1).t === "n" && ver(o + 2).t === "o" && (ver(o + 2).v === "=" || ver(o + 2).v === "<")) {
          p += o + 2;
          if (esOp("<")) saltarBalanceado("<", ">");
          esperar("=");
          saltarTipo();
          return null;
        }
      }
      let e = expSufijo();
      if (esOp("=") || esOp(",")) {
        let objetivos = [e];
        while (aceptar(",")) objetivos.push(expSufijo());
        esperar("=");
        let exps = listaExp();
        for (let o of objetivos) if (o.k !== "name" && o.k !== "index") fallo("Assigned expression must be a variable or a field", ver());
        return { k: "assign", objetivos, exps, l };
      }
      let tc = ver();
      if (tc.t === "o" && ["+=", "-=", "*=", "/=", "//=", "%=", "^=", "..="].includes(tc.v)) {
        p++;
        if (e.k !== "name" && e.k !== "index") fallo("Assigned expression must be a variable or a field");
        let v = expr();
        return { k: "compound", obj: e, op: tc.v.slice(0, -1), v, l };
      }
      if (e.k !== "call" && e.k !== "method") fallo("Incomplete statement: expected assignment or a function call", ver());
      return { k: "call", e, l };
    }

    function cuerpoFuncion(metodo, nombreF, l) {
      if (esOp("<")) saltarBalanceado("<", ">");
      esperar("(");
      let params = metodo ? ["self"] : [];
      let vararg = false;
      if (!esOp(")")) {
        do {
          if (aceptar("...")) {
            vararg = true;
            if (aceptar(":")) saltarTipo();
            break;
          }
          params.push(nombre());
          if (aceptar(":")) saltarTipo();
        } while (aceptar(","));
      }
      esperar(")");
      if (aceptar(":")) saltarTipo();
      let b = bloque();
      esperar("end", "function", l);
      return { params, vararg, b, nombre: nombreF, l };
    }

    function listaExp() {
      let l = [expr()];
      while (aceptar(",")) l.push(expr());
      return l;
    }

    function expPrimaria() {
      let t = ver();
      if (t.t === "n") {
        p++;
        return { k: "name", n: t.v, l: t.l };
      }
      if (t.t === "o" && t.v === "(") {
        p++;
        let e = expr();
        esperar(")", "(", t.l);
        return { k: "paren", e, l: t.l };
      }
      fallo("Expected identifier when parsing expression, got " + mostrar(t));
    }

    function argumentos() {
      let t = ver();
      if (t.t === "str") {
        p++;
        return [{ k: "str", v: t.v }];
      }
      if (t.t === "is") return [simple()];
      if (t.t === "o" && t.v === "{") return [tabla()];
      esperar("(");
      if (aceptar(")")) return [];
      let a = listaExp();
      esperar(")", "(", t.l);
      return a;
    }

    function expSufijo() {
      let e = expPrimaria();
      while (true) {
        let t = ver();
        if (t.t === "o") {
          if (t.v === ".") {
            p++;
            let n2 = ver();
            if (n2.t !== "n" && n2.t !== "k") fallo("Expected identifier after '.', got " + mostrar(n2));
            p++;
            e = { k: "index", o: e, key: { k: "str", v: n2.v }, l: t.l };
            continue;
          }
          if (t.v === "[") {
            p++;
            let key = expr();
            esperar("]");
            e = { k: "index", o: e, key, l: t.l };
            continue;
          }
          if (t.v === ":") {
            let n2 = ver(1);
            if (n2.t !== "n" && n2.t !== "k") fallo("Expected identifier after ':', got " + mostrar(n2));
            p += 2;
            e = { k: "method", o: e, m: n2.v, args: argumentos(), l: t.l };
            continue;
          }
          if (t.v === "(" || t.v === "{") {
            e = { k: "call", f: e, args: argumentos(), l: t.l };
            continue;
          }
        }
        if (t.t === "str" || t.t === "is") {
          e = { k: "call", f: e, args: argumentos(), l: t.l };
          continue;
        }
        return e;
      }
    }

    function tabla() {
      let l = ver().l;
      esperar("{");
      let items = [];
      while (!esOp("}")) {
        if (esOp("[")) {
          p++;
          let key = expr();
          esperar("]");
          esperar("=");
          items.push({ key, v: expr() });
        } else if (ver().t === "n" && esOp("=", 1)) {
          let key = { k: "str", v: sig().v };
          p++;
          items.push({ key, v: expr() });
        } else items.push({ v: expr() });
        if (!aceptar(",") && !aceptar(";")) break;
      }
      esperar("}", "{", l);
      return { k: "table", items, l };
    }

    function simple() {
      let t = ver();
      switch (t.t) {
        case "num":
          p++;
          return { k: "num", v: t.v };
        case "str":
          p++;
          return { k: "str", v: t.v };
        case "is": {
          p++;
          let partes = t.v.map((x) => (typeof x === "string" ? x : parsearExpr(x)));
          return { k: "interp", partes, l: t.l };
        }
        case "k":
          if (t.v === "nil") {
            p++;
            return { k: "nil" };
          }
          if (t.v === "true") {
            p++;
            return { k: "true" };
          }
          if (t.v === "false") {
            p++;
            return { k: "false" };
          }
          if (t.v === "function") {
            p++;
            return { k: "func", f: cuerpoFuncion(false, "anonymous", t.l) };
          }
          if (t.v === "if") {
            p++;
            let conds = [];
            let c = expr();
            esperar("then");
            conds.push([c, expr()]);
            while (aceptar("elseif")) {
              let c2 = expr();
              esperar("then");
              conds.push([c2, expr()]);
            }
            esperar("else");
            let sino = expr();
            return { k: "ifexp", conds, sino };
          }
          break;
        case "o":
          if (t.v === "...") {
            p++;
            return { k: "vararg" };
          }
          if (t.v === "{") return tabla();
      }
      return expSufijo();
    }

    function expr(limite = 0) {
      let e;
      let t = ver();
      if ((t.t === "k" && t.v === "not") || (t.t === "o" && (t.v === "-" || t.v === "#"))) {
        p++;
        let a = expr(PRIO_UNARIO);
        e = { k: "un", op: t.v, a, l: t.l };
      } else e = simple();
      while (esOp("::")) {
        p++;
        saltarTipo();
      }
      while (true) {
        let o = ver();
        let op = o.t === "o" || o.t === "k" ? o.v : null;
        let pr = op && PRIO[op];
        if (!pr || pr[0] <= limite) break;
        p++;
        let b = expr(pr[1]);
        e = { k: "bin", op, a: e, b, l: o.l };
      }
      return e;
    }

    function parsearExpr(tks) {
      let antesT = toks;
      let antesP = p;
      toks = tks;
      p = 0;
      let e = expr();
      if (ver().t !== "eof") fallo("Malformed interpolated string expression");
      toks = antesT;
      p = antesP;
      return e;
    }

    let b = bloque();
    if (ver().t !== "eof") fallo("Expected <eof>, got " + mostrar(ver()));
    return b;
  }

  function compilar(ast, nombreChunk) {
    let contador = 0;
    const nuevoNombre = (n) => "v" + ++contador + "_" + n.replace(/[^A-Za-z0-9_]/g, "");
    const cad = (s) => JSON.stringify(s);

    function Func(padre, vararg) {
      this.padre = padre;
      this.ambitos = [new Map()];
      this.temps = [];
      this.libres = [];
      this.total = 0;
      this.vararg = vararg;
      this.etiquetas = [];
    }
    Func.prototype.tomar = function () {
      if (this.libres.length) return this.libres.pop();
      let t = "t" + this.total++;
      return t;
    };
    Func.prototype.soltar = function (...ts) {
      for (let t of ts) this.libres.push(t);
    };
    Func.prototype.buscar = function (n) {
      for (let i = this.ambitos.length - 1; i >= 0; i--) if (this.ambitos[i].has(n)) return this.ambitos[i].get(n);
      return this.padre ? this.padre.buscar(n) : null;
    };
    Func.prototype.declarar = function (n) {
      let j = nuevoNombre(n);
      this.ambitos[this.ambitos.length - 1].set(n, j);
      return j;
    };

    let F = null;

    function verdad(code) {
      let t = F.tomar();
      F.soltar(t);
      return `((${t} = ${code}) !== undefined && ${t} !== false)`;
    }

    function idx(objFn, keyFn) {
      let to = F.tomar();
      let tk = F.tomar();
      let ta = F.tomar();
      let s = `((${ta} = R.idx(${to} = ${objFn()}, ${tk} = ${keyFn()})) === R.N ? (yield* R.idxg(${to}, ${tk})) : ${ta})`;
      F.soltar(to, tk, ta);
      return s;
    }

    function esMulti(e) {
      return e.k === "call" || e.k === "method" || e.k === "vararg";
    }

    function multi(e) {
      if (e.k === "vararg") {
        if (!F.vararg) throw new ErrorLua("script: cannot use '...' outside a vararg function");
        return "va";
      }
      if (e.k === "call") return `(yield* R.call(${exp(e.f)}, ${lista(e.args)}, ${e.l || 0}))`;
      let to = F.tomar();
      let ta = F.tomar();
      let s = `(${to} = ${exp(e.o)}, yield* R.call(((${ta} = R.idx(${to}, ${cad(e.m)})) === R.N ? (yield* R.idxg(${to}, ${cad(e.m)})) : ${ta}), [${to}${e.args.length ? ", " + lista(e.args).slice(1, -1) : ""}], ${e.l || 0}, ${cad(e.m)}))`;
      F.soltar(to, ta);
      return s;
    }

    function lista(exps) {
      if (!exps.length) return "[]";
      let partes = [];
      for (let k = 0; k < exps.length; k++) {
        let e = exps[k];
        if (k === exps.length - 1 && esMulti(e)) partes.push("..." + multi(e));
        else partes.push(exp(e));
      }
      return "[" + partes.join(", ") + "]";
    }

    function exp(e) {
      switch (e.k) {
        case "nil":
          return "undefined";
        case "true":
          return "true";
        case "false":
          return "false";
        case "num":
          return Object.is(e.v, -0) ? "-0" : e.v === Infinity ? "Infinity" : String(e.v);
        case "str":
          return cad(e.v);
        case "vararg":
          if (!F.vararg) throw new ErrorLua("script: cannot use '...' outside a vararg function");
          return "va[0]";
        case "paren":
          return exp(e.e);
        case "func":
          return funcion(e.f);
        case "name": {
          let j = F.buscar(e.n);
          if (j) return j;
          return idx(() => "E", () => cad(e.n));
        }
        case "index":
          return idx(() => exp(e.o), () => exp(e.key));
        case "call":
        case "method":
          return `(${multi(e)}[0])`;
        case "table": {
          let pos = [];
          let claves = [];
          e.items.forEach((it, k) => {
            if (it.key) claves.push(`[${exp(it.key)}, ${exp(it.v)}]`);
            else if (k === e.items.length - 1 && esMulti(it.v)) pos.push("..." + multi(it.v));
            else pos.push(exp(it.v));
          });
          return `R.tb([${pos.join(", ")}]${claves.length ? ", [" + claves.join(", ") + "]" : ""})`;
        }
        case "interp": {
          let partes = e.partes.map((x) => (typeof x === "string" ? cad(x) : `(yield* R.tostr(${exp(x)}))`));
          return "(" + partes.join(" + ") + ")";
        }
        case "ifexp": {
          let s = exp(e.sino);
          for (let k = e.conds.length - 1; k >= 0; k--) s = `(${verdad(exp(e.conds[k][0]))} ? ${exp(e.conds[k][1])} : ${s})`;
          return s;
        }
        case "un": {
          let t = F.tomar();
          let a = exp(e.a);
          let s;
          if (e.op === "not") s = `((${t} = ${a}) === undefined || ${t} === false)`;
          else if (e.op === "-") s = `(typeof (${t} = ${a}) === "number" ? -${t} : (yield* R.unm(${t})))`;
          else {
            let t2 = F.tomar();
            s = `((${t2} = R.lenf(${t} = ${a})) !== undefined ? ${t2} : (yield* R.len(${t})))`;
            F.soltar(t2);
          }
          F.soltar(t);
          return s;
        }
        case "bin":
          return binario(e);
      }
      throw new ErrorLua("script: unknown expression");
    }

    const ARIT = { "+": "add", "-": "sub", "*": "mul", "/": "div", "%": "mod", "^": "pow", "//": "idiv" };

    function binario(e) {
      let op = e.op;
      if (op === "and" || op === "or") {
        let t = F.tomar();
        let a = exp(e.a);
        let b = exp(e.b);
        F.soltar(t);
        return op === "and" ? `((${t} = ${a}) === undefined || ${t} === false ? ${t} : ${b})` : `((${t} = ${a}) === undefined || ${t} === false ? ${b} : ${t})`;
      }
      let ta = F.tomar();
      let tb = F.tomar();
      let a = exp(e.a);
      let b = exp(e.b);
      let pre = `(${ta} = ${a}, ${tb} = ${b}, `;
      let s;
      if (ARIT[op]) {
        let js = { "+": "+", "-": "-", "*": "*", "/": "/" }[op];
        let rapido = js ? `${ta} ${js} ${tb}` : op === "%" ? `R.mod(${ta}, ${tb})` : op === "^" ? `Math.pow(${ta}, ${tb})` : `Math.floor(${ta} / ${tb})`;
        s = `${pre}typeof ${ta} === "number" && typeof ${tb} === "number" ? ${rapido} : (yield* R.ar(${cad(ARIT[op])}, ${ta}, ${tb})))`;
      } else if (op === "..") {
        s = `${pre}typeof ${ta} === "string" && typeof ${tb} === "string" ? ${ta} + ${tb} : (yield* R.cc(${ta}, ${tb})))`;
      } else if (op === "==") s = `${pre}${ta} === ${tb} || (yield* R.eqm(${ta}, ${tb})))`;
      else if (op === "~=") s = `${pre}!(${ta} === ${tb} || (yield* R.eqm(${ta}, ${tb}))))`;
      else {
        let mismo = `((typeof ${ta} === "number" && typeof ${tb} === "number") || (typeof ${ta} === "string" && typeof ${tb} === "string"))`;
        if (op === "<") s = `${pre}${mismo} ? ${ta} < ${tb} : (yield* R.lt(${ta}, ${tb})))`;
        else if (op === ">") s = `${pre}${mismo} ? ${ta} > ${tb} : (yield* R.lt(${tb}, ${ta})))`;
        else if (op === "<=") s = `${pre}${mismo} ? ${ta} <= ${tb} : (yield* R.le(${ta}, ${tb})))`;
        else s = `${pre}${mismo} ? ${ta} >= ${tb} : (yield* R.le(${tb}, ${ta})))`;
      }
      F.soltar(ta, tb);
      return s;
    }

    function funcion(f) {
      let padre = F;
      F = new Func(padre, f.vararg);
      let params = f.params.map((n) => F.declarar(n));
      let cuerpo = bloqueCod(f.b, false);
      let temps = F.total ? "let " + Array.from({ length: F.total }, (_, k) => "t" + k).join(", ") + ";\n" : "";
      let lista = params.join(", ") + (f.vararg ? (params.length ? ", " : "") + "...va" : "");
      F = padre;
      return `R.fn(function* (${lista}) {\n${temps}${cuerpo}return R.E;\n}, ${cad(f.nombre)}, ${f.l || 0})`;
    }

    function bloqueCod(b, nuevoAmbito = true) {
      if (nuevoAmbito) F.ambitos.push(new Map());
      let s = b.map(sent).join("");
      if (nuevoAmbito) F.ambitos.pop();
      return s;
    }

    function asignar(obj, valFn) {
      if (obj.k === "name") {
        let j = F.buscar(obj.n);
        if (j) return `${j} = ${valFn()};\n`;
        let t = F.tomar();
        let s = `${t} = ${valFn()};\nif (!R.set(E, ${cad(obj.n)}, ${t})) yield* R.setg(E, ${cad(obj.n)}, ${t});\n`;
        F.soltar(t);
        return s;
      }
      let to = F.tomar();
      let tk = F.tomar();
      let tv = F.tomar();
      let s = `${to} = ${exp(obj.o)};\n${tk} = ${exp(obj.key)};\n${tv} = ${valFn()};\nif (!R.set(${to}, ${tk}, ${tv})) yield* R.setg(${to}, ${tk}, ${tv});\n`;
      F.soltar(to, tk, tv);
      return s;
    }

    const PAUSA = "if (++R.p >= R.lim) yield R.PAUSE;\n";

    function sent(s) {
      let ln = `R.ln = ${s.l || 0};\n`;
      switch (s.k) {
        case "local": {
          let valores;
          if (s.exps.length === s.nombres.length && !esMulti(s.exps[s.exps.length - 1])) valores = s.exps.map(exp);
          else if (s.exps.length && esMulti(s.exps[s.exps.length - 1])) {
            let antes = s.exps.slice(0, -1).map(exp);
            let ult = multi(s.exps[s.exps.length - 1]);
            let m = F.tomar();
            let pre = antes.map((c, k) => c);
            let codigo = "";
            let nombres = s.nombres.map((n) => F.declarar(n));
            codigo += `${m} = [${pre.join(", ")}${pre.length ? ", " : ""}...${ult}];\n`;
            codigo += `let ${nombres.map((j, k) => `${j} = ${m}[${k}]`).join(", ")};\n`;
            F.soltar(m);
            return ln + codigo;
          } else {
            valores = s.nombres.map((_, k) => (k < s.exps.length ? exp(s.exps[k]) : "undefined"));
            if (s.exps.length > s.nombres.length) {
              let tmp = F.tomar();
              let extra = s.exps.slice(s.nombres.length).map(exp);
              let nombres = s.nombres.map((n) => F.declarar(n));
              let c = `${tmp} = [${valores.join(", ")}];\n${extra.map((x) => x + ";\n").join("")}let ${nombres.map((j, k) => `${j} = ${tmp}[${k}]`).join(", ")};\n`;
              F.soltar(tmp);
              return ln + c;
            }
          }
          let nombres = s.nombres.map((n) => F.declarar(n));
          return ln + `let ${nombres.map((j, k) => `${j} = ${valores[k]}`).join(", ")};\n`;
        }
        case "localfunc": {
          let j = F.declarar(s.n);
          return ln + `let ${j};\n${j} = ${funcion(s.f)};\n`;
        }
        case "function": {
          let fc = funcion(s.f);
          if (s.ruta.length === 1) return ln + asignar({ k: "name", n: s.ruta[0] }, () => fc);
          let obj = { k: "name", n: s.ruta[0] };
          for (let k = 1; k < s.ruta.length - 1; k++) obj = { k: "index", o: obj, key: { k: "str", v: s.ruta[k] } };
          return ln + asignar({ k: "index", o: obj, key: { k: "str", v: s.ruta[s.ruta.length - 1] } }, () => fc);
        }
        case "assign": {
          if (s.objetivos.length === 1 && s.exps.length === 1) {
            let e0 = s.exps[0];
            return ln + asignar(s.objetivos[0], () => (esMulti(e0) ? `${multi(e0)}[0]` : exp(e0)));
          }
          let codigo = "";
          let pre = [];
          for (let o of s.objetivos) {
            if (o.k === "index") {
              let to = F.tomar();
              let tk = F.tomar();
              codigo += `${to} = ${exp(o.o)};\n${tk} = ${exp(o.key)};\n`;
              pre.push({ to, tk });
            } else pre.push(null);
          }
          let m = F.tomar();
          codigo += `${m} = ${lista(s.exps)};\n`;
          s.objetivos.forEach((o, k) => {
            if (o.k === "index") {
              let { to, tk } = pre[k];
              codigo += `if (!R.set(${to}, ${tk}, ${m}[${k}])) yield* R.setg(${to}, ${tk}, ${m}[${k}]);\n`;
            } else codigo += asignar(o, () => `${m}[${k}]`);
          });
          F.soltar(m);
          for (let x of pre) if (x) F.soltar(x.to, x.tk);
          return ln + codigo;
        }
        case "compound": {
          let ARI = { "+": "add", "-": "sub", "*": "mul", "/": "div", "%": "mod", "^": "pow", "//": "idiv" };
          if (s.obj.k === "name" && F.buscar(s.obj.n)) {
            let j = F.buscar(s.obj.n);
            return ln + `${j} = ${binario({ op: s.op, a: { k: "raw", c: j }, b: s.v })};\n`;
          }
          if (s.obj.k === "name") {
            return ln + asignar(s.obj, () => binario({ op: s.op, a: s.obj, b: s.v }));
          }
          let to = F.tomar();
          let tk = F.tomar();
          let codigo = `${to} = ${exp(s.obj.o)};\n${tk} = ${exp(s.obj.key)};\n`;
          let actual = idx(() => to, () => tk);
          let tv = F.tomar();
          codigo += `${tv} = ${binario({ op: s.op, a: { k: "raw", c: actual }, b: s.v })};\nif (!R.set(${to}, ${tk}, ${tv})) yield* R.setg(${to}, ${tk}, ${tv});\n`;
          F.soltar(to, tk, tv);
          return ln + codigo;
        }
        case "call":
          return ln + `${multi(s.e)};\n`;
        case "do":
          return ln + `{\n${bloqueCod(s.b)}}\n`;
        case "while": {
          F.etiquetas.push(null);
          let c = `while (true) {\n${PAUSA}if (!${verdad(exp(s.c))}) break;\n${bloqueCod(s.b)}}\n`;
          F.etiquetas.pop();
          return ln + c;
        }
        case "repeat": {
          let tieneCont = contiene(s.b);
          let et = "c" + ++contador;
          F.etiquetas.push(tieneCont ? et : null);
          F.ambitos.push(new Map());
          let cuerpo = s.b.map(sent).join("");
          let cond = verdad(exp(s.c));
          F.ambitos.pop();
          F.etiquetas.pop();
          if (tieneCont) return ln + `while (true) {\n${PAUSA}${et}: {\n${cuerpo}}\nif (${cond}) break;\n}\n`;
          return ln + `while (true) {\n${PAUSA}${cuerpo}if (${cond}) break;\n}\n`;
        }
        case "if": {
          let c = "";
          s.clausulas.forEach(([cond, b], k) => {
            c += (k ? " else if (" : "if (") + verdad(exp(cond)) + ") {\n" + bloqueCod(b) + "}";
          });
          if (s.sino) c += " else {\n" + bloqueCod(s.sino) + "}";
          return ln + c + "\n";
        }
        case "fornum": {
          let a = "f" + ++contador;
          let b = "f" + ++contador;
          let st = "f" + ++contador;
          let i = "f" + ++contador;
          let c = `{\nlet ${a} = R.num(${exp(s.a)}, "initial"), ${b} = R.num(${exp(s.b)}, "limit"), ${st} = ${s.c ? `R.num(${exp(s.c)}, "step")` : "1"};\nif (${st} === 0) R.err("'for' step is zero");\n`;
          F.ambitos.push(new Map());
          let v = F.declarar(s.v);
          F.etiquetas.push(null);
          let cuerpo = bloqueCod(s.cuerpo);
          F.etiquetas.pop();
          F.ambitos.pop();
          c += `for (let ${i} = ${a}; ${st} > 0 ? ${i} <= ${b} : ${i} >= ${b}; ${i} += ${st}) {\n${PAUSA}let ${v} = ${i};\n${cuerpo}}\n}\n`;
          return ln + c;
        }
        case "forin": {
          let it = "f" + ++contador;
          let r = "f" + ++contador;
          let c = `{\nconst ${it} = yield* R.forprep(${lista(s.exps)});\n`;
          F.ambitos.push(new Map());
          let vars = s.nombres.map((n) => F.declarar(n));
          F.etiquetas.push(null);
          let cuerpo = bloqueCod(s.cuerpo);
          F.etiquetas.pop();
          F.ambitos.pop();
          c += `while (true) {\n${PAUSA}const ${r} = ${it}.k ? ${it}.n() : (yield* R.call(${it}.f, [${it}.s, ${it}.c]));\nif (${r}[0] === undefined) break;\n${it}.c = ${r}[0];\n`;
          c += `let ${vars.map((j, k) => `${j} = ${r}[${k}]`).join(", ")};\n${cuerpo}}\n}\n`;
          return ln + c;
        }
        case "return": {
          if (s.exps.length === 1 && esMulti(s.exps[0])) return ln + `return ${multi(s.exps[0])};\n`;
          return ln + `return ${lista(s.exps)};\n`;
        }
        case "break":
          return "break;\n";
        case "continue": {
          let et = F.etiquetas[F.etiquetas.length - 1];
          if (et === undefined) throw new ErrorLua("script:" + s.l + ": continue statement must be inside a loop");
          return et ? `break ${et};\n` : "continue;\n";
        }
      }
      throw new ErrorLua("script: unknown statement " + s.k);
    }

    function contiene(b) {
      let hay = false;
      const ver = (lista) => {
        for (let s of lista) {
          if (hay) return;
          if (s.k === "continue") hay = true;
          else if (s.k === "if") {
            s.clausulas.forEach(([, bb]) => ver(bb));
            if (s.sino) ver(s.sino);
          } else if (s.k === "do") ver(s.b);
        }
      };
      ver(b);
      return hay;
    }

    const expOriginal = exp;
    exp = function (e) {
      if (e.k === "raw") return e.c;
      return expOriginal(e);
    };

    F = new Func(null, true);
    let cuerpo = bloqueCod(ast, false);
    let temps = F.total ? "let " + Array.from({ length: F.total }, (_, k) => "t" + k).join(", ") + ";\n" : "";
    return `return R.fn(function* (...va) {\n${temps}${cuerpo}return R.E;\n}, ${cad(nombreChunk)}, 0);`;
  }

  class LuaTabla {
    constructor() {
      this.a = [];
      this.h = null;
      this.mt = null;
      this.cong = false;
    }
    get(k) {
      if (typeof k === "number") {
        let a = this.a;
        if (k >= 1 && k <= a.length && Math.floor(k) === k) return a[k - 1];
      }
      return this.h === null ? undefined : this.h.get(k);
    }
    set(k, v) {
      if (typeof k === "number") {
        if (k !== k) throw new ErrorLua("table index is NaN");
        if (Object.is(k, -0)) k = 0;
        let a = this.a;
        if (Math.floor(k) === k && k >= 1) {
          if (k <= a.length) {
            a[k - 1] = v;
            if (v === undefined && k === a.length) {
              while (a.length && a[a.length - 1] === undefined) a.pop();
            }
            return;
          }
          if (k === a.length + 1) {
            if (v === undefined) {
              if (this.h) this.h.delete(k);
              return;
            }
            a.push(v);
            if (this.h !== null && this.h.size) {
              this.h.delete(k);
              let s = a.length + 1;
              while (this.h.has(s)) {
                a.push(this.h.get(s));
                this.h.delete(s);
                s++;
              }
            }
            return;
          }
        }
      } else if (k === undefined) throw new ErrorLua("table index is nil");
      if (v === undefined) {
        if (this.h !== null) this.h.delete(k);
        return;
      }
      if (this.h === null) this.h = new Map();
      if (!this.h.has(k)) this._v = (this._v || 0) + 1;
      this.h.set(k, v);
    }
    len() {
      let a = this.a;
      let n = a.length;
      while (n > 0 && a[n - 1] === undefined) n--;
      if (n === a.length && this.h !== null && this.h.size && this.h.has(n + 1)) {
        while (this.h.has(n + 1)) n++;
      }
      return n;
    }
    siguiente(k) {
      let a = this.a;
      let i = 0;
      if (k !== undefined) {
        if (typeof k === "number" && k >= 1 && k <= a.length && Math.floor(k) === k) i = k;
        else {
          if (this.h === null) return undefined;
          let claves = this.clavesCache();
          let pos = claves.indice.get(k);
          if (pos === undefined) throw new ErrorLua("invalid key to 'next'");
          for (let j = pos + 1; j < claves.lista.length; j++) {
            let kk = claves.lista[j];
            if (this.h.has(kk)) return [kk, this.h.get(kk)];
          }
          return undefined;
        }
      }
      for (; i < a.length; i++) if (a[i] !== undefined) return [i + 1, a[i]];
      if (this.h === null) return undefined;
      let claves = this.clavesCache();
      for (let kk of claves.lista) if (this.h.has(kk)) return [kk, this.h.get(kk)];
      return undefined;
    }
    clavesCache() {
      if (!this._c || this._c.version !== this._v) {
        let lista = Array.from(this.h.keys());
        let indice = new Map();
        lista.forEach((k, j) => indice.set(k, j));
        this._c = { lista, indice, tam: this.h.size, version: this._v };
      }
      return this._c;
    }
  }

  class LuaFuncion {
    constructor(g, nombre, nat) {
      this.g = g;
      this.n = nombre;
      this.nat = nat || 0;
    }
  }

  class Hilo {
    constructor(f) {
      this.f = f;
      this.it = null;
      this.estado = "suspended";
      this.esperando = null;
    }
  }

  class Rendir {
    constructor(v) {
      this.v = v;
    }
  }

  class Esperar {
    constructor(seg) {
      this.seg = seg;
    }
  }

  class Promesa {
    constructor(p) {
      this.p = p;
    }
  }

  function numStr(n) {
    if (n !== n) return "nan";
    if (n === Infinity) return "inf";
    if (n === -Infinity) return "-inf";
    if (Object.is(n, -0)) return "-0";
    if (Number.isInteger(n) && Math.abs(n) < 1e15) return String(n);
    let s = Math.abs(n) >= 1e15 || Math.abs(n) < 1e-4 ? n.toExponential() : String(n);
    let m = s.match(/^(-?[\d.]+)e([+-])(\d+)$/);
    if (m) return m[1] + "e" + m[2] + m[3].padStart(2, "0");
    return s;
  }

  function aNumero(v) {
    if (typeof v === "number") return v;
    if (typeof v !== "string") return undefined;
    let s = v.trim();
    if (!s) return undefined;
    if (/^-?0[xX][0-9a-fA-F]+$/.test(s)) {
      let neg = s[0] === "-";
      let r = parseInt(neg ? s.slice(1) : s, 16);
      return neg ? -r : r;
    }
    if (/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s)) return Number(s);
    if (/^[+-]?(inf|nan)$/i.test(s)) return undefined;
    return undefined;
  }

  const CTYPE = (function () {
    const esAlpha = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
    const esDig = (c) => c >= 48 && c <= 57;
    const esEsp = (c) => c === 32 || (c >= 9 && c <= 13);
    const esCtrl = (c) => c < 32 || c === 127;
    const esPunct = (c) => c > 32 && c < 127 && !esAlpha(c) && !esDig(c);
    return {
      a: esAlpha,
      d: esDig,
      l: (c) => c >= 97 && c <= 122,
      s: esEsp,
      u: (c) => c >= 65 && c <= 90,
      w: (c) => esAlpha(c) || esDig(c),
      x: (c) => esDig(c) || (c >= 65 && c <= 70) || (c >= 97 && c <= 102),
      c: esCtrl,
      p: esPunct,
      g: (c) => c > 32 && c < 127
    };
  })();

  function claseCoincide(c, cl) {
    let baja = String.fromCharCode(cl).toLowerCase();
    let f = CTYPE[baja];
    if (!f) return cl === c;
    let r = f(c);
    return cl >= 65 && cl <= 90 ? !r : r;
  }

  function crearPatrones(errorLua) {
    const MAXCAP = 32;
    function finClase(ms, p) {
      let pat = ms.pat;
      if (p >= pat.length) errorLua("malformed pattern (ends with '%')");
      let c = pat.charCodeAt(p++);
      if (c === 37) {
        if (p >= pat.length) errorLua("malformed pattern (ends with '%')");
        return p + 1;
      }
      if (c === 91) {
        if (pat.charCodeAt(p) === 94) p++;
        do {
          if (p >= pat.length) errorLua("malformed pattern (missing ']')");
          let cc = pat.charCodeAt(p++);
          if (cc === 37) p++;
        } while (pat.charCodeAt(p) !== 93);
        return p + 1;
      }
      return p;
    }
    function enConjunto(ms, c, p, ec) {
      let pat = ms.pat;
      let sig = true;
      p++;
      if (pat.charCodeAt(p) === 94) {
        sig = false;
        p++;
      }
      while (p < ec) {
        let pc = pat.charCodeAt(p);
        if (pc === 37) {
          p++;
          if (claseCoincide(c, pat.charCodeAt(p))) return sig;
          p++;
        } else if (pat.charCodeAt(p + 1) === 45 && p + 2 < ec) {
          if (pat.charCodeAt(p) <= c && c <= pat.charCodeAt(p + 2)) return sig;
          p += 3;
        } else {
          if (pc === c) return sig;
          p++;
        }
      }
      return !sig;
    }
    function unoCoincide(ms, s, p, ep) {
      if (s >= ms.src.length) return false;
      let c = ms.src.charCodeAt(s);
      let pc = ms.pat.charCodeAt(p);
      switch (pc) {
        case 46:
          return true;
        case 37:
          return claseCoincide(c, ms.pat.charCodeAt(p + 1));
        case 91:
          return enConjunto(ms, c, p, ep - 1);
        default:
          return pc === c;
      }
    }
    function balance(ms, s, p) {
      if (p + 1 >= ms.pat.length) errorLua("malformed pattern (missing arguments to '%b')");
      if (s >= ms.src.length || ms.src.charCodeAt(s) !== ms.pat.charCodeAt(p)) return -1;
      let b = ms.pat.charCodeAt(p);
      let e = ms.pat.charCodeAt(p + 1);
      let cont = 1;
      while (++s < ms.src.length) {
        let c = ms.src.charCodeAt(s);
        if (c === e) {
          if (--cont === 0) return s + 1;
        } else if (c === b) cont++;
      }
      return -1;
    }
    function maxExpandir(ms, s, p, ep) {
      let i = 0;
      while (unoCoincide(ms, s + i, p, ep)) i++;
      while (i >= 0) {
        let r = coincidir(ms, s + i, ep + 1);
        if (r !== -1) return r;
        i--;
      }
      return -1;
    }
    function minExpandir(ms, s, p, ep) {
      for (;;) {
        let r = coincidir(ms, s, ep + 1);
        if (r !== -1) return r;
        if (unoCoincide(ms, s, p, ep)) s++;
        else return -1;
      }
    }
    function iniciarCaptura(ms, s, p, que) {
      if (ms.nivel >= MAXCAP) errorLua("too many captures");
      ms.cap[ms.nivel] = { ini: s, len: que };
      ms.nivel++;
      let r = coincidir(ms, s, p);
      if (r === -1) ms.nivel--;
      return r;
    }
    function terminarCaptura(ms, s, p) {
      let l = -1;
      for (let k = ms.nivel - 1; k >= 0; k--) {
        if (ms.cap[k].len === -1) {
          l = k;
          break;
        }
      }
      if (l < 0) errorLua("invalid pattern capture");
      ms.cap[l].len = s - ms.cap[l].ini;
      let r = coincidir(ms, s, p);
      if (r === -1) ms.cap[l].len = -1;
      return r;
    }
    function capturaCoincide(ms, s, l) {
      l = l - 49;
      if (l < 0 || l >= ms.nivel || ms.cap[l].len === -1) errorLua("invalid capture index");
      let txt = ms.src.substr(ms.cap[l].ini, ms.cap[l].len);
      if (ms.src.startsWith(txt, s)) return s + txt.length;
      return -1;
    }
    function coincidir(ms, s, p) {
      if (++ms.prof > 220) errorLua("pattern too complex");
      try {
        let pat = ms.pat;
        while (true) {
          if (p >= pat.length) return s;
          let pc = pat.charCodeAt(p);
          if (pc === 40) {
            if (pat.charCodeAt(p + 1) === 41) return iniciarCaptura(ms, s, p + 2, -2);
            return iniciarCaptura(ms, s, p + 1, -1);
          }
          if (pc === 41) return terminarCaptura(ms, s, p + 1);
          if (pc === 36 && p + 1 === pat.length) return s === ms.src.length ? s : -1;
          if (pc === 37) {
            let sig = pat.charCodeAt(p + 1);
            if (sig === 98) {
              s = balance(ms, s, p + 2);
              if (s === -1) return -1;
              p += 4;
              continue;
            }
            if (sig === 102) {
              p += 2;
              if (pat.charCodeAt(p) !== 91) errorLua("missing '[' after '%f' in pattern");
              let ep = finClase(ms, p);
              let ant = s === 0 ? 0 : ms.src.charCodeAt(s - 1);
              let act = s < ms.src.length ? ms.src.charCodeAt(s) : 0;
              if (!enConjunto(ms, ant, p, ep - 1) && enConjunto(ms, act, p, ep - 1)) {
                p = ep;
                continue;
              }
              return -1;
            }
            if (sig >= 48 && sig <= 57) {
              s = capturaCoincide(ms, s, sig);
              if (s === -1) return -1;
              p += 2;
              continue;
            }
          }
          let ep = finClase(ms, p);
          let epc = pat.charCodeAt(ep);
          if (epc === 63) {
            if (unoCoincide(ms, s, p, ep)) {
              let r = coincidir(ms, s + 1, ep + 1);
              if (r !== -1) return r;
            }
            p = ep + 1;
            continue;
          }
          if (epc === 43) return unoCoincide(ms, s, p, ep) ? maxExpandir(ms, s + 1, p, ep) : -1;
          if (epc === 42) return maxExpandir(ms, s, p, ep);
          if (epc === 45) return minExpandir(ms, s, p, ep);
          if (!unoCoincide(ms, s, p, ep)) return -1;
          s++;
          p = ep;
        }
      } finally {
        ms.prof--;
      }
    }
    function captura(ms, k, s, e) {
      if (k >= ms.nivel) {
        if (k === 0) return ms.src.slice(s, e);
        errorLua("invalid capture index");
      }
      let c = ms.cap[k];
      if (c.len === -2) return c.ini + 1;
      return ms.src.substr(c.ini, c.len);
    }
    function capturas(ms, s, e, todas) {
      let n = ms.nivel === 0 && todas ? 1 : ms.nivel;
      let r = [];
      for (let k = 0; k < n; k++) r.push(captura(ms, k, s, e));
      return r;
    }
    function nuevo(src, pat) {
      return { src, pat, nivel: 0, cap: [], prof: 0 };
    }
    return { coincidir, capturas, captura, nuevo };
  }

  function formatear(fmt, args, tostr, errorLua) {
    let out = "";
    let ai = 0;
    for (let i = 0; i < fmt.length; i++) {
      let c = fmt[i];
      if (c !== "%") {
        out += c;
        continue;
      }
      i++;
      if (fmt[i] === "%") {
        out += "%";
        continue;
      }
      let m = /^([-+ #0]*)(\d*)(?:\.(\d*))?([a-zA-Z])/.exec(fmt.slice(i));
      if (!m) errorLua("invalid conversion '%" + fmt.slice(i, i + 3) + "' to 'format'");
      i += m[0].length - 1;
      let banderas = m[1];
      let ancho = m[2] ? parseInt(m[2]) : 0;
      let prec = m[3] !== undefined ? (m[3] === "" ? 0 : parseInt(m[3])) : undefined;
      let conv = m[4];
      let arg = args[ai++];
      if (ai > args.length && conv !== "s") errorLua("bad argument #" + ai + " to 'format' (number expected, got no value)");
      let s;
      const num = () => {
        let n = aNumero(arg);
        if (n === undefined) errorLua("bad argument #" + ai + " to 'format' (number expected, got " + (arg === undefined ? "nil" : typeof arg) + ")");
        return n;
      };
      switch (conv) {
        case "d":
        case "i": {
          let n = num();
          if (!Number.isInteger(n)) n = Math.trunc(n);
          s = Math.abs(n).toString();
          if (prec !== undefined) s = s.padStart(prec, "0");
          if (n < 0) s = "-" + s;
          else if (banderas.includes("+")) s = "+" + s;
          else if (banderas.includes(" ")) s = " " + s;
          break;
        }
        case "u":
          s = String(Math.trunc(Math.abs(num())));
          break;
        case "c":
          s = String.fromCharCode(num() & 255);
          break;
        case "x":
        case "X": {
          let n = Math.trunc(num());
          if (n < 0) n = n >>> 0;
          s = n.toString(16);
          if (prec !== undefined) s = s.padStart(prec, "0");
          if (banderas.includes("#") && n !== 0) s = "0x" + s;
          if (conv === "X") s = s.toUpperCase();
          break;
        }
        case "o":
          s = Math.trunc(num()).toString(8);
          break;
        case "f":
        case "F": {
          let n = num();
          if (!isFinite(n)) s = n !== n ? "nan" : n > 0 ? "inf" : "-inf";
          else s = n.toFixed(prec === undefined ? 6 : Math.min(prec, 99));
          if (n >= 0 && banderas.includes("+")) s = "+" + s;
          else if (n >= 0 && banderas.includes(" ")) s = " " + s;
          break;
        }
        case "e":
        case "E": {
          let n = num();
          s = n.toExponential(prec === undefined ? 6 : prec);
          s = s.replace(/e([+-])(\d)$/, "e$10$2");
          if (conv === "E") s = s.toUpperCase();
          if (n >= 0 && banderas.includes("+")) s = "+" + s;
          break;
        }
        case "g":
        case "G": {
          let n = num();
          let pr = prec === undefined ? 6 : prec || 1;
          if (n === 0) s = "0";
          else if (!isFinite(n)) s = n !== n ? "nan" : n > 0 ? "inf" : "-inf";
          else {
            let ex = Math.floor(Math.log10(Math.abs(n)));
            if (ex < -4 || ex >= pr) s = n.toExponential(pr - 1).replace(/\.?0+e/, "e").replace(/e([+-])(\d)$/, "e$10$2");
            else s = n.toFixed(Math.max(0, pr - 1 - ex)).replace(/\.?0+$/, (x) => (banderas.includes("#") ? x : ""));
            if (/\./.test(s) && !banderas.includes("#")) s = s.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
          }
          if (conv === "G") s = s.toUpperCase();
          break;
        }
        case "q": {
          if (typeof arg === "number") s = numStr(arg);
          else {
            let t = typeof arg === "string" ? arg : tostr(arg);
            s = '"' + t.replace(/[\\"\n\r\0]/g, (x) => (x === "\n" ? "\\n" : x === "\r" ? "\\r" : x === "\0" ? "\\0" : "\\" + x)) + '"';
          }
          break;
        }
        case "s":
          s = tostr(arg);
          if (prec !== undefined) s = s.slice(0, prec);
          break;
        default:
          errorLua("invalid conversion '%" + conv + "' to 'format'");
      }
      if (s.length < ancho) {
        if (banderas.includes("-")) s = s.padEnd(ancho, " ");
        else if (banderas.includes("0") && "dixXfFeEgG".includes(conv)) {
          let signo = /^[+-]/.test(s) ? s[0] : "";
          s = signo + s.slice(signo.length).padStart(ancho - signo.length, "0");
        } else s = s.padStart(ancho, " ");
      }
      out += s;
    }
    return out;
  }

  function crearVM(opciones) {
    opciones = opciones || {};
    const PAUSE = { pausa: true };
    const N = { n: true };
    const VACIO = [];
    Object.freeze(VACIO);
    let ids = new WeakMap();
    let sigId = 1;
    const idDe = (o) => {
      let v = ids.get(o);
      if (!v) {
        v = sigId++;
        ids.set(o, v);
      }
      return v;
    };

    const R = {
      N,
      E: VACIO,
      PAUSE,
      p: 0,
      lim: 50000,
      ln: 0,
      hilo: null,
      salida: opciones.salida || function () {},
      mtString: null
    };

    function errorLua(m, nivel) {
      throw new ErrorLua("script:" + R.ln + ": " + m);
    }
    R.err = errorLua;

    function tipo(v) {
      if (v === undefined || v === null) return "nil";
      let t = typeof v;
      if (t === "boolean" || t === "number" || t === "string") return t;
      if (v instanceof LuaTabla) return "table";
      if (v instanceof LuaFuncion) return "function";
      if (v instanceof Hilo) return "thread";
      return "userdata";
    }
    R.tipo = tipo;

    function nombreTipo(v) {
      if (v && typeof v === "object" && v.rbxTipo) return v.rbxTipo;
      return tipo(v);
    }

    function metatabla(v) {
      if (v instanceof LuaTabla) return v.mt;
      if (typeof v === "string") return R.mtString;
      if (v && typeof v === "object" && v.rbxMt) return v.rbxMt;
      return null;
    }
    R.metatabla = metatabla;

    function meta(v, nombre) {
      let mt = metatabla(v);
      if (!mt) return undefined;
      return mt.get(nombre);
    }

    R.fn = function (g, nombre, linea) {
      return new LuaFuncion(g, nombre);
    };

    function nativa(nombre, f) {
      return new LuaFuncion(f, nombre, 1);
    }
    function nativaG(nombre, g) {
      return new LuaFuncion(g, nombre, 2);
    }
    R.nativa = nativa;
    R.nativaG = nativaG;

    function describir(v) {
      let t = tipo(v);
      return t === "userdata" ? nombreTipo(v) : t;
    }

    R.call = function* (f, args, linea, metodo) {
      if (f instanceof LuaFuncion) {
        if (f.nat === 0) {
          if (++R.p >= R.lim) yield PAUSE;
          let r = yield* f.g.apply(null, args);
          return r;
        }
        if (f.nat === 1) {
          let r = f.g.apply(null, args);
          return r === undefined ? VACIO : r;
        }
        let r = yield* f.g.apply(null, args);
        return r === undefined ? VACIO : r;
      }
      let mm = meta(f, "__call");
      if (mm !== undefined) return yield* R.call(mm, [f, ...args], linea);
      if (linea) R.ln = linea;
      if (metodo) errorLua("attempt to call missing method '" + metodo + "' of " + describir(args[0]));
      errorLua("attempt to call a " + describir(f) + " value");
    };

    R.idx = function (o, k) {
      if (o instanceof LuaTabla) {
        let v = o.get(k);
        if (v !== undefined || o.mt === null) return v;
        let h = o.mt.get("__index");
        if (h === undefined) return undefined;
        if (h instanceof LuaTabla) return R.idx(h, k);
        return N;
      }
      if (typeof o === "string") {
        let v = R.libString.get(k);
        return v;
      }
      if (o && typeof o === "object" && o.rbxIdx) return o.rbxIdx(k);
      if (o && o.rbxMt) return N;
      if (k === undefined) errorLua("attempt to index " + describir(o) + " with nil");
      errorLua("attempt to index " + describir(o) + " with " + (typeof k === "string" ? "'" + deBytes(k) + "'" : describir(k)));
    };

    R.idxg = function* (o, k) {
      let h = meta(o, "__index");
      if (h === undefined) {
        if (o instanceof LuaTabla) return o.get(k);
        return R.idx(o, k);
      }
      if (h instanceof LuaFuncion) return (yield* R.call(h, [o, k]))[0];
      let v = R.idx(h, k);
      if (v === N) return yield* R.idxg(h, k);
      return v;
    };

    R.set = function (o, k, v) {
      if (o instanceof LuaTabla) {
        if (o.mt === null) {
          if (o.cong) errorLua("attempt to modify a readonly table");
          o.set(k, v);
          return true;
        }
        let h = o.mt.get("__newindex");
        if (h === undefined || o.get(k) !== undefined) {
          if (o.cong) errorLua("attempt to modify a readonly table");
          o.set(k, v);
          return true;
        }
        if (h instanceof LuaTabla && h.mt === null) {
          h.set(k, v);
          return true;
        }
        return false;
      }
      if (o && typeof o === "object" && o.rbxSet) {
        o.rbxSet(k, v);
        return true;
      }
      if (o && o.rbxMt) return false;
      errorLua("attempt to index " + describir(o) + " with " + (typeof k === "string" ? "'" + deBytes(k) + "'" : describir(k)));
    };

    R.setg = function* (o, k, v) {
      let h = meta(o, "__newindex");
      if (h instanceof LuaFuncion) {
        yield* R.call(h, [o, k, v]);
        return;
      }
      if (h === undefined) {
        if (o instanceof LuaTabla) o.set(k, v);
        else R.set(o, k, v);
        return;
      }
      if (!R.set(h, k, v)) yield* R.setg(h, k, v);
    };

    R.mod = (a, b) => {
      let r = a % b;
      if (r !== 0 && r < 0 !== b < 0) r += b;
      return r;
    };

    const OPS = {
      add: (a, b) => a + b,
      sub: (a, b) => a - b,
      mul: (a, b) => a * b,
      div: (a, b) => a / b,
      mod: (a, b) => (b === Infinity ? (a >= 0 ? a : b) : b === -Infinity ? (a <= 0 ? a : b) : R.mod(a, b)),
      pow: (a, b) => Math.pow(a, b),
      idiv: (a, b) => Math.floor(a / b),
      unm: (a) => -a
    };
    const SIMBOLO = { add: "+", sub: "-", mul: "*", div: "/", mod: "%", pow: "^", idiv: "//", unm: "-" };

    R.ar = function* (op, a, b) {
      let na = typeof a === "number" ? a : typeof a === "string" ? aNumero(a) : undefined;
      let nb = typeof b === "number" ? b : typeof b === "string" ? aNumero(b) : undefined;
      if (na !== undefined && nb !== undefined) return OPS[op](na, nb);
      let mm = meta(a, "__" + op);
      if (mm === undefined) mm = meta(b, "__" + op);
      if (mm !== undefined) {
        if (mm instanceof LuaFuncion) return (yield* R.call(mm, [a, b]))[0];
      }
      if (a && typeof a === "object" && a.rbxArit) {
        let r = a.rbxArit(op, b, false);
        if (r !== undefined) return r;
      }
      if (b && typeof b === "object" && b.rbxArit) {
        let r = b.rbxArit(op, a, true);
        if (r !== undefined) return r;
      }
      let malo = na === undefined ? a : b;
      if (nombreTipo(a) !== "number" && nombreTipo(a) === nombreTipo(b)) errorLua("attempt to perform arithmetic (" + op + ") on " + nombreTipo(a));
      errorLua("attempt to perform arithmetic (" + op + ") on " + nombreTipo(a) + " and " + nombreTipo(b));
    };

    R.unm = function* (a) {
      let n = aNumero(a);
      if (n !== undefined) return -n;
      let mm = meta(a, "__unm");
      if (mm instanceof LuaFuncion) return (yield* R.call(mm, [a, a]))[0];
      if (a && typeof a === "object" && a.rbxArit) {
        let r = a.rbxArit("unm", a, false);
        if (r !== undefined) return r;
      }
      errorLua("attempt to perform arithmetic (unm) on " + describir(a));
    };

    R.lenf = function (v) {
      if (typeof v === "string") return v.length;
      if (v instanceof LuaTabla && (v.mt === null || v.mt.get("__len") === undefined)) return v.len();
      return undefined;
    };

    R.len = function* (v) {
      let mm = meta(v, "__len");
      if (mm instanceof LuaFuncion) return (yield* R.call(mm, [v]))[0];
      errorLua("attempt to get length of a " + describir(v) + " value");
    };

    R.cc = function* (a, b) {
      let sa = typeof a === "string" ? a : typeof a === "number" ? numStr(a) : undefined;
      let sb = typeof b === "string" ? b : typeof b === "number" ? numStr(b) : undefined;
      if (sa !== undefined && sb !== undefined) return sa + sb;
      let mm = meta(a, "__concat");
      if (mm === undefined) mm = meta(b, "__concat");
      if (mm instanceof LuaFuncion) return (yield* R.call(mm, [a, b]))[0];
      errorLua("attempt to concatenate " + describir(sa === undefined ? a : b) + " with " + describir(sa === undefined ? b : a));
    };

    R.eqm = function* (a, b) {
      if (a === b) return true;
      let ta = typeof a;
      if (ta !== "object" || typeof b !== "object" || a === undefined || b === undefined) return false;
      if (a.rbxIgual) return a.rbxIgual(b);
      let mm = meta(a, "__eq");
      if (mm === undefined) mm = meta(b, "__eq");
      if (mm instanceof LuaFuncion && tipo(a) === tipo(b)) {
        let r = (yield* R.call(mm, [a, b]))[0];
        return r !== undefined && r !== false;
      }
      return false;
    };

    R.lt = function* (a, b) {
      if (typeof a === "number" && typeof b === "number") return a < b;
      if (typeof a === "string" && typeof b === "string") return a < b;
      let mm = meta(a, "__lt");
      if (mm === undefined) mm = meta(b, "__lt");
      if (mm instanceof LuaFuncion) {
        let r = (yield* R.call(mm, [a, b]))[0];
        return r !== undefined && r !== false;
      }
      errorLua("attempt to compare " + describir(a) + " < " + describir(b));
    };

    R.le = function* (a, b) {
      if (typeof a === "number" && typeof b === "number") return a <= b;
      if (typeof a === "string" && typeof b === "string") return a <= b;
      let mm = meta(a, "__le");
      if (mm === undefined) mm = meta(b, "__le");
      if (mm instanceof LuaFuncion) {
        let r = (yield* R.call(mm, [a, b]))[0];
        return r !== undefined && r !== false;
      }
      mm = meta(a, "__lt") || meta(b, "__lt");
      if (mm instanceof LuaFuncion) {
        let r = (yield* R.call(mm, [b, a]))[0];
        return !(r !== undefined && r !== false);
      }
      errorLua("attempt to compare " + describir(a) + " <= " + describir(b));
    };

    R.num = function (v, que) {
      let n = aNumero(v);
      if (n === undefined) errorLua("invalid 'for' " + que + " (number expected, got " + describir(v) + ")");
      return n;
    };

    R.tb = function (pos, claves) {
      let t = new LuaTabla();
      if (claves) for (let [k, v] of claves) if (k !== undefined) t.set(k, v);
      if (pos.length) {
        let n = pos.length;
        while (n > 0 && pos[n - 1] === undefined) n--;
        if (t.h !== null) for (let k = 1; k <= n; k++) t.h.delete(k);
        t.a = n === pos.length ? pos : pos.slice(0, n);
        if (t.h !== null && t.h.size) {
          let s = t.a.length + 1;
          while (t.h.has(s)) {
            t.a.push(t.h.get(s));
            t.h.delete(s);
            s++;
          }
        }
      }
      return t;
    };

    function* tostr(v) {
      if (v === undefined) return "nil";
      if (typeof v === "string") return v;
      if (typeof v === "number") return numStr(v);
      if (typeof v === "boolean") return v ? "true" : "false";
      let mm = meta(v, "__tostring");
      if (mm instanceof LuaFuncion) {
        let r = (yield* R.call(mm, [v]))[0];
        if (typeof r !== "string") {
          if (typeof r === "number") return numStr(r);
          errorLua("'__tostring' must return a string");
        }
        return r;
      }
      if (v && typeof v === "object" && v.rbxStr) return aBytes(v.rbxStr());
      let mt = metatabla(v);
      let nombre = mt && mt.get("__name");
      let t = typeof nombre === "string" ? nombre : tipo(v);
      return t + ": 0x" + idDe(v).toString(16).padStart(8, "0");
    }
    R.tostr = tostr;

    function tostrPlano(v) {
      let it = tostr(v);
      let r = it.next();
      while (!r.done) r = it.next();
      return r.value;
    }
    R.tostrPlano = tostrPlano;

    R.forprep = function* (vals) {
      let f = vals[0];
      let s = vals[1];
      let c = vals[2];
      if (f instanceof LuaTabla && meta(f, "__call") === undefined) {
        let it = meta(f, "__iter");
        if (it instanceof LuaFuncion) {
          let r = yield* R.call(it, [f]);
          return { k: false, f: r[0], s: r[1], c: r[2] };
        }
        return iterTabla(f);
      }
      if (f === R.fNext && s instanceof LuaTabla && c === undefined) return iterTabla(s);
      if (f === R.fIpairs && s instanceof LuaTabla) {
        let i = typeof c === "number" ? c : 0;
        let out = [undefined, undefined];
        return {
          k: true,
          c,
          n() {
            i++;
            let v = s.get(i);
            if (v === undefined) {
              out[0] = undefined;
              return out;
            }
            out[0] = i;
            out[1] = v;
            return out;
          }
        };
      }
      return { k: false, f, s, c };
    };

    function iterTabla(t) {
      let i = 0;
      let mapa = null;
      let out = [undefined, undefined];
      return {
        k: true,
        n() {
          let a = t.a;
          while (i < a.length) {
            let v = a[i++];
            if (v !== undefined) {
              out[0] = i;
              out[1] = v;
              return out;
            }
          }
          if (t.h === null) {
            out[0] = undefined;
            return out;
          }
          if (mapa === null) mapa = Array.from(t.h.keys())[Symbol.iterator]();
          while (true) {
            let r = mapa.next();
            if (r.done) {
              out[0] = undefined;
              return out;
            }
            if (t.h.has(r.value)) {
              let v = t.h.get(r.value);
              if (typeof r.value === "number" && r.value >= 1 && r.value <= t.a.length && Number.isInteger(r.value)) continue;
              out[0] = r.value;
              out[1] = v;
              return out;
            }
          }
        }
      };
    }

    function argNum(v, n, f) {
      let x = aNumero(v);
      if (x === undefined) errorLua("invalid argument #" + n + " to '" + f + "' (number expected, got " + (v === undefined ? "nil" : describir(v)) + ")");
      return x;
    }
    function argNumOpc(v, n, f, def) {
      return v === undefined ? def : argNum(v, n, f);
    }
    function argStr(v, n, f) {
      if (typeof v === "string") return v;
      if (typeof v === "number") return numStr(v);
      errorLua("invalid argument #" + n + " to '" + f + "' (string expected, got " + (v === undefined ? "nil" : describir(v)) + ")");
    }
    function argTabla(v, n, f) {
      if (!(v instanceof LuaTabla)) errorLua("invalid argument #" + n + " to '" + f + "' (table expected, got " + (v === undefined ? "nil" : describir(v)) + ")");
      return v;
    }
    R.argNum = argNum;
    R.argStr = argStr;
    R.argTabla = argTabla;

    const verdadero = (v) => v !== undefined && v !== false && v !== null;
    R.verdadero = verdadero;

    function valorError(e) {
      if (e instanceof ErrorLua) return e.valor;
      if (e instanceof Detener) throw e;
      if (e instanceof RangeError) return "script:" + R.ln + ": stack overflow";
      return "script:" + R.ln + ": " + (e && e.message ? e.message : String(e));
    }
    R.valorError = valorError;

    const G = new LuaTabla();
    R.G = G;
    const reg = (t, nombre, f) => t.set(nombre, nativa(nombre, f));
    const regG = (t, nombre, g) => t.set(nombre, nativaG(nombre, g));

    regG(G, "print", function* (...args) {
      let partes = [];
      for (let a of args) partes.push(yield* tostr(a));
      R.salida("print", deBytes(partes.join(" ")));
    });
    regG(G, "warn", function* (...args) {
      let partes = [];
      for (let a of args) partes.push(yield* tostr(a));
      R.salida("warn", deBytes(partes.join(" ")));
    });
    regG(G, "tostring", function* (v) {
      return [yield* tostr(v)];
    });
    reg(G, "tonumber", (v, base) => {
      if (base === undefined) return [aNumero(v)];
      let b = argNum(base, 2, "tonumber");
      let s = typeof v === "number" ? numStr(v) : String(v).trim().toLowerCase();
      if (b === 16) s = s.replace(/^0x/, "");
      let digs = "0123456789abcdefghijklmnopqrstuvwxyz".slice(0, b);
      let neg = s[0] === "-";
      if (neg) s = s.slice(1);
      if (!s || [...s].some((c) => !digs.includes(c))) return [undefined];
      let r = parseInt(s, b);
      return [neg ? -r : r];
    });
    reg(G, "type", (...a) => {
      if (!a.length) errorLua("missing argument #1 to 'type'");
      return [tipo(a[0])];
    });
    reg(G, "typeof", (...a) => {
      if (!a.length) errorLua("missing argument #1 to 'typeof'");
      return [nombreTipo(a[0])];
    });
    reg(G, "rawget", (t, k) => [argTabla(t, 1, "rawget").get(k)]);
    reg(G, "rawset", (t, k, v) => {
      argTabla(t, 1, "rawset").set(k, v);
      return [t];
    });
    reg(G, "rawequal", (a, b) => [a === b]);
    reg(G, "rawlen", (t) => [typeof t === "string" ? t.length : argTabla(t, 1, "rawlen").len()]);
    reg(G, "setmetatable", (t, mt) => {
      argTabla(t, 1, "setmetatable");
      if (mt !== undefined && !(mt instanceof LuaTabla)) errorLua("invalid argument #2 to 'setmetatable' (nil or table expected)");
      if (t.mt && t.mt.get("__metatable") !== undefined) errorLua("cannot change a protected metatable");
      t.mt = mt || null;
      return [t];
    });
    reg(G, "getmetatable", (t) => {
      let mt = metatabla(t);
      if (!mt) return [undefined];
      let p = mt.get("__metatable");
      return [p !== undefined ? p : mt];
    });
    reg(G, "assert", (...a) => {
      if (!verdadero(a[0])) {
        if (a.length < 2) errorLua("assertion failed!");
        throw new ErrorLua(a[1]);
      }
      return a;
    });
    reg(G, "error", (v, nivel) => {
      if (typeof v === "string" && nivel !== 0) throw new ErrorLua("script:" + R.ln + ": " + v);
      throw new ErrorLua(v);
    });
    regG(G, "pcall", function* (f, ...args) {
      try {
        let r = yield* R.call(f, args);
        return [true, ...r];
      } catch (e) {
        return [false, valorError(e)];
      }
    });
    regG(G, "xpcall", function* (f, h, ...args) {
      try {
        let r = yield* R.call(f, args);
        return [true, ...r];
      } catch (e) {
        let v = valorError(e);
        let r = yield* R.call(h, [v]);
        return [false, ...r];
      }
    });
    R.fNext = nativa("next", (t, k) => {
      argTabla(t, 1, "next");
      let r = t.siguiente(k);
      return r ? r : [undefined];
    });
    G.set("next", R.fNext);
    reg(G, "pairs", (t) => {
      if (!(t instanceof LuaTabla)) errorLua("invalid argument #1 to 'pairs' (table expected, got " + describir(t) + ")");
      return [R.fNext, t, undefined];
    });
    R.fIpairs = nativa("ipairs_iter", (t, i) => {
      i = i + 1;
      let v = R.idx(t, i);
      if (v === N || v === undefined) return [undefined];
      return [i, v];
    });
    reg(G, "ipairs", (t) => {
      if (!(t instanceof LuaTabla)) errorLua("invalid argument #1 to 'ipairs' (table expected, got " + describir(t) + ")");
      return [R.fIpairs, t, 0];
    });
    reg(G, "select", (n, ...a) => {
      if (n === "#") return [a.length];
      let i = argNum(n, 1, "select");
      if (i < 0) i = a.length + i;
      else if (i === 0) errorLua("invalid argument #1 to 'select' (index out of range)");
      else i = i - 1;
      return a.slice(Math.max(0, i));
    });
    const unpack = (t, i, j) => {
      argTabla(t, 1, "unpack");
      i = argNumOpc(i, 2, "unpack", 1);
      j = argNumOpc(j, 3, "unpack", t.len());
      let r = [];
      if (j - i > 1e6) errorLua("too many results to unpack");
      for (let k = i; k <= j; k++) r.push(t.get(k));
      return r;
    };
    reg(G, "unpack", unpack);
    reg(G, "newproxy", (conMt) => {
      let u = { rbxTipo: "userdata", rbxMt: conMt ? new LuaTabla() : null };
      return [u];
    });
    reg(G, "gcinfo", () => [1024]);
    reg(G, "collectgarbage", (op) => [op === "count" ? 1024 : 0]);
    G.set("_G", G);
    G.set("_VERSION", "Luau");

    function compilarFuente(src, nombre, env) {
      let toks = lex(src);
      let ast = parsear(toks);
      let js = compilar(ast, nombre || "chunk");
      let fabrica = new Function("R", "E", js);
      return fabrica(R, env || G);
    }
    R.compilarFuente = compilarFuente;

    reg(G, "loadstring", (src, nombre) => {
      if (typeof src !== "string") errorLua("invalid argument #1 to 'loadstring' (string expected, got " + describir(src) + ")");
      if (R.ganchoCarga) {
        let r = R.ganchoCarga(src);
        if (r) return [r];
      }
      try {
        return [compilarFuente(src, nombre)];
      } catch (e) {
        if (e instanceof ErrorLua) return [undefined, String(e.valor).replace(/^script:/, '[string "' + (nombre || "loadstring") + '"]:')];
        return [undefined, String(e && e.message)];
      }
    });
    G.set("load", G.get("loadstring"));
    reg(G, "getfenv", () => [G]);
    reg(G, "setfenv", (f) => [f]);
    reg(G, "require", () => errorLua("require is not supported in the preview"));

    const S = new LuaTabla();
    R.libString = S;
    G.set("string", S);
    R.mtString = new LuaTabla();
    R.mtString.set("__index", S);
    const pat = crearPatrones(errorLua);

    reg(S, "len", (s) => [argStr(s, 1, "len").length]);
    const rango = (i, l) => (i >= 0 ? i : Math.max(0, l + i + 1));
    reg(S, "sub", (s, i, j) => {
      s = argStr(s, 1, "sub");
      let l = s.length;
      i = argNumOpc(i, 2, "sub", 1);
      j = argNumOpc(j, 3, "sub", -1);
      i = Math.floor(i);
      j = Math.floor(j);
      if (i < 0) i = Math.max(l + i + 1, 1);
      else if (i === 0) i = 1;
      if (j < 0) j = l + j + 1;
      else if (j > l) j = l;
      return [i > j ? "" : s.slice(i - 1, j)];
    });
    reg(S, "upper", (s) => [argStr(s, 1, "upper").replace(/[a-z]/g, (c) => c.toUpperCase())]);
    reg(S, "lower", (s) => [argStr(s, 1, "lower").replace(/[A-Z]/g, (c) => c.toLowerCase())]);
    reg(S, "rep", (s, n, sep) => {
      s = argStr(s, 1, "rep");
      n = Math.floor(argNum(n, 2, "rep"));
      if (n <= 0) return [""];
      if ((s.length + (sep ? sep.length : 0)) * n > 5e7) errorLua("resulting string too large");
      if (sep === undefined) return [s.repeat(n)];
      return [Array(n).fill(s).join(argStr(sep, 3, "rep"))];
    });
    reg(S, "reverse", (s) => [argStr(s, 1, "reverse").split("").reverse().join("")]);
    reg(S, "byte", (s, i, j) => {
      s = argStr(s, 1, "byte");
      i = argNumOpc(i, 2, "byte", 1);
      j = argNumOpc(j, 3, "byte", i);
      let l = s.length;
      if (i < 0) i = l + i + 1;
      if (j < 0) j = l + j + 1;
      if (i < 1) i = 1;
      if (j > l) j = l;
      let r = [];
      for (let k = i; k <= j; k++) r.push(s.charCodeAt(k - 1));
      return r;
    });
    reg(S, "char", (...c) => [
      c
        .map((x, k) => {
          let n = argNum(x, k + 1, "char");
          if (n < 0 || n > 255) errorLua("invalid argument #" + (k + 1) + " to 'char' (value out of range)");
          return String.fromCharCode(n);
        })
        .join("")
    ]);
    reg(S, "format", (f, ...args) => [formatear(argStr(f, 1, "format"), args, tostrPlano, errorLua)]);
    const ESPECIALES = /[\^$*+?.()[\]%-]/;
    function buscar(s, p, ini, plano, esFind) {
      s = argStr(s, 1, esFind ? "find" : "match");
      p = argStr(p, 2, esFind ? "find" : "match");
      ini = argNumOpc(ini, 3, "find", 1);
      if (ini < 0) ini = Math.max(1, s.length + ini + 1);
      else if (ini === 0) ini = 1;
      if (ini > s.length + 1) return [undefined];
      if (esFind && (verdadero(plano) || !ESPECIALES.test(p))) {
        let k = s.indexOf(p, ini - 1);
        return k < 0 ? [undefined] : [k + 1, k + p.length];
      }
      let anclado = p[0] === "^";
      let pp = anclado ? p.slice(1) : p;
      let s1 = ini - 1;
      do {
        let ms = pat.nuevo(s, pp);
        let e = pat.coincidir(ms, s1, 0);
        if (e !== -1) {
          if (esFind) return [s1 + 1, e, ...pat.capturas(ms, s1, e, false)];
          return pat.capturas(ms, s1, e, true);
        }
        s1++;
      } while (s1 <= s.length && !anclado);
      return [undefined];
    }
    reg(S, "find", (s, p, i, plano) => buscar(s, p, i, plano, true));
    reg(S, "match", (s, p, i) => buscar(s, p, i, false, false));
    reg(S, "gmatch", (s, p) => {
      s = argStr(s, 1, "gmatch");
      p = argStr(p, 2, "gmatch");
      let pos = 0;
      let ultimo = -1;
      return [
        nativa("gmatch_iter", () => {
          while (pos <= s.length) {
            let ms = pat.nuevo(s, p);
            let e = pat.coincidir(ms, pos, 0);
            if (e !== -1 && e !== ultimo) {
              let ini = pos;
              pos = ultimo = e;
              if (e === ini) pos++;
              return pat.capturas(ms, ini, e, true);
            }
            pos++;
          }
          return [undefined];
        })
      ];
    });
    regG(S, "gsub", function* (s, p, repl, max) {
      s = argStr(s, 1, "gsub");
      p = argStr(p, 2, "gsub");
      let tr = tipo(repl);
      if (!(tr === "string" || tr === "number" || tr === "table" || tr === "function")) errorLua("invalid argument #3 to 'gsub' (string/function/table expected)");
      max = max === undefined ? Infinity : argNum(max, 4, "gsub");
      let anclado = p[0] === "^";
      if (anclado) p = p.slice(1);
      let pos = 0;
      let n = 0;
      let out = "";
      while (n < max) {
        let ms = pat.nuevo(s, p);
        let e = pat.coincidir(ms, pos, 0);
        if (e !== -1) {
          n++;
          let entero = s.slice(pos, e);
          let caps = pat.capturas(ms, pos, e, true);
          let v;
          if (tr === "string" || tr === "number") {
            let r = typeof repl === "number" ? numStr(repl) : repl;
            v = r.replace(/%([\s\S])/g, (_, d) => {
              if (d === "0") return entero;
              if (d >= "1" && d <= "9") {
                let k = d.charCodeAt(0) - 49;
                let c = k === 0 && ms.nivel === 0 ? entero : k < ms.nivel ? pat.captura(ms, k, pos, e) : errorLua("invalid capture index %" + d + " in replacement string");
                return typeof c === "number" ? numStr(c) : c;
              }
              if (d === "%") return "%";
              errorLua("invalid use of '%' in replacement string");
            });
          } else {
            let r;
            if (tr === "table") {
              r = R.idx(repl, caps[0]);
              if (r === N) r = yield* R.idxg(repl, caps[0]);
            } else r = (yield* R.call(repl, caps))[0];
            if (r === undefined || r === false) v = entero;
            else if (typeof r === "string" || typeof r === "number") v = typeof r === "number" ? numStr(r) : r;
            else errorLua("invalid replacement value (a " + tipo(r) + ")");
          }
          out += v;
        }
        if (e !== -1 && e > pos) pos = e;
        else {
          if (pos < s.length) out += s[pos];
          pos++;
        }
        if (pos > s.length || anclado) break;
      }
      if (pos < s.length) out += s.slice(pos);
      return [out, n];
    });
    reg(S, "split", (s, sep) => {
      s = argStr(s, 1, "split");
      sep = sep === undefined ? "," : argStr(sep, 2, "split");
      let partes = sep === "" ? s.split("") : s.split(sep);
      return [R.tb(partes)];
    });

    const T = new LuaTabla();
    G.set("table", T);
    regG(T, "insert", function* (t, a, b) {
      argTabla(t, 1, "insert");
      if (t.cong) errorLua("attempt to modify a readonly table");
      let n = t.len();
      if (b === undefined) {
        if (a === undefined && arguments.length < 2) errorLua("wrong number of arguments to 'insert'");
        t.set(n + 1, a);
        return;
      }
      let pos = argNum(a, 2, "insert");
      if (pos < 1 || pos > n + 1) errorLua("invalid argument #2 to 'insert' (position out of bounds)");
      if (t.a.length === n && pos <= n) {
        t.a.splice(pos - 1, 0, b);
        if (t.h && t.h.has(t.a.length + 1)) t.set(t.a.length + 1, t.h.get(t.a.length + 1));
        return;
      }
      for (let k = n; k >= pos; k--) t.set(k + 1, t.get(k));
      t.set(pos, b);
    });
    reg(T, "remove", (t, pos) => {
      argTabla(t, 1, "remove");
      if (t.cong) errorLua("attempt to modify a readonly table");
      let n = t.len();
      if (pos === undefined) pos = n;
      else pos = argNum(pos, 2, "remove");
      if (n === 0 && (pos === 0 || pos === n)) return [undefined];
      if (n + 1 === pos) {
        let v = t.get(pos);
        t.set(pos, undefined);
        return [v];
      }
      if (pos < 1 || pos > n + 1) errorLua("invalid argument #2 to 'remove' (position out of bounds)");
      let v = t.get(pos);
      if (t.a.length === n) {
        t.a.splice(pos - 1, 1);
        return [v];
      }
      for (let k = pos; k < n; k++) t.set(k, t.get(k + 1));
      t.set(n, undefined);
      return [v];
    });
    reg(T, "concat", (t, sep, i, j) => {
      argTabla(t, 1, "concat");
      sep = sep === undefined ? "" : argStr(sep, 2, "concat");
      i = argNumOpc(i, 3, "concat", 1);
      j = argNumOpc(j, 4, "concat", t.len());
      let partes = [];
      for (let k = i; k <= j; k++) {
        let v = t.get(k);
        if (typeof v === "string") partes.push(v);
        else if (typeof v === "number") partes.push(numStr(v));
        else errorLua("invalid value (at index " + k + ") in table for 'concat'");
      }
      return [partes.join(sep)];
    });
    reg(T, "unpack", unpack);
    reg(T, "pack", (...a) => {
      let t = R.tb([]);
      a.forEach((v, k) => t.set(k + 1, v));
      t.set("n", a.length);
      return [t];
    });
    reg(T, "find", (t, v, ini) => {
      argTabla(t, 1, "find");
      let n = t.len();
      for (let k = ini === undefined ? 1 : ini; k <= n; k++) if (t.get(k) === v) return [k];
      return [undefined];
    });
    reg(T, "clear", (t) => {
      argTabla(t, 1, "clear");
      t.a = [];
      t.h = null;
      return [];
    });
    reg(T, "clone", (t) => {
      argTabla(t, 1, "clone");
      let c = new LuaTabla();
      c.a = t.a.slice();
      c.h = t.h ? new Map(t.h) : null;
      c.mt = t.mt;
      return [c];
    });
    reg(T, "freeze", (t) => {
      argTabla(t, 1, "freeze").cong = true;
      return [t];
    });
    reg(T, "isfrozen", (t) => [Boolean(argTabla(t, 1, "isfrozen").cong)]);
    reg(T, "create", (n, v) => {
      let t = new LuaTabla();
      n = argNum(n, 1, "create");
      if (n > 1e7) errorLua("table too large");
      for (let k = 1; k <= n; k++) t.a.push(v);
      return [t];
    });
    reg(T, "getn", (t) => [argTabla(t, 1, "getn").len()]);
    reg(T, "maxn", (t) => {
      let m = argTabla(t, 1, "maxn").len();
      if (t.h) for (let k of t.h.keys()) if (typeof k === "number" && k > m) m = k;
      return [m];
    });
    reg(T, "move", (a1, f, e, tt, a2) => {
      a2 = a2 || a1;
      if (e >= f) {
        if (tt > f || tt > e || a1 !== a2) for (let k = 0; k <= e - f; k++) a2.set(tt + k, a1.get(f + k));
        else for (let k = e - f; k >= 0; k--) a2.set(tt + k, a1.get(f + k));
      }
      return [a2];
    });
    regG(T, "foreach", function* (t, f) {
      let it = iterTabla(t);
      while (true) {
        let r = it.n();
        if (r[0] === undefined) break;
        let x = yield* R.call(f, [r[0], r[1]]);
        if (x[0] !== undefined) return [x[0]];
      }
    });
    regG(T, "sort", function* (t, comp) {
      argTabla(t, 1, "sort");
      let n = t.len();
      let arr = [];
      for (let k = 1; k <= n; k++) arr.push(t.get(k));
      function* menor(a, b) {
        if (comp !== undefined) {
          let r = (yield* R.call(comp, [a, b]))[0];
          return r !== undefined && r !== false;
        }
        if (typeof a === "number" && typeof b === "number") return a < b;
        if (typeof a === "string" && typeof b === "string") return a < b;
        return yield* R.lt(a, b);
      }
      function* ordenar(x) {
        if (x.length < 2) return x;
        if (x.length <= 8) {
          for (let i = 1; i < x.length; i++) {
            let v = x[i];
            let j = i - 1;
            while (j >= 0 && (yield* menor(v, x[j]))) {
              x[j + 1] = x[j];
              j--;
            }
            x[j + 1] = v;
          }
          return x;
        }
        let m = x.length >> 1;
        let a = yield* ordenar(x.slice(0, m));
        let b = yield* ordenar(x.slice(m));
        let r = [];
        let i = 0;
        let j = 0;
        while (i < a.length && j < b.length) {
          if (yield* menor(b[j], a[i])) r.push(b[j++]);
          else r.push(a[i++]);
        }
        while (i < a.length) r.push(a[i++]);
        while (j < b.length) r.push(b[j++]);
        return r;
      }
      let ord = yield* ordenar(arr);
      for (let k = 0; k < ord.length; k++) t.set(k + 1, ord[k]);
    });

    const M = new LuaTabla();
    G.set("math", M);
    M.set("pi", Math.PI);
    M.set("huge", Infinity);
    M.set("maxinteger", 9007199254740991);
    M.set("mininteger", -9007199254740991);
    for (let f of ["abs", "ceil", "floor", "sqrt", "sin", "cos", "tan", "asin", "acos", "exp", "sinh", "cosh", "tanh"]) {
      reg(M, f, (x) => [Math[f](argNum(x, 1, f))]);
    }
    reg(M, "atan", (y, x) => [x === undefined ? Math.atan(argNum(y, 1, "atan")) : Math.atan2(argNum(y, 1, "atan"), argNum(x, 2, "atan"))]);
    reg(M, "atan2", (y, x) => [Math.atan2(argNum(y, 1, "atan2"), argNum(x, 2, "atan2"))]);
    reg(M, "log", (x, b) => [b === undefined ? Math.log(argNum(x, 1, "log")) : Math.log(argNum(x, 1, "log")) / Math.log(argNum(b, 2, "log"))]);
    reg(M, "log10", (x) => [Math.log10(argNum(x, 1, "log10"))]);
    reg(M, "pow", (x, y) => [Math.pow(argNum(x, 1, "pow"), argNum(y, 2, "pow"))]);
    reg(M, "fmod", (a, b) => [argNum(a, 1, "fmod") % argNum(b, 2, "fmod")]);
    reg(M, "modf", (x) => {
      x = argNum(x, 1, "modf");
      let e = x >= 0 ? Math.floor(x) : Math.ceil(x);
      return [e, x - e];
    });
    reg(M, "frexp", (x) => {
      x = argNum(x, 1, "frexp");
      if (x === 0) return [0, 0];
      let e = Math.ceil(Math.log2(Math.abs(x)));
      let m = x / Math.pow(2, e);
      if (Math.abs(m) >= 1) {
        m /= 2;
        e++;
      }
      return [m, e];
    });
    reg(M, "ldexp", (m, e) => [argNum(m, 1, "ldexp") * Math.pow(2, argNum(e, 2, "ldexp"))]);
    reg(M, "deg", (x) => [(argNum(x, 1, "deg") * 180) / Math.PI]);
    reg(M, "rad", (x) => [(argNum(x, 1, "rad") * Math.PI) / 180]);
    reg(M, "min", (...a) => {
      if (!a.length) errorLua("missing argument #1 to 'min'");
      return [Math.min(...a.map((x, k) => argNum(x, k + 1, "min")))];
    });
    reg(M, "max", (...a) => {
      if (!a.length) errorLua("missing argument #1 to 'max'");
      return [Math.max(...a.map((x, k) => argNum(x, k + 1, "max")))];
    });
    reg(M, "clamp", (x, a, b) => {
      x = argNum(x, 1, "clamp");
      a = argNum(a, 2, "clamp");
      b = argNum(b, 3, "clamp");
      if (a > b) errorLua("max must be greater than or equal to min");
      return [Math.min(Math.max(x, a), b)];
    });
    reg(M, "sign", (x) => [Math.sign(argNum(x, 1, "sign"))]);
    reg(M, "round", (x) => {
      x = argNum(x, 1, "round");
      return [x >= 0 ? Math.floor(x + 0.5) : -Math.floor(-x + 0.5)];
    });
    reg(M, "noise", (x, y, z) => {
      let v = Math.sin((x || 0) * 12.9898 + (y || 0) * 78.233 + (z || 0) * 37.719) * 43758.5453;
      return [(v - Math.floor(v)) * 1 - 0.5];
    });
    reg(M, "lerp", (a, b, t) => [a + (b - a) * t]);
    reg(M, "map", (x, a, b, c, d) => [c + ((x - a) * (d - c)) / (b - a)]);
    reg(M, "random", (a, b) => {
      let r = Math.random();
      if (a === undefined) return [r];
      a = argNum(a, 1, "random");
      if (b === undefined) {
        if (a < 1) errorLua("invalid argument #1 to 'random' (interval is empty)");
        return [Math.floor(r * a) + 1];
      }
      b = argNum(b, 2, "random");
      if (a > b) errorLua("invalid argument #2 to 'random' (interval is empty)");
      return [Math.floor(r * (b - a + 1)) + a];
    });
    reg(M, "randomseed", () => []);

    const B = new LuaTabla();
    G.set("bit32", B);
    const u32 = (x) => {
      x = argNum(x, 1, "bit32");
      x = x % 4294967296;
      if (x < 0) x += 4294967296;
      return Math.floor(x) >>> 0;
    };
    reg(B, "band", (...a) => [a.reduce((r, x) => (r & u32(x)) >>> 0, 0xffffffff)]);
    reg(B, "bor", (...a) => [a.reduce((r, x) => (r | u32(x)) >>> 0, 0)]);
    reg(B, "bxor", (...a) => [a.reduce((r, x) => (r ^ u32(x)) >>> 0, 0)]);
    reg(B, "bnot", (x) => [~u32(x) >>> 0]);
    reg(B, "btest", (...a) => [a.reduce((r, x) => (r & u32(x)) >>> 0, 0xffffffff) !== 0]);
    reg(B, "lshift", (x, n) => {
      n = argNum(n, 2, "lshift");
      if (n < 0) return [n <= -32 ? 0 : u32(x) >>> -n];
      return [n >= 32 ? 0 : (u32(x) << n) >>> 0];
    });
    reg(B, "rshift", (x, n) => {
      n = argNum(n, 2, "rshift");
      if (n < 0) return [n <= -32 ? 0 : (u32(x) << -n) >>> 0];
      return [n >= 32 ? 0 : u32(x) >>> n];
    });
    reg(B, "arshift", (x, n) => {
      n = argNum(n, 2, "arshift");
      let v = u32(x) | 0;
      if (n >= 32) return [v < 0 ? 0xffffffff : 0];
      return [(v >> n) >>> 0];
    });
    reg(B, "lrotate", (x, n) => {
      n = ((argNum(n, 2, "lrotate") % 32) + 32) % 32;
      let v = u32(x);
      return [((v << n) | (v >>> (32 - n))) >>> 0];
    });
    reg(B, "rrotate", (x, n) => {
      n = ((argNum(n, 2, "rrotate") % 32) + 32) % 32;
      let v = u32(x);
      return [((v >>> n) | (v << (32 - n))) >>> 0];
    });
    reg(B, "extract", (x, f, w) => {
      w = w === undefined ? 1 : w;
      return [(u32(x) >>> f) & (w >= 32 ? 0xffffffff : (1 << w) - 1)];
    });
    reg(B, "replace", (x, v, f, w) => {
      w = w === undefined ? 1 : w;
      let m = (w >= 32 ? 0xffffffff : (1 << w) - 1) >>> 0;
      return [((u32(x) & ~(m << f)) | ((u32(v) & m) << f)) >>> 0];
    });
    reg(B, "countlz", (x) => [Math.clz32(u32(x))]);
    reg(B, "countrz", (x) => {
      let v = u32(x);
      if (v === 0) return [32];
      let n = 0;
      while (!(v & 1)) {
        v >>>= 1;
        n++;
      }
      return [n];
    });

    const U = new LuaTabla();
    G.set("utf8", U);
    U.set("charpattern", "[\x00-\x7F\xC2-\xFD][\x80-\xBF]*");
    reg(U, "char", (...c) => [aBytes(String.fromCodePoint(...c.map((x, k) => argNum(x, k + 1, "char"))))]);
    reg(U, "len", (s) => {
      s = argStr(s, 1, "len");
      let n = 0;
      for (let k = 0; k < s.length; k++) if ((s.charCodeAt(k) & 0xc0) !== 0x80) n++;
      return [n];
    });
    reg(U, "codepoint", (s, i, j) => {
      s = argStr(s, 1, "codepoint");
      i = argNumOpc(i, 2, "codepoint", 1);
      j = argNumOpc(j, 3, "codepoint", i);
      let txt = deBytes(s.slice(i - 1, j + 3));
      let r = [];
      let pos = i;
      for (let ch of txt) {
        if (pos > j) break;
        r.push(ch.codePointAt(0));
        pos += aBytes(ch).length;
      }
      return r;
    });
    reg(U, "codes", (s) => {
      s = argStr(s, 1, "codes");
      return [
        nativa("codes_iter", (_, i) => {
          let k = i === 0 ? 0 : i - 1;
          if (i > 0) {
            k++;
            while (k < s.length && (s.charCodeAt(k) & 0xc0) === 0x80) k++;
          }
          if (k >= s.length) return [undefined];
          let fin = k + 1;
          while (fin < s.length && (s.charCodeAt(fin) & 0xc0) === 0x80) fin++;
          return [k + 1, deBytes(s.slice(k, fin)).codePointAt(0)];
        }),
        s,
        0
      ];
    });
    reg(U, "offset", (s, n, i) => {
      s = argStr(s, 1, "offset");
      i = i === undefined ? (n >= 0 ? 1 : s.length + 1) : i;
      let k = i - 1;
      if (n > 0) {
        n--;
        while (n > 0 && k < s.length) {
          k++;
          while (k < s.length && (s.charCodeAt(k) & 0xc0) === 0x80) k++;
          n--;
        }
        return n === 0 ? [k + 1] : [undefined];
      }
      while (n < 0 && k > 0) {
        k--;
        while (k > 0 && (s.charCodeAt(k) & 0xc0) === 0x80) k--;
        n++;
      }
      return n === 0 ? [k + 1] : [undefined];
    });

    const OS = new LuaTabla();
    G.set("os", OS);
    const t0 = Date.now();
    reg(OS, "time", (t) => {
      if (t instanceof LuaTabla) {
        let d = new Date(t.get("year"), (t.get("month") || 1) - 1, t.get("day") || 1, t.get("hour") === undefined ? 12 : t.get("hour"), t.get("min") || 0, t.get("sec") || 0);
        return [Math.floor(d.getTime() / 1000)];
      }
      return [Math.floor(Date.now() / 1000)];
    });
    reg(OS, "clock", () => [(Date.now() - t0) / 1000]);
    reg(OS, "difftime", (a, b) => [a - (b || 0)]);
    reg(OS, "date", (f, t) => {
      f = f === undefined ? "%c" : String(f);
      let d = new Date(t === undefined ? Date.now() : t * 1000);
      let utc = f[0] === "!";
      if (utc) f = f.slice(1);
      const g = (m) => (utc ? d["getUTC" + m]() : d["get" + m]());
      if (f.startsWith("*t")) {
        let r = R.tb([]);
        r.set("year", g("FullYear"));
        r.set("month", g("Month") + 1);
        r.set("day", g("Date"));
        r.set("hour", g("Hours"));
        r.set("min", g("Minutes"));
        r.set("sec", g("Seconds"));
        r.set("wday", g("Day") + 1);
        r.set("yday", 1);
        r.set("isdst", false);
        return [r];
      }
      const dos = (n) => String(n).padStart(2, "0");
      const DIAS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const MESES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
      return [
        f.replace(/%(.)/g, (_, c) => {
          switch (c) {
            case "Y": return String(g("FullYear"));
            case "y": return dos(g("FullYear") % 100);
            case "m": return dos(g("Month") + 1);
            case "d": return dos(g("Date"));
            case "H": return dos(g("Hours"));
            case "I": return dos(g("Hours") % 12 || 12);
            case "M": return dos(g("Minutes"));
            case "S": return dos(g("Seconds"));
            case "p": return g("Hours") < 12 ? "AM" : "PM";
            case "A": return DIAS[g("Day")];
            case "a": return DIAS[g("Day")].slice(0, 3);
            case "B": return MESES[g("Month")];
            case "b": return MESES[g("Month")].slice(0, 3);
            case "c": return d.toString();
            case "x": return dos(g("Month") + 1) + "/" + dos(g("Date")) + "/" + dos(g("FullYear") % 100);
            case "X": return dos(g("Hours")) + ":" + dos(g("Minutes")) + ":" + dos(g("Seconds"));
            case "%": return "%";
            default: return "%" + c;
          }
        })
      ];
    });
    reg(OS, "getenv", () => [undefined]);

    const D = new LuaTabla();
    G.set("debug", D);
    reg(D, "traceback", (m) => [(typeof m === "string" ? m + "\n" : "") + "stack traceback:\n\t[C]: in ?"]);
    reg(D, "info", () => [undefined]);
    reg(D, "profilebegin", () => []);
    reg(D, "profileend", () => []);
    reg(D, "setmemorycategory", () => []);
    reg(D, "resetmemorycategory", () => []);
    reg(D, "getinfo", () => [R.tb([], [["currentline", R.ln], ["source", "=script"], ["short_src", "script"], ["what", "Lua"]])]);

    const C = new LuaTabla();
    G.set("coroutine", C);
    R.resume = function* (co, args) {
      if (!(co instanceof Hilo)) errorLua("invalid argument #1 to 'resume' (thread expected)");
      if (co.estado === "dead") return [false, "cannot resume dead coroutine"];
      if (co.estado !== "suspended") return [false, "cannot resume non-suspended coroutine"];
      if (co.esperando) {
        co.esperando.cancelar();
        co.esperando = null;
      }
      let previo = R.hilo;
      R.hilo = co;
      co.estado = "running";
      if (previo) previo.estado = "normal";
      try {
        let r;
        if (co.it === null) {
          co.it = R.call(co.f, args);
          r = co.it.next();
        } else r = co.it.next(args);
        while (true) {
          if (r.done) {
            co.estado = "dead";
            return [true, ...(r.value || VACIO)];
          }
          let y = r.value;
          if (y === PAUSE) {
            R.hilo = previo;
            if (previo) previo.estado = "running";
            co.estado = "normal";
            yield PAUSE;
            R.hilo = co;
            co.estado = "running";
            if (previo) previo.estado = "normal";
            r = co.it.next();
            continue;
          }
          if (y instanceof Rendir) {
            co.estado = "suspended";
            return [true, ...y.v];
          }
          if (y instanceof Esperar || y instanceof Promesa) {
            co.estado = "suspended";
            R.programar(co, y);
            return [true];
          }
          r = co.it.next();
        }
      } catch (e) {
        co.estado = "dead";
        if (e instanceof Detener) throw e;
        return [false, valorError(e)];
      } finally {
        R.hilo = previo;
        if (previo) previo.estado = "running";
      }
    };
    R.programar = function (co, y) {
      if (R.planificador) R.planificador(co, y);
    };
    reg(C, "create", (f) => {
      if (!(f instanceof LuaFuncion)) errorLua("invalid argument #1 to 'create' (function expected)");
      return [new Hilo(f)];
    });
    regG(C, "resume", function* (co, ...args) {
      return yield* R.resume(co, args);
    });
    regG(C, "yield", function* (...args) {
      if (!R.hilo) errorLua("attempt to yield from outside a coroutine");
      let r = yield new Rendir(args);
      return r || VACIO;
    });
    reg(C, "status", (co) => [co.estado]);
    reg(C, "running", () => [R.hilo, R.hilo === R.hiloPrincipal]);
    reg(C, "isyieldable", () => [Boolean(R.hilo)]);
    reg(C, "close", (co) => {
      if (co.esperando) co.esperando.cancelar();
      co.estado = "dead";
      return [true];
    });
    reg(C, "wrap", (f) => {
      let co = new Hilo(f);
      return [
        nativaG("wrap", function* (...args) {
          let r = yield* R.resume(co, args);
          if (r[0] === false) throw new ErrorLua(r[1]);
          return r.slice(1);
        })
      ];
    });

    R.LuaTabla = LuaTabla;
    R.LuaFuncion = LuaFuncion;
    R.Hilo = Hilo;
    R.Esperar = Esperar;
    R.Promesa = Promesa;
    R.Rendir = Rendir;
    R.ErrorLua = ErrorLua;
    R.Detener = Detener;
    R.aBytes = aBytes;
    R.deBytes = deBytes;
    R.numStr = numStr;
    R.aNumero = aNumero;
    R.nombreTipo = nombreTipo;
    R.reg = reg;
    R.regG = regG;
    R.iterTabla = iterTabla;
    return R;
  }

  return { crearVM, lex, parsear, compilar, ErrorLua, Detener, aBytes, deBytes, numStr };
})();

if (typeof module !== "undefined") module.exports = LuauVM;
