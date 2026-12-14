var RobloxSim = (function () {
  "use strict";

  function crearMundo(V, op) {
    op = op || {};
    const enviar = op.enviar || function () {};
    const medirTexto = op.medirTexto || ((txt, fuente, tam) => ({ w: txt.length * tam * 0.5, h: tam }));
    const pantalla = { w: op.ancho || 1280, h: op.alto || 720 };
    const INSET = 58;
    const consola = [];
    const toasts = [];
    let sigIdToast = 1;
    let sucio = true;
    let layoutSucio = true;
    let detenido = false;
    let patada = null;

    const R = V.crearVM({
      salida(tipo, txt) {
        log(tipo, txt);
      }
    });
    const { LuaTabla, LuaFuncion, Hilo, Esperar, Promesa, ErrorLua } = R;
    const G = R.G;
    const tb = (pos, claves) => R.tb(pos || [], claves);
    const nat = (n, f) => R.nativa(n, f);
    const natG = (n, g) => R.nativaG(n, g);
    const B = R.aBytes;
    const D = R.deBytes;
    const err = (m) => R.err(m);

    function log(tipo, txt) {
      consola.push({ tipo, txt: String(txt).slice(0, 4000), t: Date.now() });
      if (consola.length > 400) consola.splice(0, consola.length - 400);
      sucio = true;
    }

    function marcar() {
      sucio = true;
      layoutSucio = true;
    }

    function toast(t) {
      t.id = sigIdToast++;
      t.hasta = Date.now() + Math.max(1, Math.min(30, Number(t.dur) || 5)) * 1000;
      toasts.push(t);
      if (toasts.length > 8) toasts.shift();
      sucio = true;
    }

    class Tipo {
      rbxStr() {
        return this.texto();
      }
    }

    class UDim extends Tipo {
      constructor(s, o) {
        super();
        this.S = +s || 0;
        this.O = +o || 0;
      }
      get rbxTipo() {
        return "UDim";
      }
      rbxIdx(k) {
        if (k === "Scale") return this.S;
        if (k === "Offset") return this.O;
        err(D(k) + " is not a valid member of UDim");
      }
      rbxSet() {
        err("UDim is read-only");
      }
      rbxArit(op, o) {
        if (o instanceof UDim) {
          if (op === "add") return new UDim(this.S + o.S, this.O + o.O);
          if (op === "sub") return new UDim(this.S - o.S, this.O - o.O);
        }
        if (op === "unm") return new UDim(-this.S, -this.O);
      }
      rbxIgual(o) {
        return o instanceof UDim && o.S === this.S && o.O === this.O;
      }
      texto() {
        return R.numStr(this.S) + ", " + R.numStr(this.O);
      }
    }

    class UDim2 extends Tipo {
      constructor(xs, xo, ys, yo) {
        super();
        this.X = new UDim(xs, xo);
        this.Y = new UDim(ys, yo);
      }
      get rbxTipo() {
        return "UDim2";
      }
      rbxIdx(k) {
        if (k === "X" || k === "Width") return this.X;
        if (k === "Y" || k === "Height") return this.Y;
        if (k === "Lerp") return fLerpU2;
        err(D(k) + " is not a valid member of UDim2");
      }
      rbxSet() {
        err("UDim2 is read-only");
      }
      rbxArit(op, o) {
        if (o instanceof UDim2) {
          if (op === "add") return new UDim2(this.X.S + o.X.S, this.X.O + o.X.O, this.Y.S + o.Y.S, this.Y.O + o.Y.O);
          if (op === "sub") return new UDim2(this.X.S - o.X.S, this.X.O - o.X.O, this.Y.S - o.Y.S, this.Y.O - o.Y.O);
        }
        if (op === "unm") return new UDim2(-this.X.S, -this.X.O, -this.Y.S, -this.Y.O);
      }
      rbxIgual(o) {
        return o instanceof UDim2 && this.X.rbxIgual(o.X) && this.Y.rbxIgual(o.Y);
      }
      texto() {
        return "{" + this.X.texto() + "}, {" + this.Y.texto() + "}";
      }
    }
    const fLerpU2 = nat("Lerp", (a, b, t) => [
      new UDim2(a.X.S + (b.X.S - a.X.S) * t, a.X.O + (b.X.O - a.X.O) * t, a.Y.S + (b.Y.S - a.Y.S) * t, a.Y.O + (b.Y.O - a.Y.O) * t)
    ]);

    class Vector2 extends Tipo {
      constructor(x, y) {
        super();
        this.x = +x || 0;
        this.y = +y || 0;
      }
      get rbxTipo() {
        return "Vector2";
      }
      rbxIdx(k) {
        switch (k) {
          case "X": case "x": return this.x;
          case "Y": case "y": return this.y;
          case "Magnitude": return Math.hypot(this.x, this.y);
          case "Unit": {
            let m = Math.hypot(this.x, this.y) || 1;
            return new Vector2(this.x / m, this.y / m);
          }
          case "Lerp": return nat("Lerp", (a, b, t) => [new Vector2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t)]);
          case "Dot": return nat("Dot", (a, b) => [a.x * b.x + a.y * b.y]);
          case "Cross": return nat("Cross", (a, b) => [a.x * b.y - a.y * b.x]);
          case "Min": return nat("Min", (a, b) => [new Vector2(Math.min(a.x, b.x), Math.min(a.y, b.y))]);
          case "Max": return nat("Max", (a, b) => [new Vector2(Math.max(a.x, b.x), Math.max(a.y, b.y))]);
          case "Abs": return nat("Abs", (a) => [new Vector2(Math.abs(a.x), Math.abs(a.y))]);
          case "Floor": return nat("Floor", (a) => [new Vector2(Math.floor(a.x), Math.floor(a.y))]);
          case "Ceil": return nat("Ceil", (a) => [new Vector2(Math.ceil(a.x), Math.ceil(a.y))]);
        }
        err(D(k) + " is not a valid member of Vector2");
      }
      rbxSet() {
        err("Vector2 is read-only");
      }
      rbxArit(op, o, inv) {
        const n = (v) => (typeof v === "number" ? new Vector2(v, v) : v);
        let a = inv ? n(o) : this;
        let b = inv ? this : n(o);
        if (!(a instanceof Vector2) || !(b instanceof Vector2)) return undefined;
        switch (op) {
          case "add": return new Vector2(a.x + b.x, a.y + b.y);
          case "sub": return new Vector2(a.x - b.x, a.y - b.y);
          case "mul": return new Vector2(a.x * b.x, a.y * b.y);
          case "div": return new Vector2(a.x / b.x, a.y / b.y);
          case "idiv": return new Vector2(Math.floor(a.x / b.x), Math.floor(a.y / b.y));
          case "unm": return new Vector2(-this.x, -this.y);
        }
      }
      rbxIgual(o) {
        return o instanceof Vector2 && o.x === this.x && o.y === this.y;
      }
      texto() {
        return R.numStr(this.x) + ", " + R.numStr(this.y);
      }
    }

    class Vector3 extends Tipo {
      constructor(x, y, z) {
        super();
        this.x = +x || 0;
        this.y = +y || 0;
        this.z = +z || 0;
      }
      get rbxTipo() {
        return "Vector3";
      }
      rbxIdx(k) {
        switch (k) {
          case "X": case "x": return this.x;
          case "Y": case "y": return this.y;
          case "Z": case "z": return this.z;
          case "Magnitude": return Math.hypot(this.x, this.y, this.z);
          case "Unit": {
            let m = Math.hypot(this.x, this.y, this.z) || 1;
            return new Vector3(this.x / m, this.y / m, this.z / m);
          }
          case "Lerp": return nat("Lerp", (a, b, t) => [new Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t)]);
          case "Dot": return nat("Dot", (a, b) => [a.x * b.x + a.y * b.y + a.z * b.z]);
          case "Cross": return nat("Cross", (a, b) => [new Vector3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)]);
        }
        err(D(k) + " is not a valid member of Vector3");
      }
      rbxSet() {
        err("Vector3 is read-only");
      }
      rbxArit(op, o, inv) {
        const n = (v) => (typeof v === "number" ? new Vector3(v, v, v) : v);
        let a = inv ? n(o) : this;
        let b = inv ? this : n(o);
        if (!(a instanceof Vector3) || !(b instanceof Vector3)) return undefined;
        switch (op) {
          case "add": return new Vector3(a.x + b.x, a.y + b.y, a.z + b.z);
          case "sub": return new Vector3(a.x - b.x, a.y - b.y, a.z - b.z);
          case "mul": return new Vector3(a.x * b.x, a.y * b.y, a.z * b.z);
          case "div": return new Vector3(a.x / b.x, a.y / b.y, a.z / b.z);
          case "unm": return new Vector3(-this.x, -this.y, -this.z);
        }
      }
      rbxIgual(o) {
        return o instanceof Vector3 && o.x === this.x && o.y === this.y && o.z === this.z;
      }
      texto() {
        return R.numStr(this.x) + ", " + R.numStr(this.y) + ", " + R.numStr(this.z);
      }
    }

    class CFrame extends Tipo {
      constructor(x, y, z) {
        super();
        this.p = new Vector3(x, y, z);
      }
      get rbxTipo() {
        return "CFrame";
      }
      rbxIdx(k) {
        switch (k) {
          case "Position": case "p": return this.p;
          case "X": return this.p.x;
          case "Y": return this.p.y;
          case "Z": return this.p.z;
          case "LookVector": return new Vector3(0, 0, -1);
          case "RightVector": return new Vector3(1, 0, 0);
          case "UpVector": return new Vector3(0, 1, 0);
          case "Rotation": return new CFrame(0, 0, 0);
        }
        return nat(k, (self) => [self]);
      }
      rbxSet() {
        err("CFrame is read-only");
      }
      rbxArit(op, o, inv) {
        if (op === "mul" && o instanceof CFrame) return new CFrame(this.p.x + o.p.x, this.p.y + o.p.y, this.p.z + o.p.z);
        if (op === "mul" && o instanceof Vector3) return new Vector3(this.p.x + o.x, this.p.y + o.y, this.p.z + o.z);
        if ((op === "add" || op === "sub") && o instanceof Vector3) {
          let s = op === "add" ? 1 : -1;
          return new CFrame(this.p.x + s * o.x, this.p.y + s * o.y, this.p.z + s * o.z);
        }
      }
      texto() {
        return this.p.texto() + ", 1, 0, 0, 0, 1, 0, 0, 0, 1";
      }
    }

    class Color3 extends Tipo {
      constructor(r, g, b) {
        super();
        this.r = +r || 0;
        this.g = +g || 0;
        this.b = +b || 0;
      }
      get rbxTipo() {
        return "Color3";
      }
      rbxIdx(k) {
        switch (k) {
          case "R": case "r": return this.r;
          case "G": case "g": return this.g;
          case "B": case "b": return this.b;
          case "Lerp": return fLerpC;
          case "ToHSV": return nat("ToHSV", (c) => aHSV(c));
          case "ToHex": return nat("ToHex", (c) => [B(hex(c))]);
        }
        err(D(k) + " is not a valid member of Color3");
      }
      rbxSet() {
        err("Color3 is read-only");
      }
      rbxIgual(o) {
        return o instanceof Color3 && o.r === this.r && o.g === this.g && o.b === this.b;
      }
      texto() {
        return R.numStr(this.r) + ", " + R.numStr(this.g) + ", " + R.numStr(this.b);
      }
      css(a) {
        let c = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255);
        return a === undefined || a >= 1 ? `rgb(${c(this.r)},${c(this.g)},${c(this.b)})` : `rgba(${c(this.r)},${c(this.g)},${c(this.b)},${Math.max(0, a).toFixed(3)})`;
      }
    }
    const fLerpC = nat("Lerp", (a, b, t) => [new Color3(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t)]);
    const hex = (c) => [c.r, c.g, c.b].map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, "0")).join("");
    function aHSV(c) {
      let mx = Math.max(c.r, c.g, c.b);
      let mn = Math.min(c.r, c.g, c.b);
      let d = mx - mn;
      let h = 0;
      if (d) {
        if (mx === c.r) h = ((c.g - c.b) / d) % 6;
        else if (mx === c.g) h = (c.b - c.r) / d + 2;
        else h = (c.r - c.g) / d + 4;
        h /= 6;
        if (h < 0) h += 1;
      }
      return [h, mx === 0 ? 0 : d / mx, mx];
    }
    function deHSV(h, s, v) {
      h = ((h % 1) + 1) % 1;
      let i = Math.floor(h * 6);
      let f = h * 6 - i;
      let p = v * (1 - s);
      let q = v * (1 - f * s);
      let t = v * (1 - (1 - f) * s);
      let rgb = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
      return new Color3(rgb[0], rgb[1], rgb[2]);
    }

    class Secuencia extends Tipo {
      constructor(tipo, puntos) {
        super();
        this.tipo = tipo;
        this.puntos = puntos;
      }
      get rbxTipo() {
        return this.tipo;
      }
      rbxIdx(k) {
        if (k === "Keypoints") return tb(this.puntos.map((p) => new Punto(this.tipo + "Keypoint", p.t, p.v)));
        if (k === "Min") return this.puntos[0];
        if (k === "Max") return this.puntos[1];
        err(D(k) + " is not a valid member of " + this.tipo);
      }
      texto() {
        return this.tipo;
      }
    }
    class Punto extends Tipo {
      constructor(tipo, t, v) {
        super();
        this.tipo = tipo;
        this.t = t;
        this.v = v;
      }
      get rbxTipo() {
        return this.tipo;
      }
      rbxIdx(k) {
        if (k === "Time") return this.t;
        if (k === "Value") return this.v;
        if (k === "Envelope") return 0;
        err(D(k) + " is not a valid member of " + this.tipo);
      }
      texto() {
        return R.numStr(this.t);
      }
    }

    class Generico extends Tipo {
      constructor(tipo, campos) {
        super();
        this.tipo = tipo;
        this.campos = campos || {};
      }
      get rbxTipo() {
        return this.tipo;
      }
      rbxIdx(k) {
        let ks = D(k);
        if (ks in this.campos) return this.campos[ks];
        err(ks + " is not a valid member of " + this.tipo);
      }
      rbxSet(k, v) {
        this.campos[D(k)] = v;
      }
      texto() {
        return this.tipo;
      }
    }

    const ENUM_DATOS = {
      Font: ["Legacy", "Arial", "ArialBold", "SourceSans", "SourceSansBold", "SourceSansLight", "SourceSansItalic", "Bodoni", "Garamond", "Cartoon", "Code", "Highway", "SciFi", "Arcade", "Fantasy", "Antique", "SourceSansSemibold", "Gotham", "GothamMedium", "GothamBold", "GothamBlack", "AmaticSC", "Bangers", "Creepster", "DenkOne", "Fondamento", "FredokaOne", "GrenzeGotisch", "IndieFlower", "JosefinSans", "Jura", "Kalam", "LuckiestGuy", "Merriweather", "Michroma", "Nunito", "Oswald", "PatrickHand", "PermanentMarker", "Roboto", "RobotoCondensed", "RobotoMono", "Sarpanch", "SpecialElite", "TitilliumWeb", "Ubuntu", "BuilderSans", "BuilderSansMedium", "BuilderSansBold", "BuilderSansExtraBold", "Arimo", "ArimoBold", "Unknown", "GothamSemibold"],
      TextXAlignment: ["Left", "Right", "Center"],
      TextYAlignment: ["Top", "Center", "Bottom"],
      FillDirection: ["Horizontal", "Vertical"],
      HorizontalAlignment: ["Center", "Left", "Right"],
      VerticalAlignment: ["Center", "Top", "Bottom"],
      SortOrder: ["Name", "Custom", "LayoutOrder"],
      AutomaticSize: ["None", "X", "Y", "XY"],
      ZIndexBehavior: ["Global", "Sibling"],
      ApplyStrokeMode: ["Contextual", "Border"],
      EasingStyle: ["Linear", "Sine", "Back", "Quad", "Quart", "Quint", "Bounce", "Elastic", "Exponential", "Circular", "Cubic"],
      EasingDirection: ["In", "Out", "InOut"],
      ScaleType: ["Stretch", "Slice", "Tile", "Fit", "Crop"],
      AspectType: ["FitWithinMaxSize", "ScaleWithParentSize"],
      DominantAxis: ["Width", "Height"],
      SizeConstraint: ["RelativeXY", "RelativeXX", "RelativeYY"],
      ScrollingDirection: ["X", "Y", "XY"],
      UserInputType: ["MouseButton1", "MouseButton2", "MouseButton3", "MouseWheel", "MouseMovement", "Touch", "Keyboard", "Focus", "Accelerometer", "Gyro", "Gamepad1", "TextInput", "InputMethod", "None"],
      UserInputState: ["Begin", "Change", "End", "Cancel", "None"],
      TextTruncate: ["None", "AtEnd", "SplitWord"],
      StartCorner: ["TopLeft", "TopRight", "BottomLeft", "BottomRight"],
      LineJoinMode: ["Round", "Bevel", "Miter"],
      BorderMode: ["Outline", "Middle", "Inset"],
      MouseBehavior: ["Default", "LockCenter", "LockCurrentPosition"],
      ScrollBarInset: ["None", "ScrollBar", "Always"],
      ElasticBehavior: ["WhenScrollable", "Always", "Never"],
      PlaybackState: ["Begin", "Delayed", "Playing", "Paused", "Completed", "Cancelled"],
      ResamplePixelMode: ["Default", "Pixelated"],
      FontWeight: ["Thin", "ExtraLight", "Light", "Regular", "Medium", "SemiBold", "Bold", "ExtraBold", "Heavy"],
      FontStyle: ["Normal", "Italic"],
      HumanoidStateType: ["Running", "Jumping", "Freefall", "Dead", "Physics", "Seated"],
      CoreGuiType: ["PlayerList", "Health", "Backpack", "Chat", "All", "EmotesMenu"],
      Material: ["Plastic", "Neon", "ForceField", "Glass", "SmoothPlastic"],
      ThumbnailType: ["HeadShot", "AvatarBust", "AvatarThumbnail"],
      ThumbnailSize: ["Size48x48", "Size60x60", "Size100x100", "Size150x150", "Size180x180", "Size352x352", "Size420x420"],
      KeyCode: ["Unknown", "Backspace", "Tab", "Clear", "Return", "Pause", "Escape", "Space", "QuotedDouble", "Hash", "Dollar", "Percent", "Ampersand", "Quote", "LeftParenthesis", "RightParenthesis", "Asterisk", "Plus", "Comma", "Minus", "Period", "Slash", "Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Colon", "Semicolon", "LessThan", "Equals", "GreaterThan", "Question", "At", "LeftBracket", "BackSlash", "RightBracket", "Caret", "Underscore", "Backquote", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "LeftCurly", "Pipe", "RightCurly", "Tilde", "Delete", "KeypadZero", "KeypadOne", "Up", "Down", "Right", "Left", "Insert", "Home", "End", "PageUp", "PageDown", "LeftShift", "RightShift", "LeftMeta", "RightMeta", "LeftAlt", "RightAlt", "LeftControl", "RightControl", "CapsLock", "NumLock", "ScrollLock", "LeftSuper", "RightSuper", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9", "F10", "F11", "F12", "ButtonX", "ButtonY", "ButtonA", "ButtonB"]
    };

    class EnumItem extends Tipo {
      constructor(tipo, nombre, valor) {
        super();
        this.tipo = tipo;
        this.nombre = nombre;
        this.valor = valor;
      }
      get rbxTipo() {
        return "EnumItem";
      }
      rbxIdx(k) {
        if (k === "Name") return B(this.nombre);
        if (k === "Value") return this.valor;
        if (k === "EnumType") return enumTipo(this.tipo);
        if (k === "IsA") return nat("IsA", (s, t) => [D(t) === this.tipo]);
        err(D(k) + " is not a valid member of EnumItem");
      }
      texto() {
        return "Enum." + this.tipo + "." + this.nombre;
      }
    }
    const tiposEnum = new Map();
    function enumTipo(nombre) {
      let t = tiposEnum.get(nombre);
      if (t) return t;
      let items = new Map();
      let lista = ENUM_DATOS[nombre] || [];
      lista.forEach((n, i) => items.set(n, new EnumItem(nombre, n, i)));
      t = {
        rbxTipo: "Enum",
        items,
        rbxIdx(k) {
          let ks = D(k);
          if (ks === "GetEnumItems") return nat("GetEnumItems", () => [tb(Array.from(items.values()))]);
          if (ks === "FromName") return nat("FromName", (s, n) => [items.get(D(n))]);
          if (ks === "FromValue") return nat("FromValue", (s, v) => [Array.from(items.values()).find((x) => x.valor === v)]);
          let it = items.get(ks);
          if (!it) {
            if (lista.length && nombre !== "KeyCode") err(ks + " is not a valid member of \"Enum." + nombre + "\"");
            it = new EnumItem(nombre, ks, items.size);
            items.set(ks, it);
          }
          return it;
        },
        rbxSet() {
          err("Enum is read-only");
        },
        rbxStr() {
          return nombre;
        }
      };
      tiposEnum.set(nombre, t);
      return t;
    }
    const Enum = {
      rbxTipo: "Enums",
      rbxIdx(k) {
        if (k === "GetEnums") return nat("GetEnums", () => [tb(Object.keys(ENUM_DATOS).map(enumTipo))]);
        return enumTipo(D(k));
      },
      rbxSet() {
        err("Enum is read-only");
      },
      rbxStr() {
        return "Enums";
      }
    };
    const E = (t, n) => enumTipo(t).rbxIdx(n);
    const enumNombre = (v, def) => (v instanceof EnumItem ? v.nombre : typeof v === "string" ? D(v) : typeof v === "number" ? (ENUM_DATOS[def] || [])[v] || def : def);

    const hilosPendientes = [];
    const dormidos = [];
    let ahoraMs = () => Date.now();
    const inicio = ahoraMs();

    function lanzar(f, args, diferido) {
      if (!(f instanceof LuaFuncion)) return;
      let co = new Hilo(f);
      hilosPendientes.push({ co, args: args || [] });
      return co;
    }

    class Conexion {
      constructor(senal, f) {
        this.senal = senal;
        this.f = f;
        this.ok = true;
      }
      get rbxTipo() {
        return "RBXScriptConnection";
      }
      rbxIdx(k) {
        if (k === "Connected") return this.ok;
        if (k === "Disconnect" || k === "disconnect") return fDesconectar;
        err(D(k) + " is not a valid member of RBXScriptConnection");
      }
      rbxSet() {}
      rbxStr() {
        return "Connection";
      }
    }
    const fDesconectar = nat("Disconnect", (c) => {
      if (c instanceof Conexion) {
        c.ok = false;
        c.senal.lista = c.senal.lista.filter((x) => x !== c);
      }
      return [];
    });

    class Senal {
      constructor(nombre) {
        this.nombre = nombre;
        this.lista = [];
        this.esperas = [];
      }
      get rbxTipo() {
        return "RBXScriptSignal";
      }
      rbxIdx(k) {
        switch (D(k)) {
          case "Connect":
          case "connect":
            return fConectar;
          case "Once":
            return fUnaVez;
          case "Wait":
          case "wait":
            return fEsperarSenal;
          case "ConnectParallel":
            return fConectar;
        }
        err(D(k) + " is not a valid member of RBXScriptSignal");
      }
      rbxSet() {}
      rbxStr() {
        return "Signal " + this.nombre;
      }
      disparar(args) {
        for (let c of this.lista.slice()) {
          if (!c.ok) continue;
          if (c.unaVez) {
            c.ok = false;
            this.lista = this.lista.filter((x) => x !== c);
          }
          lanzar(c.f, args);
        }
        let e = this.esperas;
        this.esperas = [];
        for (let r of e) r(args);
      }
      get usada() {
        return this.lista.length > 0 || this.esperas.length > 0;
      }
    }
    const fConectar = nat("Connect", (s, f) => {
      if (!(s instanceof Senal)) err("Expected ':' not '.' calling member function Connect");
      if (!(f instanceof LuaFuncion)) err("Attempt to connect failed: Passed value is not a function");
      let c = new Conexion(s, f);
      s.lista.push(c);
      sucio = true;
      return [c];
    });
    const fUnaVez = nat("Once", (s, f) => {
      let c = new Conexion(s, f);
      c.unaVez = true;
      s.lista.push(c);
      return [c];
    });
    const fEsperarSenal = natG("Wait", function* (s) {
      let p = new Promise((res) => s.esperas.push(res));
      let r = yield new Promesa(p);
      return r || [];
    });

    const CLASES_BASE = {
      GuiObject: ["Frame", "ScrollingFrame", "TextLabel", "TextButton", "TextBox", "ImageLabel", "ImageButton", "ViewportFrame", "CanvasGroup", "VideoFrame"],
      GuiButton: ["TextButton", "ImageButton"],
      GuiBase2d: ["Frame", "ScrollingFrame", "TextLabel", "TextButton", "TextBox", "ImageLabel", "ImageButton", "ViewportFrame", "CanvasGroup", "VideoFrame", "ScreenGui", "BillboardGui", "SurfaceGui"],
      LayerCollector: ["ScreenGui", "BillboardGui", "SurfaceGui"],
      UIComponent: ["UICorner", "UIStroke", "UIGradient", "UIPadding", "UIListLayout", "UIGridLayout", "UIScale", "UIAspectRatioConstraint", "UISizeConstraint", "UITextSizeConstraint", "UIPageLayout", "UITableLayout", "UIFlexItem"],
      UIGridStyleLayout: ["UIListLayout", "UIGridLayout", "UIPageLayout", "UITableLayout"],
      ValueBase: ["StringValue", "BoolValue", "NumberValue", "IntValue", "ObjectValue", "Color3Value", "Vector3Value", "CFrameValue"],
      BasePart: ["Part", "MeshPart", "WedgePart", "TrussPart", "UnionOperation", "SpawnLocation"],
      LuaSourceContainer: ["LocalScript", "Script", "ModuleScript"],
      BaseScript: ["LocalScript", "Script"],
      PVInstance: ["Part", "MeshPart", "Model"]
    };
    const esClase = (clase, base) => clase === base || base === "Instance" || (CLASES_BASE[base] && CLASES_BASE[base].includes(clase));
    const esGui = (c) => CLASES_BASE.GuiObject.includes(c);
    const esTexto = (c) => c === "TextLabel" || c === "TextButton" || c === "TextBox";
    const esImagen = (c) => c === "ImageLabel" || c === "ImageButton";
    const esBoton = (c) => c === "TextButton" || c === "ImageButton";

    const C3 = (r, g, b) => new Color3(r / 255, g / 255, b / 255);
    function defectos(clase) {
      let p = { Archivable: true };
      if (esGui(clase)) {
        Object.assign(p, {
          Size: new UDim2(0, 0, 0, 0),
          Position: new UDim2(0, 0, 0, 0),
          AnchorPoint: new Vector2(0, 0),
          BackgroundColor3: C3(163, 162, 165),
          BackgroundTransparency: 0,
          BorderColor3: C3(27, 42, 53),
          BorderSizePixel: 1,
          BorderMode: E("BorderMode", "Outline"),
          Visible: true,
          ZIndex: 1,
          LayoutOrder: 0,
          Rotation: 0,
          ClipsDescendants: false,
          Active: esBoton(clase) || clase === "TextBox" || clase === "ScrollingFrame",
          AutomaticSize: E("AutomaticSize", "None"),
          SizeConstraint: E("SizeConstraint", "RelativeXY"),
          Selectable: esBoton(clase),
          Interactable: true,
          Transparency: 0
        });
      }
      if (esTexto(clase)) {
        Object.assign(p, {
          Text: B(clase === "TextLabel" ? "Label" : clase === "TextButton" ? "Button" : "TextBox"),
          TextColor3: C3(27, 42, 53),
          TextSize: 14,
          Font: E("Font", "Legacy"),
          TextTransparency: 0,
          TextStrokeColor3: C3(0, 0, 0),
          TextStrokeTransparency: 1,
          TextXAlignment: E("TextXAlignment", "Center"),
          TextYAlignment: E("TextYAlignment", "Center"),
          TextWrapped: false,
          TextWrap: false,
          TextScaled: false,
          RichText: false,
          LineHeight: 1,
          MaxVisibleGraphemes: -1,
          TextTruncate: E("TextTruncate", "None"),
          TextEditable: true
        });
      }
      if (clase === "TextBox") Object.assign(p, { PlaceholderText: "", PlaceholderColor3: C3(178, 178, 178), ClearTextOnFocus: true, MultiLine: false, CursorPosition: 1, TextEditable: true });
      if (esBoton(clase)) Object.assign(p, { AutoButtonColor: true, Modal: false, Selected: false, Style: E("ButtonStyle", "Custom") });
      if (esImagen(clase)) Object.assign(p, { Image: "", ImageColor3: C3(255, 255, 255), ImageTransparency: 0, ScaleType: E("ScaleType", "Stretch"), SliceCenter: null, SliceScale: 1, ImageRectOffset: new Vector2(0, 0), ImageRectSize: new Vector2(0, 0), HoverImage: "", PressedImage: "" });
      if (clase === "ScrollingFrame") Object.assign(p, { CanvasSize: new UDim2(0, 0, 2, 0), CanvasPosition: new Vector2(0, 0), ScrollBarThickness: 12, ScrollBarImageColor3: C3(255, 255, 255), ScrollBarImageTransparency: 0, ScrollingEnabled: true, AutomaticCanvasSize: E("AutomaticSize", "None"), ScrollingDirection: E("ScrollingDirection", "XY"), ElasticBehavior: E("ElasticBehavior", "WhenScrollable"), TopImage: "", MidImage: "", BottomImage: "", VerticalScrollBarInset: E("ScrollBarInset", "None"), HorizontalScrollBarInset: E("ScrollBarInset", "None") });
      if (clase === "CanvasGroup") Object.assign(p, { GroupTransparency: 0, GroupColor3: C3(255, 255, 255) });
      if (clase === "ScreenGui") Object.assign(p, { Enabled: true, ResetOnSpawn: true, IgnoreGuiInset: false, DisplayOrder: 0, ZIndexBehavior: E("ZIndexBehavior", "Global"), ScreenInsets: E("ScreenInsets", "CoreUISafeInsets") });
      if (clase === "UICorner") p.CornerRadius = new UDim(0, 8);
      if (clase === "UIStroke") Object.assign(p, { Color: C3(0, 0, 0), Thickness: 1, Transparency: 0, Enabled: true, ApplyStrokeMode: E("ApplyStrokeMode", "Contextual"), LineJoinMode: E("LineJoinMode", "Round") });
      if (clase === "UIGradient") Object.assign(p, { Color: new Secuencia("ColorSequence", [{ t: 0, v: C3(255, 255, 255) }, { t: 1, v: C3(255, 255, 255) }]), Transparency: new Secuencia("NumberSequence", [{ t: 0, v: 0 }, { t: 1, v: 0 }]), Rotation: 0, Offset: new Vector2(0, 0), Enabled: true });
      if (clase === "UIPadding") Object.assign(p, { PaddingTop: new UDim(0, 0), PaddingBottom: new UDim(0, 0), PaddingLeft: new UDim(0, 0), PaddingRight: new UDim(0, 0) });
      if (clase === "UIListLayout" || clase === "UIGridLayout" || clase === "UIPageLayout") Object.assign(p, { FillDirection: E("FillDirection", clase === "UIListLayout" ? "Vertical" : "Horizontal"), HorizontalAlignment: E("HorizontalAlignment", "Left"), VerticalAlignment: E("VerticalAlignment", "Top"), SortOrder: E("SortOrder", "LayoutOrder"), Padding: new UDim(0, 0), Wraps: false });
      if (clase === "UIGridLayout") Object.assign(p, { CellSize: new UDim2(0, 100, 0, 100), CellPadding: new UDim2(0, 5, 0, 5), FillDirectionMaxCells: 0, StartCorner: E("StartCorner", "TopLeft") });
      if (clase === "UIScale") p.Scale = 1;
      if (clase === "UIAspectRatioConstraint") Object.assign(p, { AspectRatio: 1, AspectType: E("AspectType", "FitWithinMaxSize"), DominantAxis: E("DominantAxis", "Width") });
      if (clase === "UISizeConstraint") Object.assign(p, { MinSize: new Vector2(0, 0), MaxSize: new Vector2(Infinity, Infinity) });
      if (clase === "UITextSizeConstraint") Object.assign(p, { MinTextSize: 1, MaxTextSize: 100 });
      if (esClase(clase, "ValueBase")) p.Value = clase === "StringValue" ? "" : clase === "BoolValue" ? false : clase === "ObjectValue" ? undefined : clase === "Color3Value" ? C3(0, 0, 0) : 0;
      if (clase === "Sound") Object.assign(p, { SoundId: "", Volume: 0.5, Playing: false, Looped: false, TimeLength: 0, TimePosition: 0, PlaybackSpeed: 1, IsPlaying: false });
      if (clase === "Humanoid") Object.assign(p, { WalkSpeed: 16, JumpPower: 50, JumpHeight: 7.2, Health: 100, MaxHealth: 100, UseJumpPower: true, DisplayName: B("Jugador"), HipHeight: 2, Sit: false, PlatformStand: false, AutoRotate: true });
      if (esClase(clase, "BasePart")) Object.assign(p, { Anchored: false, CanCollide: true, Transparency: 0, Size: new Vector3(4, 1, 2), Position: new Vector3(0, 3, 0), CFrame: new CFrame(0, 3, 0), Color: C3(163, 162, 165), Velocity: new Vector3(0, 0, 0), AssemblyLinearVelocity: new Vector3(0, 0, 0) });
      if (clase === "Highlight") Object.assign(p, { FillColor: C3(255, 0, 0), OutlineColor: C3(255, 255, 255), FillTransparency: 0.5, OutlineTransparency: 0, Enabled: true });
      return p;
    }

    const EVENTOS = new Set(["Changed", "ChildAdded", "ChildRemoved", "DescendantAdded", "DescendantRemoving", "AncestryChanged", "Destroying", "AttributeChanged", "MouseButton1Click", "MouseButton1Down", "MouseButton1Up", "MouseButton2Click", "MouseButton2Down", "MouseButton2Up", "Activated", "MouseEnter", "MouseLeave", "MouseMoved", "MouseWheelForward", "MouseWheelBackward", "InputBegan", "InputChanged", "InputEnded", "FocusLost", "Focused", "ReturnPressedFromOnScreenKeyboard", "TouchTap", "TouchLongPress", "TouchPan", "SelectionGained", "SelectionLost", "Touched", "TouchEnded", "Died", "HealthChanged", "StateChanged", "Running", "Jumping", "CharacterAdded", "CharacterRemoving", "Chatted", "Idled", "PlayerAdded", "PlayerRemoving", "Heartbeat", "RenderStepped", "Stepped", "PreRender", "PostSimulation", "PreSimulation", "InputBegan", "Event", "OnClientEvent", "OnServerEvent", "OnInvoke", "Ended", "Played", "Completed", "Loaded", "Triggered", "MessageOut", "TextBoundsChanged", "PageEnter", "PageLeave", "Stopped", "DidLoop", "Paused", "Resumed", "PromptTriggered", "Button1Down", "Button1Up", "Button2Down", "Move", "KeyDown", "KeyUp", "WheelForward", "WheelBackward", "LastInputTypeChanged", "WindowFocused", "WindowFocusReleased", "TextBoxFocused", "TextBoxFocusReleased", "JumpRequest", "MenuOpened", "MenuClosed", "CameraChanged", "OnInvoke"]);

    let sigIdInst = 1;
    const porId = new Map();

    class Inst {
      constructor(clase, props) {
        this.clase = clase;
        this.id = sigIdInst++;
        this.p = defectos(clase);
        this.p.Name = B(clase);
        if (props) Object.assign(this.p, props);
        this.hijos = [];
        this.padre = undefined;
        this.senales = null;
        this.cambio = null;
        this.attrs = null;
        this.destruida = false;
        this.metodos = null;
        this.bloqueado = false;
        porId.set(this.id, this);
      }
      get rbxTipo() {
        return "Instance";
      }
      senal(n) {
        if (!this.senales) this.senales = {};
        return this.senales[n] || (this.senales[n] = new Senal(n));
      }
      tieneSenal(n) {
        return Boolean(this.senales && this.senales[n] && this.senales[n].usada);
      }
      disparar(n, args) {
        if (this.senales && this.senales[n]) this.senales[n].disparar(args);
      }
      rbxStr() {
        return D(this.p.Name);
      }
      rbxIdx(k) {
        if (typeof k !== "string") err("invalid member of " + this.clase);
        if (this.metodos && this.metodos[k] !== undefined) return this.metodos[k];
        if (k === "Parent") return this.padre;
        if (k === "ClassName") return B(this.clase);
        if (k in this.p) return this.p[k];
        let calc = propCalculada(this, D(k));
        if (calc !== undefined) return calc;
        let m = METODOS[D(k)];
        if (m) return m;
        if (EVENTOS.has(D(k))) return this.senal(D(k));
        let h = this.hijo(k);
        if (h) return h;
        err(D(k) + " is not a valid member of " + this.clase + ' "' + D(this.p.Name) + '"');
      }
      rbxSet(k, v) {
        if (this.bloqueado && k !== "Parent") err("The " + D(k) + " property of " + this.clase + " is locked");
        if (k === "Parent") {
          this.ponerPadre(v);
          return;
        }
        if (k === "ClassName") err("ClassName is read-only");
        let ks = D(k);
        if (/^Absolute/.test(ks) || ks === "TextBounds" || ks === "TextFits") err("Unable to assign property " + ks + ". Property is read only");
        if (!(k in this.p)) {
          if (EVENTOS.has(ks) || METODOS[ks]) err("Unable to assign property " + ks);
          if (ks === "Draggable" || ks === "Style" || ks === "Selectable" || ks === "Modal" || ks === "SelectionImageObject" || ks === "NextSelectionUp" || ks === "AutoLocalize" || ks === "RootLocalizationTable" || ks === "SelectionBehaviorDown") {
          } else if (!esPropSuelta(this.clase, ks)) err(ks + " is not a valid member of " + this.clase + ' "' + D(this.p.Name) + '"');
        }
        if (ks === "TextWrap") ks = "TextWrapped";
        if (ks === "Font") delete this.p.FontFace;
        v = convertir(this, ks, v);
        let antes = this.p[ks];
        this.p[ks] = v;
        if (ks === "Name" && this.padre) this.padre.indice = null;
        if (antes !== v) this.cambiado(ks);
      }
      cambiado(ks) {
        marcar();
        if (this.cambio && this.cambio[ks]) this.cambio[ks].disparar([]);
        if (this.senales && this.senales.Changed) {
          if (esClase(this.clase, "ValueBase")) {
            if (ks === "Value") this.senales.Changed.disparar([this.p.Value]);
          } else this.senales.Changed.disparar([B(ks)]);
        }
      }
      hijo(nombre) {
        for (let h of this.hijos) if (h.p.Name === nombre) return h;
        return undefined;
      }
      ponerPadre(v) {
        if (v !== undefined && !(v instanceof Inst)) err("Parent must be an Instance");
        if (this.destruida) err("The Parent property of " + D(this.p.Name) + " is locked, current parent: NULL, new parent " + (v ? D(v.p.Name) : "NULL"));
        if (v === this.padre) return;
        for (let a = v; a; a = a.padre) if (a === this) err("Attempt to set parent of " + D(this.p.Name) + " to " + D(v.p.Name) + " would result in circular reference");
        let viejo = this.padre;
        if (viejo) {
          viejo.hijos = viejo.hijos.filter((x) => x !== this);
          viejo.disparar("ChildRemoved", [this]);
          for (let a = viejo; a; a = a.padre) a.disparar("DescendantRemoving", [this]);
        }
        this.padre = v;
        if (v) {
          v.hijos.push(this);
          v.disparar("ChildAdded", [this]);
          for (let a = v; a; a = a.padre) a.disparar("DescendantAdded", [this]);
          if (this.clase === "ScreenGui" || esGui(this.clase)) marcar();
        }
        this.disparar("AncestryChanged", [this, v]);
        if (this.cambio && this.cambio.Parent) this.cambio.Parent.disparar([]);
        if (this.senales && this.senales.Changed) this.senales.Changed.disparar([B("Parent")]);
        marcar();
      }
      destruir() {
        if (this.destruida) return;
        this.disparar("Destroying", []);
        for (let h of this.hijos.slice()) h.destruir();
        if (this.padre) {
          let p = this.padre;
          p.hijos = p.hijos.filter((x) => x !== this);
          p.disparar("ChildRemoved", [this]);
        }
        this.padre = undefined;
        this.destruida = true;
        if (this.senales) for (let s of Object.values(this.senales)) s.lista = [];
        porId.delete(this.id);
        marcar();
      }
      clonar() {
        let c = new Inst(this.clase);
        c.p = Object.assign({}, this.p);
        if (this.attrs) c.attrs = new Map(this.attrs);
        for (let h of this.hijos) if (h.p.Archivable !== false) h.clonar().ponerPadre(c);
        return c;
      }
      descendientes(lista) {
        for (let h of this.hijos) {
          lista.push(h);
          h.descendientes(lista);
        }
        return lista;
      }
      nombreCompleto() {
        let partes = [];
        for (let a = this; a && a !== juego; a = a.padre) partes.unshift(D(a.p.Name));
        return partes.join(".");
      }
    }

    const PROPS_SUELTAS = {
      Sound: ["SoundId", "Volume", "Looped", "PlaybackSpeed"],
      Part: ["Material", "Shape", "TopSurface", "BottomSurface", "BrickColor", "Reflectance", "Massless", "CanTouch", "CanQuery", "CastShadow", "Locked", "Orientation", "Rotation"]
    };
    function esPropSuelta(clase, ks) {
      if (esGui(clase) || clase === "ScreenGui") {
        return ["SelectionOrder", "AutoLocalize", "GroupTransparency", "Localize", "ClipToDeviceSafeArea", "SafeAreaCompatibility", "OnTopOfCoreBlur", "SelectionGroup", "TextDirection", "OpenTypeFeatures", "FontFace", "ScrollBarImageTransparency", "VerticalScrollBarPosition", "HorizontalScrollBarInset", "TextDirection", "ShowNativeInput", "ResampleMode", "TileSize"].includes(ks);
      }
      if (clase === "Humanoid" || clase === "Model" || clase === "Folder" || clase === "Configuration" || esClase(clase, "BasePart") || clase === "Sound" || clase === "Tool" || clase === "Attachment" || clase === "Camera" || clase === "Highlight" || clase === "BillboardGui" || clase === "SurfaceGui" || clase === "ProximityPrompt" || clase === "ClickDetector") return true;
      return true;
    }

    function convertir(inst, ks, v) {
      let actual = inst.p[ks];
      if (actual instanceof EnumItem) {
        if (v instanceof EnumItem) return v;
        if (typeof v === "string") return E(actual.tipo, D(v));
        if (typeof v === "number") return Array.from(enumTipo(actual.tipo).items.values()).find((x) => x.valor === v) || actual;
        err("Unable to assign property " + ks + ". EnumItem expected, got " + R.nombreTipo(v));
      }
      if (typeof actual === "number" && typeof v !== "number") {
        let n = R.aNumero(v);
        if (n === undefined) err("Unable to assign property " + ks + ". number expected, got " + R.nombreTipo(v));
        return n;
      }
      if (typeof actual === "boolean") return R.verdadero(v);
      if (typeof actual === "string" && typeof v === "number") return B(R.numStr(v));
      if (typeof actual === "string" && typeof v !== "string" && ks !== "Value") err("Unable to assign property " + ks + ". string expected, got " + R.nombreTipo(v));
      if (actual instanceof UDim2 && !(v instanceof UDim2)) err("Unable to assign property " + ks + ". UDim2 expected, got " + R.nombreTipo(v));
      if (actual instanceof Color3 && !(v instanceof Color3)) err("Unable to assign property " + ks + ". Color3 expected, got " + R.nombreTipo(v));
      if (ks === "Font" && v instanceof EnumItem) return v;
      return v;
    }

    function propCalculada(inst, k) {
      switch (k) {
        case "AbsoluteSize":
        case "AbsolutePosition":
        case "AbsoluteRotation":
        case "AbsoluteContentSize":
        case "AbsoluteCanvasSize":
        case "AbsoluteWindowSize":
        case "TextBounds":
        case "TextFits": {
          calcularLayout();
          let L = inst.L;
          if (k === "AbsoluteSize") return L ? new Vector2(L.w, L.h) : inst.clase === "ScreenGui" ? new Vector2(pantalla.w, pantalla.h - (inst.p.IgnoreGuiInset ? 0 : INSET)) : new Vector2(0, 0);
          if (k === "AbsolutePosition") return L ? new Vector2(L.ax, L.ay - INSET) : new Vector2(0, 0);
          if (k === "AbsoluteRotation") return inst.p.Rotation || 0;
          if (k === "AbsoluteContentSize") {
            let LL = esClase(inst.clase, "UIGridStyleLayout") && inst.padre ? inst.padre.L : L;
            return LL && LL.contenido ? new Vector2(LL.contenido.w, LL.contenido.h) : new Vector2(0, 0);
          }
          if (k === "AbsoluteCanvasSize") return L && L.lienzo ? new Vector2(L.lienzo.w, L.lienzo.h) : new Vector2(0, 0);
          if (k === "AbsoluteWindowSize") return L ? new Vector2(L.w, L.h) : new Vector2(0, 0);
          if (k === "TextBounds") return L && L.texto ? new Vector2(L.texto.w, L.texto.h) : new Vector2(0, 0);
          if (k === "TextFits") return true;
        }
        case "ContentText":
          return inst.p.Text !== undefined ? B(D(inst.p.Text).replace(/<[^>]+>/g, "")) : undefined;
        case "GuiState":
          return E("GuiState", "Idle");
        case "IsLoaded":
          return true;
      }
      return undefined;
    }

    const instancia = (clase, nombre, props) => {
      let i = new Inst(clase, props);
      if (nombre) i.p.Name = B(nombre);
      return i;
    };

    const METODOS = {};
    const metodo = (n, f) => (METODOS[n] = nat(n, f));
    const metodoG = (n, g) => (METODOS[n] = natG(n, g));
    const yo = (s, n) => {
      if (!(s instanceof Inst)) err("Expected ':' not '.' calling member function " + n);
      return s;
    };
    metodo("FindFirstChild", (s, n, rec) => {
      yo(s, "FindFirstChild");
      if (typeof n !== "string") n = B(R.tostrPlano(n));
      if (R.verdadero(rec)) return [s.descendientes([]).find((x) => x.p.Name === n)];
      return [s.hijo(n)];
    });
    metodo("FindFirstChildOfClass", (s, c) => [yo(s, "FindFirstChildOfClass").hijos.find((x) => x.clase === D(c))]);
    metodo("FindFirstChildWhichIsA", (s, c, rec) => {
      let lista = R.verdadero(rec) ? yo(s, "FindFirstChildWhichIsA").descendientes([]) : yo(s, "FindFirstChildWhichIsA").hijos;
      return [lista.find((x) => esClase(x.clase, D(c)))];
    });
    metodo("FindFirstAncestor", (s, n) => {
      for (let a = s.padre; a; a = a.padre) if (a.p.Name === n) return [a];
      return [undefined];
    });
    metodo("FindFirstAncestorOfClass", (s, c) => {
      for (let a = s.padre; a; a = a.padre) if (a.clase === D(c)) return [a];
      return [undefined];
    });
    metodo("FindFirstAncestorWhichIsA", (s, c) => {
      for (let a = s.padre; a; a = a.padre) if (esClase(a.clase, D(c))) return [a];
      return [undefined];
    });
    metodo("FindFirstDescendant", (s, n) => [s.descendientes([]).find((x) => x.p.Name === n)]);
    metodoG("WaitForChild", function* (s, n, limite) {
      yo(s, "WaitForChild");
      let h = s.hijo(n);
      if (h) return [h];
      let fin = Date.now() + (typeof limite === "number" ? limite * 1000 : 5000);
      while (Date.now() < fin) {
        yield new Esperar(0.05);
        h = s.hijo(n);
        if (h) return [h];
      }
      if (typeof limite !== "number") log("warn", "Infinite yield possible on '" + s.nombreCompleto() + ":WaitForChild(\"" + D(n) + "\")'");
      return [undefined];
    });
    metodo("GetChildren", (s) => [tb(yo(s, "GetChildren").hijos.slice())]);
    metodo("getChildren", (s) => [tb(yo(s, "GetChildren").hijos.slice())]);
    metodo("GetDescendants", (s) => [tb(yo(s, "GetDescendants").descendientes([]))]);
    metodo("Destroy", (s) => {
      if (s instanceof Inst) {
        if (s === juego || s.esServicio) err("The Parent property of " + D(s.p.Name) + " is locked");
        s.destruir();
      }
      return [];
    });
    METODOS.destroy = METODOS.Destroy;
    METODOS.Remove = METODOS.Destroy;
    metodo("ClearAllChildren", (s) => {
      for (let h of yo(s, "ClearAllChildren").hijos.slice()) h.destruir();
      return [];
    });
    metodo("Clone", (s) => [yo(s, "Clone").clonar()]);
    metodo("IsA", (s, c) => [esClase(yo(s, "IsA").clase, D(c))]);
    metodo("isA", (s, c) => [esClase(yo(s, "IsA").clase, D(c))]);
    metodo("GetFullName", (s) => [B(yo(s, "GetFullName").nombreCompleto())]);
    metodo("IsDescendantOf", (s, o) => {
      for (let a = yo(s, "IsDescendantOf").padre; a; a = a.padre) if (a === o) return [true];
      return [false];
    });
    metodo("IsAncestorOf", (s, o) => {
      for (let a = o && o.padre; a; a = a.padre) if (a === s) return [true];
      return [false];
    });
    metodo("GetPropertyChangedSignal", (s, k) => {
      yo(s, "GetPropertyChangedSignal");
      if (!s.cambio) s.cambio = {};
      let ks = D(k);
      return [s.cambio[ks] || (s.cambio[ks] = new Senal(ks))];
    });
    metodo("SetAttribute", (s, k, v) => {
      if (!s.attrs) s.attrs = new Map();
      s.attrs.set(D(k), v);
      s.disparar("AttributeChanged", [k]);
      return [];
    });
    metodo("GetAttribute", (s, k) => [s.attrs ? s.attrs.get(D(k)) : undefined]);
    metodo("GetAttributes", (s) => {
      let t = tb();
      if (s.attrs) for (let [k, v] of s.attrs) t.set(B(k), v);
      return [t];
    });
    metodo("GetAttributeChangedSignal", (s, k) => [s.senal("Attr_" + D(k))]);
    metodo("GetTags", () => [tb()]);
    metodo("HasTag", () => [false]);
    metodo("AddTag", () => []);
    metodo("RemoveTag", () => []);
    metodo("GetDebugId", (s) => [B(String(s.id))]);
    metodo("GetActor", () => [undefined]);
    metodo("TweenPosition", (s, pos, dir, est, t) => {
      tweenProps(s, { Position: pos }, typeof t === "number" ? t : 1, enumNombre(est, "Quad"), enumNombre(dir, "Out"));
      return [true];
    });
    metodo("TweenSize", (s, tam, dir, est, t) => {
      tweenProps(s, { Size: tam }, typeof t === "number" ? t : 1, enumNombre(est, "Quad"), enumNombre(dir, "Out"));
      return [true];
    });
    metodo("TweenSizeAndPosition", (s, tam, pos, dir, est, t) => {
      tweenProps(s, { Size: tam, Position: pos }, typeof t === "number" ? t : 1, enumNombre(est, "Quad"), enumNombre(dir, "Out"));
      return [true];
    });
    metodo("CaptureFocus", (s) => {
      enfocado = s;
      s.disparar("Focused", []);
      marcar();
      return [];
    });
    metodo("ReleaseFocus", (s) => {
      if (enfocado === s) enfocado = null;
      s.disparar("FocusLost", [false]);
      return [];
    });
    metodo("IsFocused", (s) => [enfocado === s]);
    metodo("Play", (s) => {
      if (s.p) {
        s.p.Playing = true;
        s.p.IsPlaying = true;
      }
      return [];
    });
    metodo("Stop", (s) => {
      if (s.p) {
        s.p.Playing = false;
        s.p.IsPlaying = false;
      }
      return [];
    });
    metodo("Pause", (s) => []);
    metodo("Resume", (s) => []);
    metodo("Fire", (s, ...a) => {
      s.disparar("Event", a);
      return [];
    });
    metodo("FireServer", () => []);
    metodo("FireAllClients", () => []);
    metodo("FireClient", () => []);
    metodoG("InvokeServer", function* () {
      return [];
    });
    metodoG("Invoke", function* (s, ...a) {
      let f = s.p.OnInvoke;
      if (f instanceof LuaFuncion) return yield* R.call(f, a);
      return [];
    });
    metodo("JumpTo", (s, pagina) => {
      s.p.CurrentPage = pagina;
      marcar();
      return [];
    });
    metodo("JumpToIndex", (s, i) => {
      s.paginaIdx = i;
      marcar();
      return [];
    });
    metodo("Next", (s) => {
      s.paginaIdx = (s.paginaIdx || 0) + 1;
      marcar();
      return [];
    });
    metodo("Previous", (s) => {
      s.paginaIdx = Math.max(0, (s.paginaIdx || 0) - 1);
      marcar();
      return [];
    });
    metodo("ApplyDescription", () => []);
    metodo("GetState", () => [E("HumanoidStateType", "Running")]);
    metodo("ChangeState", () => []);
    metodo("TakeDamage", (s, d) => {
      s.p.Health = Math.max(0, (s.p.Health || 0) - (d || 0));
      return [];
    });
    metodo("MoveTo", () => []);
    metodo("LoadAnimation", () => [new Generico("AnimationTrack", { Play: nat("Play", () => []), Stop: nat("Stop", () => []), AdjustSpeed: nat("AdjustSpeed", () => []), Stopped: new Senal("Stopped"), Length: 1, IsPlaying: false })]);
    metodo("GetPivot", () => [new CFrame(0, 3, 0)]);
    metodo("PivotTo", () => []);
    metodo("SetPrimaryPartCFrame", () => []);
    metodo("GetBoundingBox", () => [new CFrame(0, 3, 0), new Vector3(4, 5, 2)]);
    metodo("GetMass", () => [10]);
    metodo("BreakJoints", () => []);
    metodo("GetConnectedParts", () => [tb()]);
    metodo("GetTouchingParts", () => [tb()]);
    metodo("SetNetworkOwner", () => []);
    metodo("Kick", (s, m) => {
      patada = { mensaje: m === undefined ? "" : D(R.tostrPlano(m)) };
      sucio = true;
      throw new R.Detener("kick");
    });

    const EASE = {
      Linear: (t) => t,
      Sine: (t) => 1 - Math.cos((t * Math.PI) / 2),
      Quad: (t) => t * t,
      Cubic: (t) => t * t * t,
      Quart: (t) => t * t * t * t,
      Quint: (t) => t * t * t * t * t,
      Exponential: (t) => (t === 0 ? 0 : Math.pow(2, 10 * t - 10)),
      Circular: (t) => 1 - Math.sqrt(1 - t * t),
      Back: (t) => 2.70158 * t * t * t - 1.70158 * t * t,
      Bounce: (t) => 1 - rebote(1 - t),
      Elastic: (t) => (t === 0 || t === 1 ? t : -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * ((2 * Math.PI) / 3)))
    };
    function rebote(t) {
      if (t < 1 / 2.75) return 7.5625 * t * t;
      if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
      if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
      return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
    }
    function facilitar(est, dir, t) {
      let f = EASE[est] || EASE.Quad;
      if (dir === "In") return f(t);
      if (dir === "Out") return 1 - f(1 - t);
      return t < 0.5 ? f(t * 2) / 2 : 1 - f((1 - t) * 2) / 2;
    }
    function mezclar(a, b, t) {
      if (typeof a === "number" && typeof b === "number") return a + (b - a) * t;
      if (a instanceof UDim2 && b instanceof UDim2) return new UDim2(a.X.S + (b.X.S - a.X.S) * t, a.X.O + (b.X.O - a.X.O) * t, a.Y.S + (b.Y.S - a.Y.S) * t, a.Y.O + (b.Y.O - a.Y.O) * t);
      if (a instanceof UDim && b instanceof UDim) return new UDim(a.S + (b.S - a.S) * t, a.O + (b.O - a.O) * t);
      if (a instanceof Color3 && b instanceof Color3) return new Color3(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t);
      if (a instanceof Vector2 && b instanceof Vector2) return new Vector2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
      if (a instanceof Vector3 && b instanceof Vector3) return new Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
      return t >= 1 ? b : a;
    }
    const tweens = new Set();
    function tweenProps(obj, metas, dur, est, dir, tw) {
      let t = tw || { obj, dur, est, dir, retraso: 0, repetir: 0, revertir: false };
      t.metas = metas;
      for (let otro of tweens) {
        if (otro.obj === obj && otro !== t) for (let k of Object.keys(metas)) if (k in otro.metas) delete otro.metas[k];
      }
      t.desde = {};
      for (let k of Object.keys(metas)) t.desde[k] = obj instanceof Inst ? obj.p[k] : undefined;
      t.inicio = ahoraMs() + (t.retraso || 0) * 1000;
      t.vueltas = 0;
      t.adelante = true;
      tweens.add(t);
      return t;
    }
    function avanzarTweens() {
      let ahora = ahoraMs();
      for (let t of tweens) {
        if (ahora < t.inicio) continue;
        let x = t.dur <= 0 ? 1 : Math.min(1, (ahora - t.inicio) / (t.dur * 1000));
        let e = facilitar(t.est, t.dir, t.adelante ? x : 1 - x);
        for (let k of Object.keys(t.metas)) {
          if (!(t.obj instanceof Inst) || t.obj.destruida) continue;
          let v = mezclar(t.desde[k], t.metas[k], e);
          if (t.obj.p[k] !== v) {
            t.obj.p[k] = v;
            t.obj.cambiado(k);
          }
        }
        if (x >= 1) {
          if (t.revertir && t.adelante) {
            t.adelante = false;
            t.inicio = ahora;
            continue;
          }
          if (t.repetir === -1 || t.vueltas < t.repetir) {
            t.vueltas++;
            t.adelante = true;
            t.inicio = ahora + (t.retraso || 0) * 1000;
            continue;
          }
          tweens.delete(t);
          if (t.objTween) {
            t.objTween.campos.PlaybackState = E("PlaybackState", "Completed");
            t.objTween.senalCompleto.disparar([E("PlaybackState", "Completed")]);
          }
        }
      }
    }

    function crearTween(obj, info, metas) {
      if (!(obj instanceof Inst)) err("Unable to cast value to Object");
      let m = {};
      if (metas instanceof LuaTabla) {
        let it = R.iterTabla(metas);
        while (true) {
          let r = it.n();
          if (r[0] === undefined) break;
          let k = D(r[0]);
          if (!(k in obj.p)) err("No property named '" + k + "' for object '" + D(obj.p.Name) + "'");
          m[k] = r[1];
        }
      }
      let i = info && info.campos ? info.campos : {};
      let senalCompleto = new Senal("Completed");
      let tw = {
        obj,
        metas: m,
        dur: typeof i.Time === "number" ? i.Time : 1,
        est: enumNombre(i.EasingStyle, "Quad"),
        dir: enumNombre(i.EasingDirection, "Out"),
        retraso: i.DelayTime || 0,
        repetir: i.RepeatCount || 0,
        revertir: Boolean(i.Reverses)
      };
      let objTween = new Generico("Tween", {
        Completed: senalCompleto,
        PlaybackState: E("PlaybackState", "Begin"),
        Instance: obj,
        TweenInfo: info,
        Play: nat("Play", () => {
          tweenProps(obj, Object.assign({}, m), tw.dur, tw.est, tw.dir, tw);
          objTween.campos.PlaybackState = E("PlaybackState", "Playing");
          return [];
        }),
        Cancel: nat("Cancel", () => {
          tweens.delete(tw);
          return [];
        }),
        Pause: nat("Pause", () => {
          tweens.delete(tw);
          return [];
        }),
        Destroy: nat("Destroy", () => {
          tweens.delete(tw);
          return [];
        })
      });
      objTween.senalCompleto = senalCompleto;
      objTween.campos.Completed = senalCompleto;
      tw.objTween = objTween;
      return objTween;
    }

    const juego = instancia("DataModel", "Game");
    juego.esServicio = true;
    const servicios = new Map();
    function servicio(nombre) {
      if (servicios.has(nombre)) return servicios.get(nombre);
      let s = instancia(nombre, nombre);
      s.esServicio = true;
      s.ponerPadre(juego);
      servicios.set(nombre, s);
      return s;
    }

    const espacio = servicio("Workspace");
    const camara = instancia("Camera", "Camera");
    camara.ponerPadre(espacio);
    camara.metodos = { ViewportSize: new Vector2(pantalla.w, pantalla.h), FieldOfView: 70, CFrame: new CFrame(0, 10, 10) };
    espacio.metodos = { CurrentCamera: camara, Gravity: 196.2, DistributedGameTime: 0 };
    const jugadores = servicio("Players");
    const coreGui = servicio("CoreGui");
    const robloxGui = instancia("ScreenGui", "RobloxGui");
    robloxGui.ponerPadre(coreGui);
    robloxGui.p.Enabled = true;
    robloxGui.interno = true;
    const ocultoHui = instancia("Folder", "HiddenUI");
    ocultoHui.ponerPadre(coreGui);
    const starterGui = servicio("StarterGui");
    servicio("Lighting").metodos = { ClockTime: 14, Brightness: 2, Ambient: C3(70, 70, 70), FogEnd: 100000, GlobalShadows: true };
    for (let n of ["ReplicatedStorage", "ReplicatedFirst", "StarterPlayer", "StarterPack", "SoundService", "Teams", "Chat", "TextChatService", "ServerStorage", "ServerScriptService"]) servicio(n);

    const jugador = instancia("Player", op.nombreJugador || "Jugador");
    const playerGui = instancia("PlayerGui", "PlayerGui");
    playerGui.ponerPadre(jugador);
    instancia("Backpack", "Backpack").ponerPadre(jugador);
    instancia("PlayerScripts", "PlayerScripts").ponerPadre(jugador);
    const personaje = instancia("Model", op.nombreJugador || "Jugador");
    const humanoide = instancia("Humanoid", "Humanoid");
    humanoide.ponerPadre(personaje);
    const raiz = instancia("Part", "HumanoidRootPart");
    raiz.ponerPadre(personaje);
    for (let n of ["Head", "Torso", "Left Arm", "Right Arm", "Left Leg", "Right Leg"]) instancia("Part", n).ponerPadre(personaje);
    personaje.ponerPadre(espacio);
    personaje.metodos = { PrimaryPart: raiz };
    const raton = new Generico("Instance", {});
    jugador.metodos = {
      UserId: 1,
      DisplayName: B(op.nombreJugador || "Jugador"),
      AccountAge: 365,
      MembershipType: E("MembershipType", "None"),
      Character: personaje,
      Team: undefined,
      TeamColor: new Generico("BrickColor", { Name: B("White"), Color: C3(255, 255, 255) }),
      LocaleId: B("es-mx"),
      FollowUserId: 0,
      CameraMaxZoomDistance: 128,
      CameraMinZoomDistance: 0.5,
      GetMouse: nat("GetMouse", () => [raton]),
      GetRankInGroup: nat("GetRankInGroup", () => [0]),
      GetRoleInGroup: nat("GetRoleInGroup", () => [B("Guest")]),
      IsInGroup: nat("IsInGroup", () => [false]),
      IsFriendsWith: nat("IsFriendsWith", () => [false]),
      HasAppearanceLoaded: nat("HasAppearanceLoaded", () => [true]),
      LoadCharacter: nat("LoadCharacter", () => []),
      GetNetworkPing: nat("GetNetworkPing", () => [0.05]),
      GetFriendsOnline: nat("GetFriendsOnline", () => [tb()])
    };
    jugador.ponerPadre(jugadores);
    jugadores.metodos = {
      LocalPlayer: jugador,
      MaxPlayers: 20,
      RespawnTime: 5,
      GetPlayers: nat("GetPlayers", () => [tb([jugador])]),
      GetChildren: nat("GetChildren", () => [tb([jugador])]),
      GetPlayerFromCharacter: nat("GetPlayerFromCharacter", (s, c) => [c === personaje ? jugador : undefined]),
      GetPlayerByUserId: nat("GetPlayerByUserId", (s, id) => [id === 1 ? jugador : undefined]),
      GetUserThumbnailAsync: nat("GetUserThumbnailAsync", () => [B("rbxthumb://type=AvatarHeadShot&id=1&w=150&h=150"), true]),
      GetNameFromUserIdAsync: nat("GetNameFromUserIdAsync", () => [B("Jugador")]),
      GetUserIdFromNameAsync: nat("GetUserIdFromNameAsync", () => [1]),
      GetFriendsAsync: nat("GetFriendsAsync", () => [new Generico("FriendPages", { GetCurrentPage: nat("GetCurrentPage", () => [tb()]), IsFinished: true })]),
      GetHumanoidDescriptionFromUserId: nat("GetHumanoidDescriptionFromUserId", () => [instancia("HumanoidDescription")])
    };
    let posRaton = new Vector2(pantalla.w / 2, pantalla.h / 2);
    raton.campos = {
      X: pantalla.w / 2,
      Y: pantalla.h / 2,
      ViewSizeX: pantalla.w,
      ViewSizeY: pantalla.h,
      Hit: new CFrame(0, 0, 0),
      Target: undefined,
      Icon: "",
      UnitRay: new Generico("Ray", { Origin: new Vector3(0, 0, 0), Direction: new Vector3(0, 0, -1) }),
      Button1Down: new Senal("Button1Down"),
      Button1Up: new Senal("Button1Up"),
      Button2Down: new Senal("Button2Down"),
      Button2Up: new Senal("Button2Up"),
      Move: new Senal("Move"),
      KeyDown: new Senal("KeyDown"),
      KeyUp: new Senal("KeyUp"),
      WheelForward: new Senal("WheelForward"),
      WheelBackward: new Senal("WheelBackward"),
      Idle: new Senal("Idle")
    };

    const uis = servicio("UserInputService");
    const teclasAbajo = new Set();
    uis.metodos = {
      TouchEnabled: Boolean(op.tactil),
      KeyboardEnabled: !op.tactil,
      MouseEnabled: !op.tactil,
      GamepadEnabled: false,
      AccelerometerEnabled: false,
      GyroscopeEnabled: false,
      VREnabled: false,
      MouseIconEnabled: true,
      MouseBehavior: E("MouseBehavior", "Default"),
      MouseDeltaSensitivity: 1,
      OnScreenKeyboardVisible: false,
      GetMouseLocation: nat("GetMouseLocation", () => [new Vector2(posRaton.x, posRaton.y)]),
      GetMouseDelta: nat("GetMouseDelta", () => [new Vector2(0, 0)]),
      IsKeyDown: nat("IsKeyDown", (s, k) => [teclasAbajo.has(enumNombre(k, ""))]),
      IsMouseButtonPressed: nat("IsMouseButtonPressed", () => [botonAbajo]),
      GetKeysPressed: nat("GetKeysPressed", () => [tb()]),
      GetFocusedTextBox: nat("GetFocusedTextBox", () => [enfocado || undefined]),
      GetLastInputType: nat("GetLastInputType", () => [E("UserInputType", op.tactil ? "Touch" : "MouseMovement")]),
      GetStringForKeyCode: nat("GetStringForKeyCode", (s, k) => [B(enumNombre(k, ""))]),
      GetPlatform: nat("GetPlatform", () => [E("Platform", op.tactil ? "IOS" : "Windows")]),
      GetGamepadConnected: nat("GetGamepadConnected", () => [false]),
      GetConnectedGamepads: nat("GetConnectedGamepads", () => [tb()]),
      GetNavigationGamepads: nat("GetNavigationGamepads", () => [tb()]),
      GetDeviceAcceleration: nat("GetDeviceAcceleration", () => [undefined])
    };
    let enfocado = null;
    let botonAbajo = false;

    const rs = servicio("RunService");
    rs.metodos = {
      IsClient: nat("IsClient", () => [true]),
      IsServer: nat("IsServer", () => [false]),
      IsStudio: nat("IsStudio", () => [false]),
      IsRunning: nat("IsRunning", () => [true]),
      IsRunMode: nat("IsRunMode", () => [false]),
      IsEdit: nat("IsEdit", () => [false]),
      BindToRenderStep: nat("BindToRenderStep", (s, n, p, f) => {
        let c = new Conexion(rs.senal("RenderStepped"), f);
        c.nombre = D(n);
        rs.senal("RenderStepped").lista.push(c);
        return [];
      }),
      UnbindFromRenderStep: nat("UnbindFromRenderStep", (s, n) => {
        let sen = rs.senal("RenderStepped");
        sen.lista = sen.lista.filter((c) => c.nombre !== D(n));
        return [];
      })
    };

    const ts = servicio("TweenService");
    ts.metodos = {
      Create: nat("Create", (s, obj, info, metas) => [crearTween(obj, info, metas)]),
      GetValue: nat("GetValue", (s, a, est, dir) => [facilitar(enumNombre(est, "Quad"), enumNombre(dir, "Out"), a)]),
      SmoothDamp: nat("SmoothDamp", (s, a, b) => [b, 0])
    };

    const http = servicio("HttpService");
    function aJson(v, prof) {
      if (prof > 60) err("Cannot convert recursive tables");
      if (v === undefined) return null;
      if (typeof v === "string") return D(v);
      if (typeof v === "number" || typeof v === "boolean") return v;
      if (v instanceof LuaTabla) {
        let n = v.len();
        let tieneHash = v.h !== null && v.h.size > 0;
        if (n > 0 && !tieneHash) return v.a.slice(0, n).map((x) => aJson(x, prof + 1));
        let o = {};
        if (n > 0) v.a.forEach((x, k) => (o[k + 1] = aJson(x, prof + 1)));
        if (v.h) for (let [k, x] of v.h) o[typeof k === "string" ? D(k) : R.numStr(k)] = aJson(x, prof + 1);
        return o;
      }
      if (v && v.rbxStr) return v.rbxStr();
      return null;
    }
    function deJson(v) {
      if (v === null || v === undefined) return undefined;
      if (typeof v === "string") return B(v);
      if (typeof v === "number" || typeof v === "boolean") return v;
      if (Array.isArray(v)) return tb(v.map(deJson));
      let t = tb();
      for (let k of Object.keys(v)) t.set(B(k), deJson(v[k]));
      return t;
    }
    R.aJson = aJson;
    R.deJson = deJson;
    function guid(llaves) {
      let s = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
        let r = (Math.random() * 16) | 0;
        return (c === "x" ? r : (r & 3) | 8).toString(16);
      }).toUpperCase();
      return llaves === false ? s : "{" + s + "}";
    }
    http.metodos = {
      HttpEnabled: true,
      JSONEncode: nat("JSONEncode", (s, v) => [B(JSON.stringify(aJson(v, 0)))]),
      JSONDecode: nat("JSONDecode", (s, txt) => {
        try {
          return [deJson(JSON.parse(D(txt)))];
        } catch (e) {
          err("Can't parse JSON");
        }
      }),
      GenerateGUID: nat("GenerateGUID", (s, l) => [B(guid(l))]),
      UrlEncode: nat("UrlEncode", (s, t) => [B(encodeURIComponent(D(t)))]),
      GetAsync: natG("GetAsync", function* (s, url) {
        return [yield* httpGet(url)];
      }),
      PostAsync: natG("PostAsync", function* (s, url, cuerpo) {
        let r = yield* peticion(url, "POST", cuerpo);
        return [r.cuerpo];
      }),
      RequestAsync: natG("RequestAsync", function* (s, opts) {
        let r = yield* peticion(opts.get("Url"), D(opts.get("Method") || "GET"), opts.get("Body"));
        return [tb([], [["Success", r.ok], ["StatusCode", r.estado], ["StatusMessage", B(r.ok ? "OK" : "Error")], ["Body", r.cuerpo], ["Headers", tb()]])];
      })
    };

    const textoServ = servicio("TextService");
    textoServ.metodos = {
      GetTextSize: nat("GetTextSize", (s, txt, tam, fuente, marco) => {
        let r = medirBloque(D(txt || ""), fuenteCss(fuente), tam || 14, marco ? marco.x : Infinity, true, 1);
        return [new Vector2(Math.ceil(r.w), Math.ceil(r.h))];
      }),
      FilterStringAsync: nat("FilterStringAsync", (s, txt) => [new Generico("TextFilterResult", { GetNonChatStringForBroadcastAsync: nat("x", () => [txt]), GetChatForUserAsync: nat("x", () => [txt]) })])
    };

    function notificacion(cfg) {
      if (!(cfg instanceof LuaTabla)) return;
      let g = (k) => cfg.get(B(k));
      toast({ estilo: "roblox", titulo: D(R.tostrPlano(g("Title") ?? "")), texto: D(R.tostrPlano(g("Text") ?? "")), icono: g("Icon") ? D(String(g("Icon"))) : "", dur: g("Duration") || 5, botones: [g("Button1"), g("Button2")].filter(Boolean).map((x) => D(String(x))) });
    }
    starterGui.metodos = {
      SetCore: nat("SetCore", (s, n, v) => {
        if (D(n) === "SendNotification") notificacion(v);
        return [];
      }),
      GetCore: nat("GetCore", () => [undefined]),
      SetCoreGuiEnabled: nat("SetCoreGuiEnabled", () => []),
      GetCoreGuiEnabled: nat("GetCoreGuiEnabled", () => [true])
    };

    servicio("GuiService").metodos = {
      GetGuiInset: nat("GetGuiInset", () => [new Vector2(0, INSET), new Vector2(0, 0)]),
      MenuIsOpen: false,
      SelectedObject: undefined,
      IsTenFootInterface: nat("IsTenFootInterface", () => [false]),
      TopbarInset: new Generico("Rect", { Min: new Vector2(0, 0), Max: new Vector2(pantalla.w, INSET), Height: INSET, Width: pantalla.w })
    };
    servicio("MarketplaceService").metodos = {
      GetProductInfo: nat("GetProductInfo", () => [tb([], [["Name", B(op.nombreJuego || "Mi juego")], ["Description", B("")], ["Creator", tb([], [["Name", B("Creador")]])], ["IconImageAssetId", 0]])]),
      UserOwnsGamePassAsync: nat("UserOwnsGamePassAsync", () => [false]),
      PlayerOwnsAsset: nat("PlayerOwnsAsset", () => [false]),
      PromptPurchase: nat("PromptPurchase", () => []),
      PromptGamePassPurchase: nat("PromptGamePassPurchase", () => [])
    };
    servicio("TeleportService").metodos = {
      Teleport: nat("Teleport", () => {
        toast({ estilo: "roblox", titulo: "Teleport", texto: "El script intentó teletransportarte a otro lugar.", dur: 4 });
        return [];
      }),
      TeleportToPlaceInstance: nat("TeleportToPlaceInstance", () => {
        toast({ estilo: "roblox", titulo: "Teleport", texto: "El script intentó unirse a otro servidor.", dur: 4 });
        return [];
      })
    };
    servicio("Debris").metodos = {
      AddItem: nat("AddItem", (s, obj, t) => {
        let tt = typeof t === "number" ? t : 10;
        setTimeout(() => {
          if (obj instanceof Inst) obj.destruir();
        }, tt * 1000);
        return [];
      })
    };
    servicio("ContextActionService").metodos = {
      BindAction: nat("BindAction", () => []),
      UnbindAction: nat("UnbindAction", () => []),
      BindActionAtPriority: nat("BindActionAtPriority", () => [])
    };
    servicio("RbxAnalyticsService").metodos = { GetClientId: nat("GetClientId", () => [B(guid(false))]) };
    servicio("LocalizationService").metodos = { RobloxLocaleId: B("es-mx"), SystemLocaleId: B("es-mx"), GetCountryRegionForPlayerAsync: nat("x", () => [B("MX")]) };
    servicio("CollectionService").metodos = { GetTagged: nat("GetTagged", () => [tb()]), HasTag: nat("HasTag", () => [false]), AddTag: nat("AddTag", () => []), GetInstanceAddedSignal: nat("x", () => [new Senal("TagAdded")]), GetInstanceRemovedSignal: nat("x", () => [new Senal("TagRemoved")]) };
    servicio("Stats").metodos = { GetTotalMemoryUsageMb: nat("x", () => [512]), Network: new Generico("NetworkStats", { ServerStatsItem: new Generico("Stats", {}) }) };
    servicio("VirtualInputManager").metodos = { SendKeyEvent: nat("x", () => []), SendMouseButtonEvent: nat("x", () => []), SendMouseMoveEvent: nat("x", () => []) };
    servicio("VirtualUser").metodos = { CaptureController: nat("x", () => []), ClickButton1: nat("x", () => []), ClickButton2: nat("x", () => []), Button1Down: nat("x", () => []), Button1Up: nat("x", () => []) };
    servicio("LogService").metodos = { GetLogHistory: nat("x", () => [tb()]) };
    servicio("PathfindingService").metodos = { CreatePath: nat("x", () => [instancia("Path")]) };
    servicio("BadgeService").metodos = { UserHasBadgeAsync: nat("x", () => [false]) };
    servicio("GroupService").metodos = { GetGroupInfoAsync: nat("x", () => [tb()]) };
    servicio("SocialService").metodos = { CanSendGameInviteAsync: nat("x", () => [false]), PromptGameInvite: nat("x", () => []) };
    servicio("PolicyService").metodos = { GetPolicyInfoForPlayerAsync: nat("x", () => [tb()]) };
    servicio("ProximityPromptService");
    servicio("PhysicsService");
    servicio("SoundService");
    servicio("InsertService").metodos = { LoadAsset: nat("x", () => err("InsertService no funciona en la vista previa")) };

    juego.metodos = {
      PlaceId: op.placeId || 0,
      GameId: op.placeId || 0,
      JobId: B(guid(false).toLowerCase()),
      PlaceVersion: 1,
      CreatorId: 1,
      CreatorType: E("CreatorType", "User"),
      Workspace: espacio,
      workspace: espacio,
      Players: jugadores,
      Lighting: servicios.get("Lighting"),
      CoreGui: coreGui,
      StarterGui: starterGui,
      ReplicatedStorage: servicios.get("ReplicatedStorage"),
      Loaded: new Senal("Loaded"),
      GetService: nat("GetService", (s, n) => {
        let nombre = D(String(n || ""));
        if (!/^[A-Za-z]+$/.test(nombre)) err("'" + nombre + "' is not a valid Service name");
        return [servicio(nombre)];
      }),
      FindService: nat("FindService", (s, n) => [servicios.get(D(n))]),
      IsLoaded: nat("IsLoaded", () => [true]),
      HttpGet: natG("HttpGet", function* (s, url) {
        return [yield* httpGet(url)];
      }),
      HttpGetAsync: natG("HttpGetAsync", function* (s, url) {
        return [yield* httpGet(url)];
      }),
      HttpPost: natG("HttpPost", function* (s, url, cuerpo) {
        return [(yield* peticion(url, "POST", cuerpo)).cuerpo];
      }),
      GetObjects: nat("GetObjects", () => err("game:GetObjects no funciona en la vista previa")),
      BindToClose: nat("BindToClose", () => []),
      Shutdown: nat("Shutdown", () => [])
    };
    juego.metodos.GetService = juego.metodos.GetService;
    juego.metodos.getService = juego.metodos.GetService;
    juego.metodos.service = juego.metodos.GetService;

    const LIBS = [
      { re: /sirius\.menu\/rayfield|rayfield/i, lib: "rayfield" },
      { re: /orion/i, lib: "orion" },
      { re: /kavo/i, lib: "kavo" },
      { re: /fluent.*(savemanager|interfacemanager)|addons\/(savemanager|interfacemanager)/i, lib: "addon" },
      { re: /(linoria|obsidian).*(thememanager|savemanager)|(thememanager|savemanager)/i, lib: "addon" },
      { re: /fluent/i, lib: "fluent" },
      { re: /obsidian/i, lib: "obsidian" },
      { re: /linoria/i, lib: "linoria" },
      { re: /windui|wind-ui|footagesus/i, lib: "windui" }
    ];
    const MARCA = "--LGPREVIEW:";
    const redCache = new Map();

    function* httpGet(url) {
      let u = D(String(url || ""));
      for (let l of LIBS) if (l.re.test(u)) return B(MARCA + l.lib);
      if (op.interceptar) {
        let r = op.interceptar(u);
        if (r !== undefined) return B(r);
      }
      let r = yield* peticion(url, "GET");
      if (!r.ok) {
        if (r.estado === 0) err("HttpGet falló: " + r.cuerpoTexto);
        err("HTTP " + r.estado);
      }
      return r.cuerpo;
    }

    function* peticion(url, metodoH, cuerpo) {
      let u = D(String(url || ""));
      if (!/^https?:\/\//i.test(u)) err("Invalid URL: " + u);
      if (op.interceptar) {
        let r = op.interceptar(u, metodoH, cuerpo);
        if (r !== undefined) return { ok: true, estado: 200, cuerpo: B(r) };
      }
      if (metodoH === "GET" && redCache.has(u)) return redCache.get(u);
      log("info", "Descargando " + u);
      let p = fetch(u, { method: metodoH, body: metodoH === "GET" ? undefined : cuerpo === undefined ? undefined : D(String(cuerpo)), credentials: "omit" })
        .then((resp) => resp.arrayBuffer().then((buf) => {
          let b = new Uint8Array(buf);
          let partes = [];
          for (let i = 0; i < b.length; i += 8192) partes.push(String.fromCharCode.apply(null, b.subarray(i, i + 8192)));
          return [{ ok: resp.ok, estado: resp.status, cuerpo: partes.join("") }];
        }))
        .catch(() => [{ ok: false, estado: 0, cuerpo: "", cuerpoTexto: "El sitio no permite descargas desde el navegador (CORS). En Roblox sí funcionaría." }]);
      let r = (yield new Promesa(p))[0];
      if (metodoH === "GET" && r.ok) redCache.set(u, r);
      return r;
    }

    R.ganchoCarga = function (src) {
      if (src.startsWith(MARCA)) {
        let lib = src.slice(MARCA.length);
        return nat("lib_" + lib, () => [crearLibreria(lib)]);
      }
      return null;
    };

    const archivos = new Map();
    const carpetas = new Set();
    const genv = tb();
    const S = (n, v) => G.set(B(n), v);
    const fS = (n, f) => S(n, nat(n, f));
    const fSG = (n, g) => S(n, natG(n, g));

    S("game", juego);
    S("Game", juego);
    S("workspace", espacio);
    S("Workspace", espacio);
    S("Enum", Enum);
    S("script", (() => {
      let s = instancia("LocalScript", "LocalScript");
      s.ponerPadre(jugador.hijo(B("PlayerScripts")));
      return s;
    })());
    S("shared", tb());
    S("plugin", undefined);

    function constructor(nombre, campos) {
      let t = tb();
      for (let [k, v] of Object.entries(campos)) t.set(B(k), typeof v === "function" ? nat(k, v) : v);
      S(nombre, t);
      return t;
    }
    constructor("Instance", {
      new: (clase, padre) => {
        let c = D(String(clase || ""));
        if (!/^[A-Za-z0-9]+$/.test(c) || ["DataModel", "Player", "Players", "Workspace", "CoreGui"].includes(c)) err('Unable to create an Instance of type "' + c + '"');
        let i = instancia(c);
        if (padre !== undefined) i.ponerPadre(padre);
        return [i];
      },
      fromExisting: (o) => [o instanceof Inst ? o.clonar() : undefined]
    });
    constructor("UDim", { new: (s, o) => [new UDim(s, o)] });
    constructor("UDim2", {
      new: (a, b, c, d) => {
        if (a instanceof UDim) return [new UDim2(a.S, a.O, b ? b.S : 0, b ? b.O : 0)];
        return [new UDim2(a, b, c, d)];
      },
      fromScale: (x, y) => [new UDim2(x, 0, y, 0)],
      fromOffset: (x, y) => [new UDim2(0, x, 0, y)]
    });
    constructor("Vector2", { new: (x, y) => [new Vector2(x, y)], zero: new Vector2(0, 0), one: new Vector2(1, 1), xAxis: new Vector2(1, 0), yAxis: new Vector2(0, 1) });
    constructor("Vector3", { new: (x, y, z) => [new Vector3(x, y, z)], zero: new Vector3(0, 0, 0), one: new Vector3(1, 1, 1), xAxis: new Vector3(1, 0, 0), yAxis: new Vector3(0, 1, 0), zAxis: new Vector3(0, 0, 1), FromNormalId: () => [new Vector3(0, 1, 0)] });
    constructor("CFrame", {
      new: (x, y, z) => [x instanceof Vector3 ? new CFrame(x.x, x.y, x.z) : new CFrame(x, y, z)],
      Angles: () => [new CFrame(0, 0, 0)],
      fromEulerAnglesXYZ: () => [new CFrame(0, 0, 0)],
      fromOrientation: () => [new CFrame(0, 0, 0)],
      lookAt: (a) => [a instanceof Vector3 ? new CFrame(a.x, a.y, a.z) : new CFrame(0, 0, 0)],
      fromAxisAngle: () => [new CFrame(0, 0, 0)],
      identity: new CFrame(0, 0, 0)
    });
    constructor("Color3", {
      new: (r, g, b) => [new Color3(r, g, b)],
      fromRGB: (r, g, b) => [new Color3((r || 0) / 255, (g || 0) / 255, (b || 0) / 255)],
      fromHSV: (h, s, v) => [deHSV(h || 0, s || 0, v || 0)],
      fromHex: (h) => {
        let x = D(String(h || "")).replace("#", "");
        if (x.length === 3) x = x.split("").map((c) => c + c).join("");
        if (!/^[0-9a-fA-F]{6}$/.test(x)) err("Unable to convert characters to hex value");
        return [new Color3(parseInt(x.slice(0, 2), 16) / 255, parseInt(x.slice(2, 4), 16) / 255, parseInt(x.slice(4, 6), 16) / 255)];
      },
      toHSV: (c) => aHSV(c)
    });
    constructor("ColorSequence", {
      new: (a, b) => {
        if (a instanceof Color3) return [new Secuencia("ColorSequence", [{ t: 0, v: a }, { t: 1, v: b instanceof Color3 ? b : a }])];
        if (a instanceof LuaTabla) return [new Secuencia("ColorSequence", a.a.filter(Boolean).map((p) => ({ t: p.t, v: p.v })))];
        err("Invalid ColorSequence");
      }
    });
    constructor("ColorSequenceKeypoint", { new: (t, c) => [new Punto("ColorSequenceKeypoint", t, c)] });
    constructor("NumberSequence", {
      new: (a, b) => {
        if (typeof a === "number") return [new Secuencia("NumberSequence", [{ t: 0, v: a }, { t: 1, v: typeof b === "number" ? b : a }])];
        if (a instanceof LuaTabla) return [new Secuencia("NumberSequence", a.a.filter(Boolean).map((p) => ({ t: p.t, v: p.v })))];
        err("Invalid NumberSequence");
      }
    });
    constructor("NumberSequenceKeypoint", { new: (t, v) => [new Punto("NumberSequenceKeypoint", t, v)] });
    constructor("NumberRange", { new: (a, b) => [new Secuencia("NumberRange", [a, b === undefined ? a : b])] });
    constructor("Rect", { new: (a, b, c, d) => [new Generico("Rect", { Min: a instanceof Vector2 ? a : new Vector2(a, b), Max: a instanceof Vector2 ? b : new Vector2(c, d) })] });
    constructor("TweenInfo", {
      new: (t, est, dir, rep, rev, ret) =>
        [new Generico("TweenInfo", { Time: typeof t === "number" ? t : 1, EasingStyle: est || E("EasingStyle", "Quad"), EasingDirection: dir || E("EasingDirection", "Out"), RepeatCount: rep || 0, Reverses: Boolean(rev), DelayTime: ret || 0 })]
    });
    constructor("Font", {
      new: (familia, peso, estilo) => [new Generico("Font", { Family: familia, Weight: peso || E("FontWeight", "Regular"), Style: estilo || E("FontStyle", "Normal"), Bold: false })],
      fromEnum: (f) => [new Generico("Font", { Family: B("rbxasset://fonts/families/" + enumNombre(f, "SourceSans") + ".json"), Weight: E("FontWeight", "Regular"), Style: E("FontStyle", "Normal"), enumFuente: f })],
      fromName: (n, peso) => [new Generico("Font", { Family: B("rbxasset://fonts/families/" + D(n) + ".json"), Weight: peso || E("FontWeight", "Regular"), Style: E("FontStyle", "Normal") })],
      fromId: () => [new Generico("Font", { Family: B("rbxasset://fonts/families/SourceSansPro.json"), Weight: E("FontWeight", "Regular"), Style: E("FontStyle", "Normal") })]
    });
    const COLORES_BRICK = { White: [242, 243, 243], Black: [27, 42, 53], "Bright red": [196, 40, 28], "Bright blue": [13, 105, 172], "Bright green": [75, 151, 75], "Bright yellow": [245, 205, 48], "Really red": [255, 0, 0], "Really blue": [0, 0, 255], "Lime green": [0, 255, 0], "Medium stone grey": [163, 162, 165], "Institutional white": [248, 248, 248], "Really black": [17, 17, 17], "New Yeller": [255, 255, 0], Cyan: [4, 175, 236], Magenta: [170, 0, 170], "Hot pink": [255, 102, 204], "Deep orange": [255, 176, 0] };
    constructor("BrickColor", {
      new: (n) => {
        let nombre = typeof n === "string" ? D(n) : "Medium stone grey";
        let c = COLORES_BRICK[nombre] || [163, 162, 165];
        return [new Generico("BrickColor", { Name: B(nombre), Color: C3(c[0], c[1], c[2]), r: c[0] / 255, g: c[1] / 255, b: c[2] / 255 })];
      },
      random: () => [new Generico("BrickColor", { Name: B("White"), Color: C3(242, 243, 243) })],
      White: () => [new Generico("BrickColor", { Name: B("White"), Color: C3(242, 243, 243) })],
      Black: () => [new Generico("BrickColor", { Name: B("Black"), Color: C3(27, 42, 53) })],
      Red: () => [new Generico("BrickColor", { Name: B("Bright red"), Color: C3(196, 40, 28) })]
    });
    constructor("Random", {
      new: () => {
        let r = new Generico("Random", {});
        r.campos.NextNumber = nat("NextNumber", (s, a, b) => [a === undefined ? Math.random() : a + Math.random() * (b - a)]);
        r.campos.NextInteger = nat("NextInteger", (s, a, b) => [Math.floor(a + Math.random() * (b - a + 1))]);
        r.campos.NextUnitVector = nat("NextUnitVector", () => [new Vector3(0, 1, 0)]);
        r.campos.Shuffle = nat("Shuffle", () => []);
        r.campos.Clone = nat("Clone", (s) => [s]);
        return [r];
      }
    });
    constructor("DateTime", {
      now: () => [fechaObj(Date.now())],
      fromUnixTimestamp: (t) => [fechaObj(t * 1000)],
      fromUnixTimestampMillis: (t) => [fechaObj(t)],
      fromIsoDate: (s) => [fechaObj(Date.parse(D(s)) || 0)]
    });
    function fechaObj(ms) {
      return new Generico("DateTime", {
        UnixTimestamp: Math.floor(ms / 1000),
        UnixTimestampMillis: ms,
        ToIsoDate: nat("ToIsoDate", () => [B(new Date(ms).toISOString())]),
        FormatLocalTime: nat("FormatLocalTime", (s, f) => [B(new Date(ms).toLocaleString())]),
        FormatUniversalTime: nat("FormatUniversalTime", () => [B(new Date(ms).toUTCString())]),
        ToLocalTime: nat("ToLocalTime", () => {
          let d = new Date(ms);
          return [tb([], [["Year", d.getFullYear()], ["Month", d.getMonth() + 1], ["Day", d.getDate()], ["Hour", d.getHours()], ["Minute", d.getMinutes()], ["Second", d.getSeconds()], ["Millisecond", d.getMilliseconds()]])];
        })
      });
    }
    constructor("Ray", { new: (o, d) => [new Generico("Ray", { Origin: o, Direction: d, Unit: new Generico("Ray", { Origin: o, Direction: d }) })] });
    constructor("Region3", { new: () => [new Generico("Region3", {})] });
    constructor("PhysicalProperties", { new: () => [new Generico("PhysicalProperties", {})] });
    constructor("RaycastParams", { new: () => [new Generico("RaycastParams", { FilterDescendantsInstances: tb(), FilterType: E("RaycastFilterType", "Exclude"), IgnoreWater: false })] });
    constructor("OverlapParams", { new: () => [new Generico("OverlapParams", { FilterDescendantsInstances: tb() })] });
    constructor("SharedTable", { new: () => [tb()] });
    S("vector", G.get(B("Vector3")));

    const TK = tb();
    S("task", TK);
    TK.set(B("wait"), natG("wait", function* (t) {
      let ini = ahoraMs();
      yield new Esperar(typeof t === "number" ? t : 0);
      return [(ahoraMs() - ini) / 1000];
    }));
    TK.set(B("spawn"), natG("spawn", function* (f, ...args) {
      let co = f instanceof Hilo ? f : new Hilo(f);
      if (!(f instanceof Hilo) && !(f instanceof LuaFuncion)) err("invalid argument #1 to 'spawn' (function or thread expected)");
      let r = yield* R.resume(co, args);
      if (r[0] === false) reportarError(r[1]);
      return [co];
    }));
    TK.set(B("defer"), nat("defer", (f, ...args) => {
      let co = f instanceof Hilo ? f : new Hilo(f);
      hilosPendientes.push({ co, args });
      return [co];
    }));
    TK.set(B("delay"), nat("delay", (t, f, ...args) => {
      let co = f instanceof Hilo ? f : new Hilo(f);
      programarHilo(co, new Esperar(typeof t === "number" ? t : 0), args);
      return [co];
    }));
    TK.set(B("cancel"), nat("cancel", (co) => {
      if (co instanceof Hilo) {
        if (co.esperando) co.esperando.cancelar();
        co.estado = "dead";
      }
      return [];
    }));
    TK.set(B("synchronize"), nat("synchronize", () => []));
    TK.set(B("desynchronize"), nat("desynchronize", () => []));
    fSG("wait", function* (t) {
      let ini = ahoraMs();
      yield new Esperar(Math.max(typeof t === "number" ? t : 0, 0.03));
      let d = (ahoraMs() - ini) / 1000;
      return [d, (ahoraMs() - inicio) / 1000];
    });
    S("Wait", G.get(B("wait")));
    fS("spawn", (f) => {
      let co = new Hilo(f);
      programarHilo(co, new Esperar(0.03), []);
      return [];
    });
    S("Spawn", G.get(B("spawn")));
    fS("delay", (t, f) => {
      let co = new Hilo(f);
      programarHilo(co, new Esperar(typeof t === "number" ? t : 0), []);
      return [];
    });
    S("Delay", G.get(B("delay")));
    fS("tick", () => [Date.now() / 1000]);
    fS("time", () => [(ahoraMs() - inicio) / 1000]);
    fS("elapsedTime", () => [(ahoraMs() - inicio) / 1000]);
    fS("settings", () => [new Generico("GlobalSettings", { GetFFlag: nat("x", () => [false]) })]);
    fS("UserSettings", () => [new Generico("UserSettings", { GetService: nat("GetService", () => [new Generico("UserGameSettings", { SavedQualityLevel: E("SavedQualitySetting", "Automatic"), MasterVolume: 1 })]) })]);
    fS("version", () => [B("0.700.0.7000000")]);
    fS("printidentity", () => {
      log("print", "Current identity is 8");
      return [];
    });
    fS("stats", () => [servicio("Stats")]);
    S("ypcall", G.get(B("pcall")));

    S("_G", G);
    fS("getgenv", () => [genv]);
    fS("getrenv", () => [G]);
    fS("getsenv", () => [tb()]);
    fS("getreg", () => [tb()]);
    fS("getgc", () => [tb()]);
    fS("getinstances", () => [tb(juego.descendientes([]))]);
    fS("getnilinstances", () => [tb()]);
    fS("getscripts", () => [tb()]);
    fS("getloadedmodules", () => [tb()]);
    fS("getrunningscripts", () => [tb()]);
    fS("getconnections", () => [tb()]);
    fS("firesignal", () => []);
    fS("fireclickdetector", () => []);
    fS("firetouchinterest", () => []);
    fS("fireproximityprompt", () => []);
    fS("gethui", () => [ocultoHui]);
    fS("get_hidden_gui", () => [ocultoHui]);
    fS("identifyexecutor", () => [B("LoadstringGenerator Preview"), B("1.0")]);
    fS("getexecutorname", () => [B("LoadstringGenerator Preview")]);
    fS("checkcaller", () => [true]);
    fS("newcclosure", (f) => [f]);
    fS("clonefunction", (f) => [f]);
    fS("hookfunction", (f) => [f]);
    fS("replaceclosure", (f) => [f]);
    fS("hookmetamethod", () => [nat("original", () => [])]);
    fS("getrawmetatable", (o) => [R.metatabla(o) || tb()]);
    fS("setrawmetatable", (o, mt) => {
      if (o instanceof LuaTabla) o.mt = mt;
      return [o];
    });
    fS("setreadonly", () => []);
    fS("make_writeable", () => []);
    fS("make_readonly", () => []);
    fS("isreadonly", () => [false]);
    fS("islclosure", (f) => [f instanceof LuaFuncion && f.nat === 0]);
    fS("iscclosure", (f) => [f instanceof LuaFuncion && f.nat !== 0]);
    fS("isexecutorclosure", () => [true]);
    fS("getnamecallmethod", () => [B("")]);
    fS("setnamecallmethod", () => []);
    fS("getcallingscript", () => [undefined]);
    fS("cloneref", (o) => [o]);
    fS("compareinstances", (a, b) => [a === b]);
    fS("gethiddenproperty", (o, k) => [o instanceof Inst ? o.p[D(k)] : undefined, false]);
    fS("sethiddenproperty", () => [false]);
    fS("setscriptable", () => [false]);
    fS("isscriptable", () => [true]);
    fS("setfpscap", () => []);
    fS("getfpscap", () => [60]);
    fS("isrbxactive", () => [true]);
    fS("iswindowactive", () => [true]);
    fS("mouse1click", () => []);
    fS("mouse1press", () => []);
    fS("mouse1release", () => []);
    fS("mouse2click", () => []);
    fS("mousemoverel", () => []);
    fS("mousemoveabs", () => []);
    fS("keypress", () => []);
    fS("keyrelease", () => []);
    fS("queue_on_teleport", () => []);
    fS("queueonteleport", () => []);
    fS("getcustomasset", (p) => [B("rbxasset://custom/" + D(String(p || "")))]);
    fS("getsynasset", (p) => [B("rbxasset://custom/" + D(String(p || "")))]);
    fS("lz4compress", (s) => [s]);
    fS("lz4decompress", (s) => [s]);
    fS("protect_gui", () => []);
    fS("decompile", () => [B("-- decompile no disponible en la vista previa")]);
    fS("getthreadidentity", () => [8]);
    fS("setthreadidentity", () => []);
    fS("getidentity", () => [8]);
    fS("setidentity", () => []);
    fS("crypt_base64encode", (s) => [B(btoa(String(s)))]);
    const portapapeles = (t) => {
      let txt = D(R.tostrPlano(t));
      enviar({ tipo: "portapapeles", texto: txt });
      toast({ estilo: "sistema", titulo: op.idioma === "en" ? "Copied to clipboard" : "Copiado al portapapeles", texto: txt, dur: 4 });
      return [];
    };
    fS("setclipboard", portapapeles);
    fS("toclipboard", portapapeles);
    fS("setrbxclipboard", portapapeles);
    fS("readfile", (p) => {
      let k = D(String(p));
      if (!archivos.has(k)) err("file does not exist");
      return [archivos.get(k)];
    });
    fS("writefile", (p, c) => {
      archivos.set(D(String(p)), typeof c === "string" ? c : R.tostrPlano(c));
      return [];
    });
    fS("appendfile", (p, c) => {
      let k = D(String(p));
      archivos.set(k, (archivos.get(k) || "") + String(c));
      return [];
    });
    fS("isfile", (p) => [archivos.has(D(String(p)))]);
    fS("isfolder", (p) => [carpetas.has(D(String(p)))]);
    fS("makefolder", (p) => {
      carpetas.add(D(String(p)));
      return [];
    });
    fS("delfolder", (p) => {
      carpetas.delete(D(String(p)));
      return [];
    });
    fS("delfile", (p) => {
      archivos.delete(D(String(p)));
      return [];
    });
    fS("listfiles", (p) => {
      let pre = D(String(p || "")).replace(/\/$/, "") + "/";
      return [tb(Array.from(archivos.keys()).concat(Array.from(carpetas)).filter((k) => k.startsWith(pre)).map(B))];
    });
    fS("loadfile", (p) => {
      let k = D(String(p));
      if (!archivos.has(k)) return [undefined, B("file does not exist")];
      return [R.compilarFuente(archivos.get(k), k)];
    });
    fS("dofile", () => err("dofile no disponible"));
    const fPeticion = natG("request", function* (opts) {
      if (!(opts instanceof LuaTabla)) err("request expects a table");
      let r = yield* peticion(opts.get(B("Url")), D(String(opts.get(B("Method")) || "GET")).toUpperCase(), opts.get(B("Body")));
      return [tb([], [["Success", r.ok], ["StatusCode", r.estado], ["StatusMessage", B(r.ok ? "OK" : "Error")], ["Body", r.cuerpo], ["Headers", tb()], ["Cookies", tb()]])];
    });
    S("request", fPeticion);
    S("http_request", fPeticion);
    S("syn", tb([], [["request", fPeticion], ["protect_gui", nat("protect_gui", () => [])], ["unprotect_gui", nat("x", () => [])], ["queue_on_teleport", nat("x", () => [])], ["set_thread_identity", nat("x", () => [])]]));
    S("http", tb([], [["request", fPeticion]]));
    S("fluxus", tb([], [["request", fPeticion]]));
    S("crypt", tb([], [
      ["base64encode", nat("b", (s) => [B(btoa(String(s)))])],
      ["base64decode", nat("b", (s) => [atob(String(s))])],
      ["base64_encode", nat("b", (s) => [B(btoa(String(s)))])],
      ["base64_decode", nat("b", (s) => [atob(String(s))])],
      ["generatekey", nat("g", () => [B(btoa(guid(false)))])],
      ["hash", nat("h", (s) => [B(String(s).length.toString(16))])]
    ]));
    S("base64", G.get(B("crypt")));
    const objsDibujo = [];
    S("Drawing", tb([], [
      ["new", nat("new", (t) => {
        let o = new Generico("Drawing", { Visible: false, Color: C3(255, 255, 255), Transparency: 1, Thickness: 1, Filled: false, Text: B(""), Size: 14, Center: false, Outline: false, Position: new Vector2(0, 0), From: new Vector2(0, 0), To: new Vector2(0, 0), Radius: 10, ZIndex: 1, Font: 0 });
        o.campos.Remove = nat("Remove", () => []);
        o.campos.Destroy = nat("Destroy", () => []);
        objsDibujo.push(o);
        return [o];
      })],
      ["Fonts", tb([], [["UI", 0], ["System", 1], ["Plex", 2], ["Monospace", 3]])],
      ["clear", nat("clear", () => [])]
    ]));
    fS("cleardrawcache", () => []);
    fS("isrenderobj", () => [false]);
    fS("getrenderproperty", () => [undefined]);
    fS("setrenderproperty", () => []);

    for (let [k, v] of [["Toggles", tb()], ["Options", tb()]]) genv.set(B(k), v);
    G.mt = tb([], [["__index", genv]]);

    function reportarError(v) {
      let txt = D(R.tostrPlano(v));
      log("error", txt);
    }
    R.reportarError = reportarError;

    function programarHilo(co, marca, args) {
      if (marca instanceof Esperar) {
        let seg = Math.max(0, Number(marca.seg) || 0);
        let item = { co, despertar: ahoraMs() + seg * 1000, args };
        dormidos.push(item);
        co.esperando = {
          cancelar() {
            item.cancelado = true;
          }
        };
      } else if (marca instanceof Promesa) {
        let item = { cancelado: false };
        co.esperando = {
          cancelar() {
            item.cancelado = true;
          }
        };
        marca.p.then((valor) => {
          if (item.cancelado || detenido) return;
          co.esperando = null;
          hilosPendientes.push({ co, args: valor || [] });
          despertar();
        });
      }
    }
    R.planificador = (co, marca) => programarHilo(co, marca, null);

    const PORCION = 40000;
    const MAX_PORCIONES = 600;
    let enCurso = [];
    let relojBucle = null;
    let ultimoCuadro = 0;
    let ultimoEnvio = 0;

    function correrHilo(co, args) {
      let tarea = { co, it: R.resume(co, args || []), porciones: 0 };
      enCurso.push(tarea);
    }

    function pasoTarea(tarea, limiteMs) {
      let fin = Date.now() + limiteMs;
      while (true) {
        R.lim = R.p + PORCION;
        let r;
        try {
          r = tarea.it.next();
        } catch (e) {
          if (e instanceof R.Detener) {
            detenido = e.message !== "kick" ? true : detenido;
            if (e.message === "kick") pararTodo();
            return true;
          }
          log("error", "Error interno de la vista previa: " + (e && e.message));
          return true;
        }
        if (r.done) {
          if (r.value && r.value[0] === false) reportarError(r.value[1]);
          return true;
        }
        tarea.porciones++;
        if (tarea.porciones > MAX_PORCIONES) {
          try {
            tarea.it.return();
          } catch (e) {}
          tarea.co.estado = "dead";
          log("error", "Script timeout: exhausted allowed execution time (un ciclo sin task.wait() trabó el script)");
          return true;
        }
        if (Date.now() > fin) return false;
      }
    }

    function despertar() {
      if (relojBucle === null && !detenido) relojBucle = setTimeout(bucle, 0);
    }

    function pararTodo() {
      detenido = true;
      for (let t of enCurso) {
        try {
          t.it.return();
        } catch (e) {}
      }
      enCurso = [];
      hilosPendientes.length = 0;
      dormidos.length = 0;
      tweens.clear();
      sucio = true;
      enviarEstado(true);
    }

    function bucle() {
      relojBucle = null;
      if (detenido) return;
      let inicioCuadro = Date.now();
      let ahora = ahoraMs();
      for (let i = dormidos.length - 1; i >= 0; i--) {
        let d = dormidos[i];
        if (d.cancelado) {
          dormidos.splice(i, 1);
          continue;
        }
        if (d.despertar <= ahora) {
          dormidos.splice(i, 1);
          d.co.esperando = null;
          if (d.co.estado === "suspended") hilosPendientes.push({ co: d.co, args: d.args || [(ahora - d.despertar) / 1000 + 0.0001] });
        }
      }
      if (ahora - ultimoCuadro >= 16) {
        let dt = Math.min(0.1, (ahora - (ultimoCuadro || ahora)) / 1000) || 1 / 60;
        ultimoCuadro = ahora;
        avanzarTweens();
        for (let n of ["RenderStepped", "Heartbeat", "PreRender", "PostSimulation", "PreSimulation"]) if (rs.tieneSenal(n)) rs.senal(n).disparar([dt]);
        if (rs.tieneSenal("Stepped")) rs.senal("Stepped").disparar([(ahora - inicio) / 1000, dt]);
        espacio.metodos.DistributedGameTime = (ahora - inicio) / 1000;
      }
      while (hilosPendientes.length && Date.now() - inicioCuadro < 12) {
        let h = hilosPendientes.shift();
        if (h.co.estado === "dead") continue;
        correrHilo(h.co, h.args);
        while (enCurso.length && Date.now() - inicioCuadro < 12) {
          if (pasoTarea(enCurso[0], 12)) enCurso.shift();
          else break;
        }
      }
      while (enCurso.length && Date.now() - inicioCuadro < 12) {
        if (pasoTarea(enCurso[0], 12)) enCurso.shift();
        else break;
      }
      if (sucio && Date.now() - ultimoEnvio > 40) enviarEstado();
      if (detenido) return;
      let hayTrabajo = enCurso.length || hilosPendientes.length;
      let animando = tweens.size || rs.tieneSenal("RenderStepped") || rs.tieneSenal("Heartbeat") || rs.tieneSenal("Stepped") || rs.tieneSenal("PreRender");
      let espera = hayTrabajo ? 0 : animando ? 16 : sucio ? 40 : null;
      if (espera === null && dormidos.length) {
        let prox = Math.min(...dormidos.map((d) => d.despertar));
        espera = Math.max(1, Math.min(1000, prox - ahoraMs()));
      }
      if (toasts.length) {
        let prox = Math.min(...toasts.map((t) => t.hasta));
        espera = Math.min(espera === null ? 1000 : espera, Math.max(50, prox - Date.now()));
      }
      if (espera !== null) relojBucle = setTimeout(bucle, espera);
    }

    function fuenteCss(f) {
      let n = enumNombre(f, "SourceSans");
      if (f && f.campos && f.campos.Family) {
        let fam = D(String(f.campos.Family));
        let m = fam.match(/families\/([A-Za-z]+)/);
        n = m ? m[1] : "SourceSans";
        let peso = enumNombre(f.campos.Weight, "Regular");
        let pesoN = { Thin: 100, ExtraLight: 200, Light: 300, Regular: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtraBold: 800, Heavy: 900 }[peso] || 400;
        let base = familiaCss(n);
        return { fam: base.fam, peso: pesoN, cursiva: enumNombre(f.campos.Style, "Normal") === "Italic" };
      }
      return familiaCss(n);
    }
    function familiaCss(n) {
      const sans = '"Source Sans 3", "Source Sans Pro", Arial, sans-serif';
      const gotham = 'Montserrat, "Gotham", "Segoe UI", Arial, sans-serif';
      const builder = '"Montserrat", "Builder Sans", "Segoe UI", Arial, sans-serif';
      let mapa = {
        Legacy: [sans, 400], SourceSans: [sans, 400], SourceSansPro: [sans, 400], SourceSansBold: [sans, 700], SourceSansSemibold: [sans, 600], SourceSansLight: [sans, 300], SourceSansItalic: [sans, 400, true],
        Gotham: [gotham, 400], GothamMedium: [gotham, 500], GothamSemibold: [gotham, 600], GothamBold: [gotham, 700], GothamBlack: [gotham, 900], GothamSSm: [gotham, 400],
        BuilderSans: [builder, 400], BuilderSansMedium: [builder, 500], BuilderSansBold: [builder, 700], BuilderSansExtraBold: [builder, 800],
        Arial: ["Arimo, Arial, sans-serif", 400], ArialBold: ["Arimo, Arial, sans-serif", 700], Arimo: ["Arimo, Arial, sans-serif", 400], ArimoBold: ["Arimo, Arial, sans-serif", 700],
        Roboto: ["Roboto, Arial, sans-serif", 400], RobotoCondensed: ['"Roboto Condensed", Roboto, sans-serif', 400], RobotoMono: ['"Roboto Mono", monospace', 400], Code: ['"Roboto Mono", Consolas, monospace', 400],
        Ubuntu: ["Ubuntu, Arial, sans-serif", 400], FredokaOne: ['"Fredoka", "Fredoka One", Arial, sans-serif', 600], Nunito: ["Nunito, Arial, sans-serif", 400], Oswald: ["Oswald, Arial, sans-serif", 400],
        Bangers: ["Bangers, Impact, sans-serif", 400], Creepster: ["Creepster, Impact, sans-serif", 400], LuckiestGuy: ['"Luckiest Guy", Impact, sans-serif', 400], PermanentMarker: ['"Permanent Marker", cursive', 400],
        Merriweather: ["Merriweather, Georgia, serif", 400], Garamond: ['"EB Garamond", Garamond, serif', 400], Bodoni: ["Georgia, serif", 400], Antique: ["Georgia, serif", 400], Fantasy: ["fantasy", 400],
        SciFi: ["Michroma, Arial, sans-serif", 400], Michroma: ["Michroma, Arial, sans-serif", 400], Arcade: ['"Press Start 2P", monospace', 400], Highway: ["Arial Narrow, Arial, sans-serif", 400], Cartoon: ['"Comic Sans MS", "Fredoka", sans-serif', 400],
        TitilliumWeb: ['"Titillium Web", Arial, sans-serif', 400], Jura: ["Jura, Arial, sans-serif", 400], JosefinSans: ['"Josefin Sans", Arial, sans-serif', 400], Kalam: ["Kalam, cursive", 400], IndieFlower: ['"Indie Flower", cursive', 400], PatrickHand: ['"Patrick Hand", cursive', 400], AmaticSC: ['"Amatic SC", cursive', 700], SpecialElite: ['"Special Elite", monospace', 400], DenkOne: ['"Denk One", sans-serif', 400], Fondamento: ["Fondamento, serif", 400], GrenzeGotisch: ['"Grenze Gotisch", serif', 400], Sarpanch: ["Sarpanch, sans-serif", 600]
      };
      let m = mapa[n] || [sans, 400];
      return { fam: m[0], peso: m[1], cursiva: Boolean(m[2]) };
    }
    function fuenteDe(inst) {
      if (inst.p.FontFace && inst.p.FontFace.campos) return fuenteCss(inst.p.FontFace);
      return fuenteCss(inst.p.Font);
    }

    function medirBloque(txt, fuente, tam, anchoMax, envolver, altoLinea) {
      let lineas = txt.split("\n");
      let ancho = 0;
      let n = 0;
      for (let l of lineas) {
        if (!envolver || !isFinite(anchoMax)) {
          ancho = Math.max(ancho, medirTexto(l, fuente, tam).w);
          n++;
          continue;
        }
        let palabras = l.split(/(\s+)/);
        let actual = "";
        let lineasL = 0;
        for (let p of palabras) {
          let prueba = actual + p;
          if (actual && medirTexto(prueba.trimEnd(), fuente, tam).w > anchoMax + 0.5 && p.trim()) {
            ancho = Math.max(ancho, medirTexto(actual.trimEnd(), fuente, tam).w);
            lineasL++;
            actual = p.trimStart();
          } else actual = prueba;
        }
        ancho = Math.max(ancho, medirTexto(actual.trimEnd(), fuente, tam).w);
        n += lineasL + 1;
      }
      return { w: ancho, h: n * tam * (altoLinea || 1), lineas: n };
    }

    function textoPlano(inst) {
      let t = D(inst.p.Text || "");
      if (inst.p.RichText) t = t.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
      return t;
    }

    function rect(u, P, k) {
      return u ? u.S * P + u.O * k : 0;
    }

    function hijoDe(inst, clase) {
      for (let h of inst.hijos) if (h.clase === clase) return h;
      return null;
    }

    function calcularLayout() {
      if (!layoutSucio) return;
      layoutSucio = false;
      for (let gui of raicesGui()) {
        let ig = gui.p.IgnoreGuiInset;
        let P = { x: 0, y: ig ? 0 : INSET, w: pantalla.w, h: pantalla.h - (ig ? 0 : INSET) };
        gui.L = { ax: P.x, ay: P.y, w: P.w, h: P.h };
        hijosLayout(gui, P, 1);
      }
    }

    function raicesGui() {
      let lista = [];
      const juntar = (cont) => {
        for (let h of cont.hijos) {
          if (h.clase === "ScreenGui" && !h.interno) lista.push(h);
          else if (h.clase === "Folder" || h === robloxGui) juntar(h);
        }
      };
      juntar(playerGui);
      juntar(coreGui);
      return lista;
    }

    function hijosGui(inst) {
      return inst.hijos.filter((h) => esGui(h.clase));
    }

    function tamano(h, P, k) {
      let s = h.p.Size;
      let ref = h.p.SizeConstraint ? h.p.SizeConstraint.nombre : "RelativeXY";
      let pw = ref === "RelativeYY" ? P.h : P.w;
      let ph = ref === "RelativeXX" ? P.w : P.h;
      let escala = hijoDe(h, "UIScale");
      let f = escala ? Number(escala.p.Scale) || 0 : 1;
      let w = rect(s.X, pw, k) * f;
      let hh = rect(s.Y, ph, k) * f;
      let ar = hijoDe(h, "UIAspectRatioConstraint");
      if (ar) {
        let r = Number(ar.p.AspectRatio) || 1;
        if (ar.p.AspectType.nombre === "ScaleWithParentSize") {
          if (ar.p.DominantAxis.nombre === "Height") w = hh * r;
          else hh = w / r;
        } else {
          if (w / Math.max(hh, 0.0001) > r) w = hh * r;
          else hh = w / r;
        }
      }
      let sc = hijoDe(h, "UISizeConstraint");
      if (sc) {
        w = Math.min(Math.max(w, sc.p.MinSize.x * k), sc.p.MaxSize.x * k);
        hh = Math.min(Math.max(hh, sc.p.MinSize.y * k), sc.p.MaxSize.y * k);
      }
      return { w: Math.max(0, w), h: Math.max(0, hh), f };
    }

    function hijosLayout(padre, P, k) {
      let hijos = hijosGui(padre).filter((h) => h.p.Visible !== false);
      let lista = hijoDe(padre, "UIListLayout");
      let grid = hijoDe(padre, "UIGridLayout");
      let pagina = hijoDe(padre, "UIPageLayout");
      for (let h of hijosGui(padre)) if (h.p.Visible === false) h.L = null;
      if (lista || grid || pagina) {
        let lay = lista || grid || pagina;
        let porNombre = lay.p.SortOrder && lay.p.SortOrder.nombre === "Name";
        hijos = hijos.map((h, i) => ({ h, i })).sort((a, b) => (porNombre ? (D(a.h.p.Name) < D(b.h.p.Name) ? -1 : D(a.h.p.Name) > D(b.h.p.Name) ? 1 : a.i - b.i) : a.h.p.LayoutOrder - b.h.p.LayoutOrder || a.i - b.i)).map((x) => x.h);
      }
      if (pagina) {
        let idx = pagina.paginaIdx || 0;
        let actual = pagina.p.CurrentPage instanceof Inst ? pagina.p.CurrentPage : hijos[Math.min(idx, hijos.length - 1)];
        let res = { w: 0, h: 0 };
        for (let h of hijos) {
          if (h !== actual) {
            h.L = null;
            continue;
          }
          let t = tamano(h, P, k);
          colocar(h, P.x, P.y, t, k);
        }
        padre.L.contenido = { w: P.w, h: P.h };
        return res;
      }
      if (lista) {
        let vertical = lista.p.FillDirection.nombre !== "Horizontal";
        let pad = rect(lista.p.Padding, vertical ? P.h : P.w, k);
        let tams = hijos.map((h) => tamanoAuto(h, P, k));
        let total = tams.reduce((s, t) => s + (vertical ? t.h : t.w), 0) + pad * Math.max(0, hijos.length - 1);
        let maxCruz = tams.reduce((m, t) => Math.max(m, vertical ? t.w : t.h), 0);
        let ha = lista.p.HorizontalAlignment.nombre;
        let va = lista.p.VerticalAlignment.nombre;
        let cursor = vertical ? (va === "Center" ? P.y + (P.h - total) / 2 : va === "Bottom" ? P.y + P.h - total : P.y) : ha === "Center" ? P.x + (P.w - total) / 2 : ha === "Right" ? P.x + P.w - total : P.x;
        hijos.forEach((h, i) => {
          let t = tams[i];
          let x, y;
          if (vertical) {
            x = ha === "Center" ? P.x + (P.w - t.w) / 2 : ha === "Right" ? P.x + P.w - t.w : P.x;
            y = cursor;
            cursor += t.h + pad;
          } else {
            y = va === "Center" ? P.y + (P.h - t.h) / 2 : va === "Bottom" ? P.y + P.h - t.h : P.y;
            x = cursor;
            cursor += t.w + pad;
          }
          colocar(h, x, y, t, k);
        });
        let c = vertical ? { w: maxCruz, h: total } : { w: total, h: maxCruz };
        padre.L.contenido = c;
        return c;
      }
      if (grid) {
        let cw = rect(grid.p.CellSize.X, P.w, k);
        let ch = rect(grid.p.CellSize.Y, P.h, k);
        let px = rect(grid.p.CellPadding.X, P.w, k);
        let py = rect(grid.p.CellPadding.Y, P.h, k);
        let horizontal = grid.p.FillDirection.nombre !== "Vertical";
        let max = grid.p.FillDirectionMaxCells || 0;
        let porFila = horizontal ? Math.max(1, Math.floor((P.w + px) / Math.max(1, cw + px))) : Math.max(1, Math.floor((P.h + py) / Math.max(1, ch + py)));
        if (max > 0) porFila = Math.min(porFila, max);
        let n = hijos.length;
        let filas = Math.ceil(n / porFila);
        let anchoT = horizontal ? Math.min(n, porFila) * cw + Math.max(0, Math.min(n, porFila) - 1) * px : filas * cw + Math.max(0, filas - 1) * px;
        let altoT = horizontal ? filas * ch + Math.max(0, filas - 1) * py : Math.min(n, porFila) * ch + Math.max(0, Math.min(n, porFila) - 1) * py;
        let ha = grid.p.HorizontalAlignment.nombre;
        let va = grid.p.VerticalAlignment.nombre;
        let x0 = ha === "Center" ? P.x + (P.w - anchoT) / 2 : ha === "Right" ? P.x + P.w - anchoT : P.x;
        let y0 = va === "Center" ? P.y + (P.h - altoT) / 2 : va === "Bottom" ? P.y + P.h - altoT : P.y;
        hijos.forEach((h, i) => {
          let a = i % porFila;
          let b = Math.floor(i / porFila);
          let col = horizontal ? a : b;
          let fila = horizontal ? b : a;
          let escala = hijoDe(h, "UIScale");
          let f = escala ? Number(escala.p.Scale) || 0 : 1;
          colocar(h, x0 + col * (cw + px), y0 + fila * (ch + py), { w: cw * f, h: ch * f, f }, k);
        });
        padre.L.contenido = { w: anchoT, h: altoT };
        return padre.L.contenido;
      }
      let maxX = 0;
      let maxY = 0;
      for (let h of hijos) {
        let t = tamanoAuto(h, P, k);
        let pos = h.p.Position;
        let ap = h.p.AnchorPoint;
        let x = P.x + rect(pos.X, P.w, k) - ap.x * t.w;
        let y = P.y + rect(pos.Y, P.h, k) - ap.y * t.h;
        colocar(h, x, y, t, k);
        if (h.p.Size.X.S === 0) maxX = Math.max(maxX, x - P.x + t.w);
        if (h.p.Size.Y.S === 0) maxY = Math.max(maxY, y - P.y + t.h);
      }
      padre.L.contenido = { w: maxX, h: maxY };
      return padre.L.contenido;
    }

    function tamanoAuto(h, P, k) {
      let t = tamano(h, P, k);
      let auto = h.p.AutomaticSize ? h.p.AutomaticSize.nombre : "None";
      if (auto === "None") return t;
      let ax = auto === "X" || auto === "XY";
      let ay = auto === "Y" || auto === "XY";
      let kk = k * t.f;
      let pad = hijoDe(h, "UIPadding");
      let pl = pad ? rect(pad.p.PaddingLeft, t.w, kk) : 0;
      let pr = pad ? rect(pad.p.PaddingRight, t.w, kk) : 0;
      let pt = pad ? rect(pad.p.PaddingTop, t.h, kk) : 0;
      let pb = pad ? rect(pad.p.PaddingBottom, t.h, kk) : 0;
      let cw = 0;
      let chh = 0;
      if (esTexto(h.clase)) {
        let txt = textoPlano(h);
        let f = fuenteDe(h);
        let tam = (h.p.TextSize || 14) * kk;
        let m = medirBloque(txt, f, tam, ax ? Infinity : t.w - pl - pr, h.p.TextWrapped, h.p.LineHeight);
        cw = m.w;
        chh = m.h;
      }
      let contenido = medirHijos(h, { x: 0, y: 0, w: Math.max(0, t.w - pl - pr), h: Math.max(0, t.h - pt - pb) }, kk);
      cw = Math.max(cw, contenido.w);
      chh = Math.max(chh, contenido.h);
      let w = ax ? Math.max(t.w, cw + pl + pr) : t.w;
      let hh = ay ? Math.max(t.h, chh + pt + pb) : t.h;
      let sc = hijoDe(h, "UISizeConstraint");
      if (sc) {
        w = Math.min(w, sc.p.MaxSize.x * k);
        hh = Math.min(hh, sc.p.MaxSize.y * k);
      }
      return { w, h: hh, f: t.f };
    }

    function medirHijos(h, P, k) {
      let guardado = h.L;
      h.L = { ax: 0, ay: 0, w: P.w, h: P.h };
      let c = hijosLayout(h, P, k) || { w: 0, h: 0 };
      h.L = guardado;
      return c;
    }

    function colocar(h, x, y, t, k) {
      let kk = k * t.f;
      h.L = { ax: x, ay: y, w: t.w, h: t.h, k: kk };
      let pad = hijoDe(h, "UIPadding");
      let pl = pad ? rect(pad.p.PaddingLeft, t.w, kk) : 0;
      let pr = pad ? rect(pad.p.PaddingRight, t.w, kk) : 0;
      let pt = pad ? rect(pad.p.PaddingTop, t.h, kk) : 0;
      let pb = pad ? rect(pad.p.PaddingBottom, t.h, kk) : 0;
      h.L.pad = { l: pl, r: pr, t: pt, b: pb };
      if (esTexto(h.clase)) {
        let txt = textoPlano(h);
        let f = fuenteDe(h);
        let tam = (h.p.TextSize || 14) * kk;
        let aw = t.w - pl - pr;
        let ah = t.h - pt - pb;
        if (h.p.TextScaled) {
          let lim = hijoDe(h, "UITextSizeConstraint");
          let maxT = lim ? Number(lim.p.MaxTextSize) || 100 : 100;
          let minT = lim ? Number(lim.p.MinTextSize) || 1 : 1;
          let lo = minT;
          let hi = Math.max(minT, Math.min(maxT, Math.max(1, ah)));
          for (let i = 0; i < 12; i++) {
            let mid = (lo + hi) / 2;
            let m = medirBloque(txt, f, mid, aw, true, h.p.LineHeight);
            if (m.w <= aw + 0.5 && m.h <= ah + 0.5) lo = mid;
            else hi = mid;
          }
          tam = Math.floor(lo);
        }
        let m = medirBloque(txt, f, tam, aw, h.p.TextWrapped || h.p.TextScaled, h.p.LineHeight);
        h.L.texto = { w: m.w, h: m.h, tam };
      }
      if (h.clase === "ScrollingFrame") {
        let cs = h.p.CanvasSize;
        let auto = h.p.AutomaticCanvasSize ? h.p.AutomaticCanvasSize.nombre : "None";
        let lw = rect(cs.X, t.w, kk);
        let lh = rect(cs.Y, t.h, kk);
        let interior = { x: x + pl, y: y + pt, w: Math.max(0, lw - pl - pr), h: Math.max(0, lh - pt - pb) };
        let c = hijosLayout(h, interior, kk);
        if (auto !== "None" && c) {
          if (auto === "Y" || auto === "XY") lh = Math.max(lh, c.h + pt + pb + (h.L.contenido && hijoDe(h, "UIListLayout") ? 0 : 0));
          if (auto === "X" || auto === "XY") lw = Math.max(lw, c.w + pl + pr);
          let interior2 = { x: x + pl, y: y + pt, w: Math.max(0, lw - pl - pr), h: Math.max(0, lh - pt - pb) };
          hijosLayout(h, interior2, kk);
        }
        h.L.lienzo = { w: Math.max(lw, 0), h: Math.max(lh, 0) };
        return;
      }
      hijosLayout(h, { x: x + pl, y: y + pt, w: Math.max(0, t.w - pl - pr), h: Math.max(0, t.h - pt - pb) }, kk);
    }

    function color(c, transp) {
      if (!(c instanceof Color3)) return null;
      return c.css(1 - (Number(transp) || 0));
    }

    function serGradiente(g) {
      if (!g || g.p.Enabled === false) return null;
      let col = g.p.Color && g.p.Color.puntos ? g.p.Color.puntos : [];
      let tr = g.p.Transparency && g.p.Transparency.puntos ? g.p.Transparency.puntos : [];
      return {
        c: col.map((p) => [p.t, p.v instanceof Color3 ? [p.v.r, p.v.g, p.v.b] : [1, 1, 1]]),
        t: tr.map((p) => [p.t, Number(p.v) || 0]),
        r: Number(g.p.Rotation) || 0,
        o: g.p.Offset ? [g.p.Offset.x, g.p.Offset.y] : [0, 0]
      };
    }

    function serializar(inst, padreAx, padreAy) {
      let L = inst.L;
      if (!L) return null;
      let p = inst.p;
      let o = {
        id: inst.id,
        c: inst.clase,
        x: Math.round((L.ax - padreAx) * 100) / 100,
        y: Math.round((L.ay - padreAy) * 100) / 100,
        w: Math.round(L.w * 100) / 100,
        h: Math.round(L.h * 100) / 100,
        z: p.ZIndex || 1,
        bg: color(p.BackgroundColor3, p.BackgroundTransparency),
        bt: Number(p.BackgroundTransparency) || 0,
        b: p.BorderSizePixel > 0 && p.BackgroundTransparency < 1 ? { s: p.BorderSizePixel * (L.k || 1), c: color(p.BorderColor3, p.BackgroundTransparency) } : null,
        clip: Boolean(p.ClipsDescendants) || inst.clase === "ScrollingFrame",
        rot: Number(p.Rotation) || 0,
        n: D(p.Name).slice(0, 60)
      };
      let esq = hijoDe(inst, "UICorner");
      if (esq) {
        let r = rect(esq.p.CornerRadius, Math.min(L.w, L.h), L.k || 1);
        o.rad = Math.min(r, Math.min(L.w, L.h) / 2);
      }
      let trazo = inst.hijos.find((h) => h.clase === "UIStroke" && h.p.Enabled !== false);
      if (trazo) {
        let borde = trazo.p.ApplyStrokeMode.nombre === "Border" || !esTexto(inst.clase);
        o.st = { c: color(trazo.p.Color, trazo.p.Transparency), g: (Number(trazo.p.Thickness) || 0) * (L.k || 1), b: borde };
      }
      let grad = serGradiente(hijoDe(inst, "UIGradient"));
      if (grad) o.grad = grad;
      if (inst.clase === "CanvasGroup") o.gt = Number(p.GroupTransparency) || 0;
      if (esTexto(inst.clase)) {
        let f = fuenteDe(inst);
        let txt = D(p.Text || "");
        if (p.MaxVisibleGraphemes >= 0) txt = Array.from(txt).slice(0, p.MaxVisibleGraphemes).join("");
        o.t = {
          s: txt.slice(0, 20000),
          rich: Boolean(p.RichText),
          col: color(p.TextColor3, p.TextTransparency),
          tam: L.texto ? L.texto.tam : (p.TextSize || 14) * (L.k || 1),
          f: f.fam,
          fw: f.peso,
          fi: f.cursiva,
          xa: p.TextXAlignment.nombre,
          ya: p.TextYAlignment.nombre,
          wr: Boolean(p.TextWrapped || p.TextScaled),
          lh: Number(p.LineHeight) || 1,
          trunc: p.TextTruncate && p.TextTruncate.nombre !== "None",
          stroke: p.TextStrokeTransparency < 1 ? color(p.TextStrokeColor3, p.TextStrokeTransparency) : null,
          pad: L.pad
        };
        if (inst.clase === "TextBox") {
          o.t.ph = D(p.PlaceholderText || "");
          o.t.phc = color(p.PlaceholderColor3, 0);
          o.t.ml = Boolean(p.MultiLine);
          o.t.ed = p.TextEditable !== false;
          o.t.foco = enfocado === inst;
        }
      }
      if (esImagen(inst.clase)) {
        o.img = { id: String(D(p.Image || "")).slice(0, 300), col: color(p.ImageColor3, p.ImageTransparency), tr: Number(p.ImageTransparency) || 0, esc: p.ScaleType ? p.ScaleType.nombre : "Stretch" };
      }
      if (esBoton(inst.clase)) {
        o.btn = p.AutoButtonColor !== false ? 1 : 2;
      }
      if (inst.clase === "ScrollingFrame") {
        o.lz = L.lienzo;
        o.cp = [p.CanvasPosition.x, p.CanvasPosition.y];
        o.sb = { g: p.ScrollBarThickness, c: color(p.ScrollBarImageColor3, p.ScrollBarImageTransparency) };
        o.dir = p.ScrollingDirection.nombre;
      }
      if (inst.clase === "ViewportFrame") o.vp = 1;
      if (inst.clase === "VideoFrame") o.vf = 1;
      let ev = [];
      if (inst.senales) for (let k of Object.keys(inst.senales)) if (inst.senales[k].usada) ev.push(k);
      if (ev.length) o.ev = ev;
      if (inst.p.Active) o.act = 1;
      let hijos = [];
      let baseX = inst.clase === "ScrollingFrame" ? L.ax : L.ax;
      let baseY = L.ay;
      for (let h of hijosGui(inst)) {
        if (h.p.Visible === false || !h.L) continue;
        let s = serializar(h, baseX, baseY);
        if (s) hijos.push(s);
      }
      if (hijos.length) o.hi = hijos;
      return o;
    }

    function enviarEstado(forzar) {
      ultimoEnvio = Date.now();
      sucio = false;
      calcularLayout();
      let raices = raicesGui()
        .filter((g) => g.p.Enabled !== false)
        .sort((a, b) => (a.p.DisplayOrder || 0) - (b.p.DisplayOrder || 0))
        .map((g) => {
          let hijos = [];
          for (let h of hijosGui(g)) {
            if (h.p.Visible === false || !h.L) continue;
            let s = serializar(h, 0, 0);
            if (s) hijos.push(s);
          }
          return { id: g.id, n: D(g.p.Name), ig: Boolean(g.p.IgnoreGuiInset), hi: hijos };
        });
      let ahora = Date.now();
      for (let i = toasts.length - 1; i >= 0; i--) if (toasts[i].hasta < ahora) toasts.splice(i, 1);
      enviar({
        tipo: "estado",
        pantalla,
        guis: raices,
        libs: JSON.parse(JSON.stringify(libsVivas().map((l) => l.modelo), (k, v) => (k === "cb" ? undefined : v))),
        toasts: toasts.slice(),
        consola: consola.splice(0),
        patada,
        detenido
      });
    }

    function libsVivas() {
      return libs.filter((l) => !l.destruida);
    }

    const libs = [];
    let sigElem = 1;
    const elementos = new Map();

    function crearLibreria(tipo) {
      if (tipo === "addon") return crearAddon();
      let lib = { tipo, destruida: false, modelo: { id: libs.length + 1, lib: tipo, visible: true, ventanas: [], notifs: [] } };
      libs.push(lib);
      marcar();
      return LIBRERIAS[tipo](lib);
    }

    function crearAddon() {
      return proxySilencioso("Addon");
    }

    function proxySilencioso(nombre) {
      let t = tb();
      let mt = tb();
      let f = nat(nombre, () => [t]);
      mt.set(B("__index"), nat("__index", () => [f]));
      mt.set(B("__call"), nat("__call", () => [t]));
      t.mt = mt;
      return t;
    }

    const cfg = (t, ...claves) => {
      if (!(t instanceof LuaTabla)) return undefined;
      for (let k of claves) {
        let v = t.get(B(k));
        if (v !== undefined) return v;
      }
      return undefined;
    };
    const txt = (v, def) => (v === undefined || v === null ? def || "" : typeof v === "string" ? D(v) : typeof v === "number" ? R.numStr(v) : D(R.tostrPlano(v)));
    const lista = (t) => {
      if (!(t instanceof LuaTabla)) return [];
      let r = [];
      let n = t.len();
      for (let i = 1; i <= n; i++) r.push(txt(t.get(i)));
      return r;
    };
    const colorArr = (c) => (c instanceof Color3 ? [c.r, c.g, c.b] : null);
    const teclaNombre = (v) => (v instanceof EnumItem ? v.nombre : typeof v === "string" ? D(v) : "");

    function nuevoElem(destino, tipo, datos, lib) {
      let e = Object.assign({ id: sigElem++, tipo, visible: true }, datos);
      elementos.set(e.id, { e, lib, oyentes: [] });
      destino.push(e);
      marcar();
      return e;
    }

    function manija(e, extra, lib) {
      let reg = elementos.get(e.id);
      let t = tb();
      reg.manija = t;
      const actualizarCampos = () => {
        for (let k of ["Value", "CurrentValue", "CurrentOption", "CurrentKeybind", "Color", "Values", "Default"]) {
          if (reg.campos && reg.campos.includes(k)) t.set(B(k), valorLua(e, k, lib));
        }
      };
      reg.actualizar = actualizarCampos;
      reg.campos = extra.campos || [];
      const poner = (v, disparar) => {
        aplicarValor(e, v, lib);
        actualizarCampos();
        marcar();
        if (disparar !== false) dispararCambio(e.id, false);
      };
      let metodos = {
        Set: (s, v, v2) => {
          if (e.tipo === "paragraph" && v instanceof LuaTabla) {
            e.titulo = txt(cfg(v, "Title"), e.titulo);
            e.contenido = txt(cfg(v, "Content", "Desc"), e.contenido);
            marcar();
            return [];
          }
          if (e.tipo === "label" || e.tipo === "section" || e.tipo === "button") {
            e.titulo = txt(v);
            marcar();
            return [];
          }
          if (e.tipo === "dropdown" && lib.tipo === "orion") {
            poner(v, true);
            return [];
          }
          poner(v, lib.tipo === "rayfield" || lib.tipo === "orion" || lib.tipo === "windui");
          return [];
        },
        SetValue: (s, v) => {
          poner(v, true);
          return [];
        },
        SetValues: (s, v) => {
          e.opciones = lista(v);
          marcar();
          return [];
        },
        SetValueRGB: (s, v) => {
          poner(v, true);
          return [];
        },
        Select: (s, v) => {
          poner(v, true);
          return [];
        },
        Refresh: (s, v, borrar) => {
          if (e.tipo === "dropdown") {
            let nuevas = v instanceof LuaTabla ? lista(v) : [];
            e.opciones = R.verdadero(borrar) || lib.tipo !== "orion" ? nuevas : e.opciones.concat(nuevas);
          }
          marcar();
          return [];
        },
        UpdateLabel: (s, v) => {
          e.titulo = txt(v);
          marcar();
          return [];
        },
        UpdateButton: (s, v) => {
          e.titulo = txt(v);
          marcar();
          return [];
        },
        UpdateToggle: (s, v, est) => {
          if (v !== undefined) e.titulo = txt(v);
          if (est !== undefined) e.valor = R.verdadero(est);
          marcar();
          return [];
        },
        UpdateSection: (s, v) => {
          e.titulo = txt(v);
          marcar();
          return [];
        },
        UpdateDropdown: (s, v) => {
          e.opciones = lista(v);
          marcar();
          return [];
        },
        SetText: (s, v) => {
          e.titulo = txt(v);
          marcar();
          return [];
        },
        SetTitle: (s, v) => {
          e.titulo = txt(v);
          marcar();
          return [];
        },
        SetDesc: (s, v) => {
          e.desc = txt(v);
          marcar();
          return [];
        },
        SetContent: (s, v) => {
          e.contenido = txt(v);
          marcar();
          return [];
        },
        SetMax: (s, v) => {
          e.max = Number(v) || e.max;
          marcar();
          return [];
        },
        SetMin: (s, v) => {
          e.min = Number(v) || 0;
          marcar();
          return [];
        },
        OnChanged: (s, f) => {
          if (f instanceof LuaFuncion) reg.oyentes.push(f);
          return [];
        },
        OnClick: (s, f) => {
          if (f instanceof LuaFuncion) reg.alClic = f;
          return [];
        },
        GetState: () => [Boolean(e.activo)],
        Destroy: () => {
          e.visible = false;
          marcar();
          return [];
        },
        Lock: () => {
          e.bloqueado = true;
          marcar();
          return [];
        },
        Unlock: () => {
          e.bloqueado = false;
          marcar();
          return [];
        },
        SetVisible: (s, v) => {
          e.visible = R.verdadero(v);
          marcar();
          return [];
        },
        SetDisabled: (s, v) => {
          e.bloqueado = R.verdadero(v);
          marcar();
          return [];
        },
        Display: () => [],
        SetupDependencies: () => []
      };
      if (extra.metodos) Object.assign(metodos, extra.metodos);
      for (let [k, f] of Object.entries(metodos)) t.set(B(k), nat(k, f));
      for (let [k, v] of Object.entries(extra.fijos || {})) t.set(B(k), v);
      actualizarCampos();
      let mt = tb();
      let nop = nat("nop", () => [t]);
      mt.set(B("__index"), nat("__index", () => [nop]));
      t.mt = mt;
      return t;
    }

    function valorLua(e, k, lib) {
      switch (e.tipo) {
        case "toggle":
          return Boolean(e.valor);
        case "slider":
          return e.valor;
        case "input":
          return B(e.valor || "");
        case "dropdown":
          if (e.multi) {
            if (lib.tipo === "rayfield" || lib.tipo === "windui") return tb((e.valor || []).map(B));
            let t = tb();
            for (let x of e.valor || []) t.set(B(x), true);
            return t;
          }
          if (lib.tipo === "rayfield" && (k === "CurrentOption" || k === "Value")) return tb(e.valor ? [B(e.valor)] : []);
          return e.valor === undefined || e.valor === null ? undefined : B(e.valor);
        case "colorpicker":
          return e.valor ? new Color3(e.valor[0], e.valor[1], e.valor[2]) : new Color3(1, 1, 1);
        case "keybind":
          return lib.tipo === "rayfield" ? B(e.valor || "") : e.valor ? E("KeyCode", e.valor) : undefined;
      }
      return undefined;
    }

    function aplicarValor(e, v, lib) {
      switch (e.tipo) {
        case "toggle":
          e.valor = R.verdadero(v);
          break;
        case "slider":
          e.valor = Math.min(e.max, Math.max(e.min, Number(v) || 0));
          break;
        case "input":
          e.valor = txt(v);
          break;
        case "dropdown":
          if (e.multi) {
            if (v instanceof LuaTabla) {
              let r = lista(v);
              if (!r.length && v.h) r = Array.from(v.h.entries()).filter(([, x]) => R.verdadero(x)).map(([k]) => D(k));
              e.valor = r;
            } else e.valor = v === undefined ? [] : [txt(v)];
          } else e.valor = v instanceof LuaTabla ? lista(v)[0] : v === undefined ? undefined : txt(v);
          break;
        case "colorpicker":
          e.valor = colorArr(v) || e.valor;
          break;
        case "keybind":
          e.valor = teclaNombre(v);
          break;
        case "label":
        case "paragraph":
        case "section":
          e.titulo = txt(v);
          break;
      }
    }

    function dispararCambio(id, desdeUsuario) {
      let reg = elementos.get(id);
      if (!reg) return;
      let { e, lib } = reg;
      let arg = valorLua(e, "Value", lib);
      if (e.tipo === "dropdown" && lib.tipo === "rayfield") arg = valorLua(e, "CurrentOption", lib);
      if (e.flag && lib.flags) lib.flags.set(B(e.flag), reg.manija || arg);
      if (e.cb instanceof LuaFuncion) lanzar(e.cb, [arg]);
      for (let f of reg.oyentes) lanzar(f, [arg]);
      if (lib.alCambiar) lib.alCambiar(e, arg);
      despertar();
    }

    function notifLib(lib, datos) {
      toast(Object.assign({ estilo: lib.tipo }, datos));
    }

    const LIBRERIAS = {};

    function contenedorMetodos(lib, destino, mapa) {
      let t = tb();
      for (let [nombre, f] of Object.entries(mapa)) t.set(B(nombre), nat(nombre, (s, ...a) => f(destino, ...a)));
      let mt = tb();
      let nop = nat("nop", () => [proxySilencioso("x")]);
      mt.set(B("__index"), nat("__index", () => [nop]));
      t.mt = mt;
      return t;
    }

    LIBRERIAS.rayfield = (lib) => {
      lib.flags = tb();
      let L = tb();
      let ventana = null;
      const tabM = (tab) => ({
        CreateSection: (d, n) => [manija(nuevoElem(d.elementos, "section", { titulo: txt(n) }, lib), {}, lib)],
        CreateDivider: (d) => [manija(nuevoElem(d.elementos, "divider", {}, lib), {}, lib)],
        CreateLabel: (d, n, icono, col) => [manija(nuevoElem(d.elementos, "label", { titulo: txt(n), color: colorArr(col) }, lib), {}, lib)],
        CreateParagraph: (d, c) => [manija(nuevoElem(d.elementos, "paragraph", { titulo: txt(cfg(c, "Title")), contenido: txt(cfg(c, "Content")) }, lib), {}, lib)],
        CreateButton: (d, c) => [manija(nuevoElem(d.elementos, "button", { titulo: txt(cfg(c, "Name")), cb: cfg(c, "Callback") }, lib), {}, lib)],
        CreateToggle: (d, c) => {
          let e = nuevoElem(d.elementos, "toggle", { titulo: txt(cfg(c, "Name")), valor: R.verdadero(cfg(c, "CurrentValue")), cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null }, lib);
          return [manija(e, { campos: ["CurrentValue"] }, lib)];
        },
        CreateSlider: (d, c) => {
          let rango = cfg(c, "Range");
          let min = rango instanceof LuaTabla ? Number(rango.get(1)) || 0 : 0;
          let max = rango instanceof LuaTabla ? Number(rango.get(2)) || 100 : 100;
          let e = nuevoElem(d.elementos, "slider", { titulo: txt(cfg(c, "Name")), min, max, paso: Number(cfg(c, "Increment")) || 1, sufijo: txt(cfg(c, "Suffix")), valor: Number(cfg(c, "CurrentValue")) || min, cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null }, lib);
          return [manija(e, { campos: ["CurrentValue"] }, lib)];
        },
        CreateInput: (d, c) => {
          let e = nuevoElem(d.elementos, "input", { titulo: txt(cfg(c, "Name")), ph: txt(cfg(c, "PlaceholderText")), valor: txt(cfg(c, "CurrentValue")), limpiar: R.verdadero(cfg(c, "RemoveTextAfterFocusLost")), cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null }, lib);
          return [manija(e, { campos: ["CurrentValue"] }, lib)];
        },
        CreateDropdown: (d, c) => {
          let actual = cfg(c, "CurrentOption");
          let multi = R.verdadero(cfg(c, "MultipleOptions"));
          let val = actual instanceof LuaTabla ? lista(actual) : actual !== undefined ? [txt(actual)] : [];
          let e = nuevoElem(d.elementos, "dropdown", { titulo: txt(cfg(c, "Name")), opciones: lista(cfg(c, "Options")), multi, valor: multi ? val : val[0], cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null }, lib);
          return [manija(e, { campos: ["CurrentOption"] }, lib)];
        },
        CreateColorPicker: (d, c) => {
          let e = nuevoElem(d.elementos, "colorpicker", { titulo: txt(cfg(c, "Name")), valor: colorArr(cfg(c, "Color")) || [1, 1, 1], cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null }, lib);
          return [manija(e, { campos: ["Color"] }, lib)];
        },
        CreateKeybind: (d, c) => {
          let e = nuevoElem(d.elementos, "keybind", { titulo: txt(cfg(c, "Name")), valor: teclaNombre(cfg(c, "CurrentKeybind")), cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null, mantener: R.verdadero(cfg(c, "HoldToInteract")) }, lib);
          return [manija(e, { campos: ["CurrentKeybind"] }, lib)];
        }
      });
      L.set(B("Flags"), lib.flags);
      const libM = {
        CreateWindow: (s, c) => {
          let llave = R.verdadero(cfg(c, "KeySystem")) ? cfg(c, "KeySettings") : null;
          ventana = {
            titulo: txt(cfg(c, "Name"), "Rayfield"),
            subtitulo: txt(cfg(c, "LoadingSubtitle")),
            tema: txt(cfg(c, "Theme"), "Default"),
            icono: txt(cfg(c, "Icon")),
            tabs: [],
            llave: llave
              ? { titulo: txt(cfg(llave, "Title"), "Key System"), subtitulo: txt(cfg(llave, "Subtitle")), nota: txt(cfg(llave, "Note")), claves: (cfg(llave, "Key") instanceof LuaTabla ? lista(cfg(llave, "Key")) : [txt(cfg(llave, "Key"))]).filter(Boolean), abierta: true }
              : null
          };
          lib.modelo.ventanas.push(ventana);
          marcar();
          let W = contenedorMetodos(lib, ventana, {
            CreateTab: (v, n, icono) => {
              let tab = { titulo: txt(n), icono: txt(icono), elementos: [] };
              v.tabs.push(tab);
              marcar();
              return [contenedorMetodos(lib, tab, tabM(tab))];
            },
            ModifyTheme: () => []
          });
          return [W];
        },
        Notify: (s, c) => {
          notifLib(lib, { titulo: txt(cfg(c, "Title")), texto: txt(cfg(c, "Content")), dur: Number(cfg(c, "Duration")) || 5 });
          return [];
        },
        Destroy: () => {
          lib.destruida = true;
          marcar();
          return [];
        },
        SetVisibility: (s, v) => {
          lib.modelo.visible = R.verdadero(v);
          marcar();
          return [];
        },
        IsVisible: () => [lib.modelo.visible],
        LoadConfiguration: () => []
      };
      for (let [k, f] of Object.entries(libM)) L.set(B(k), nat(k, f));
      lib.teclaVentana = "K";
      return L;
    };

    LIBRERIAS.orion = (lib) => {
      lib.flags = tb();
      let L = tb();
      const agregar = (d) => ({
        AddSection: (dd, c) => {
          let sec = nuevoElem(dd.elementos, "group", { titulo: txt(cfg(c, "Name")), elementos: [] }, lib);
          return [contenedorMetodos(lib, sec, agregar(sec))];
        },
        AddButton: (dd, c) => [manija(nuevoElem(dd.elementos, "button", { titulo: txt(cfg(c, "Name")), cb: cfg(c, "Callback") }, lib), {}, lib)],
        AddToggle: (dd, c) => [manija(nuevoElem(dd.elementos, "toggle", { titulo: txt(cfg(c, "Name")), valor: R.verdadero(cfg(c, "Default")), cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null, color: colorArr(cfg(c, "Color")) }, lib), { campos: ["Value"] }, lib)],
        AddSlider: (dd, c) => {
          let min = Number(cfg(c, "Min")) || 0;
          let max = Number(cfg(c, "Max")) || 100;
          return [manija(nuevoElem(dd.elementos, "slider", { titulo: txt(cfg(c, "Name")), min, max, paso: Number(cfg(c, "Increment")) || 1, valor: Number(cfg(c, "Default")) || min, sufijo: txt(cfg(c, "ValueName")), cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null, color: colorArr(cfg(c, "Color")) }, lib), { campos: ["Value"] }, lib)];
        },
        AddLabel: (dd, n) => [manija(nuevoElem(dd.elementos, "label", { titulo: txt(n) }, lib), {}, lib)],
        AddParagraph: (dd, a, b) => [manija(nuevoElem(dd.elementos, "paragraph", { titulo: txt(a), contenido: txt(b) }, lib), {}, lib)],
        AddTextbox: (dd, c) => [manija(nuevoElem(dd.elementos, "input", { titulo: txt(cfg(c, "Name")), valor: txt(cfg(c, "Default")), limpiar: R.verdadero(cfg(c, "TextDisappear")), cb: cfg(c, "Callback") }, lib), { campos: ["Value"] }, lib)],
        AddBind: (dd, c) => [manija(nuevoElem(dd.elementos, "keybind", { titulo: txt(cfg(c, "Name")), valor: teclaNombre(cfg(c, "Default")), mantener: R.verdadero(cfg(c, "Hold")), cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null }, lib), { campos: ["Value"] }, lib)],
        AddDropdown: (dd, c) => [manija(nuevoElem(dd.elementos, "dropdown", { titulo: txt(cfg(c, "Name")), opciones: lista(cfg(c, "Options")), valor: cfg(c, "Default") !== undefined ? txt(cfg(c, "Default")) : undefined, cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null }, lib), { campos: ["Value"] }, lib)],
        AddColorpicker: (dd, c) => [manija(nuevoElem(dd.elementos, "colorpicker", { titulo: txt(cfg(c, "Name")), valor: colorArr(cfg(c, "Default")) || [1, 1, 1], cb: cfg(c, "Callback"), flag: txt(cfg(c, "Flag")) || null }, lib), { campos: ["Value"] }, lib)]
      });
      const libM = {
        MakeWindow: (s, c) => {
          let v = { titulo: txt(cfg(c, "Name"), "Orion Library"), tabs: [], intro: R.verdadero(cfg(c, "IntroEnabled")) ? txt(cfg(c, "IntroText"), "Orion Library") : "", jugador: op.nombreJugador || "Jugador", ocultarPremium: R.verdadero(cfg(c, "HidePremium")) };
          lib.modelo.ventanas.push(v);
          marcar();
          return [contenedorMetodos(lib, v, {
            MakeTab: (vv, c2) => {
              let tab = { titulo: txt(cfg(c2, "Name")), icono: txt(cfg(c2, "Icon")), elementos: [] };
              vv.tabs.push(tab);
              marcar();
              return [contenedorMetodos(lib, tab, agregar(tab))];
            }
          })];
        },
        MakeNotification: (s, c) => {
          notifLib(lib, { titulo: txt(cfg(c, "Name")), texto: txt(cfg(c, "Content")), dur: Number(cfg(c, "Time")) || 5 });
          return [];
        },
        Init: () => [],
        Destroy: () => {
          lib.destruida = true;
          marcar();
          return [];
        }
      };
      for (let [k, f] of Object.entries(libM)) L.set(B(k), nat(k, f));
      L.set(B("Flags"), lib.flags);
      lib.teclaVentana = "RightShift";
      return L;
    };

    const TEMAS_KAVO = {
      DarkTheme: [[64, 64, 64], [0, 0, 0], [0, 0, 0], [255, 255, 255], [20, 20, 20]],
      LightTheme: [[150, 150, 150], [255, 255, 255], [200, 200, 200], [0, 0, 0], [224, 224, 224]],
      BloodTheme: [[227, 27, 27], [10, 10, 10], [5, 5, 5], [255, 255, 255], [20, 20, 20]],
      GrapeTheme: [[166, 71, 214], [64, 50, 71], [36, 28, 41], [255, 255, 255], [74, 58, 84]],
      Ocean: [[86, 76, 251], [26, 32, 58], [38, 45, 71], [200, 200, 200], [38, 45, 71]],
      Midnight: [[26, 189, 158], [44, 62, 82], [57, 81, 105], [255, 255, 255], [52, 74, 95]],
      Sentinel: [[230, 35, 69], [32, 32, 32], [24, 24, 24], [119, 209, 138], [24, 24, 24]],
      Synapse: [[46, 48, 43], [13, 15, 12], [36, 38, 35], [152, 99, 53], [24, 24, 24]],
      Serpent: [[0, 166, 58], [31, 41, 43], [22, 29, 31], [255, 255, 255], [22, 29, 31]]
    };

    LIBRERIAS.kavo = (lib) => {
      let L = tb();
      const sec = {
        NewButton: (d, n, info, cb) => [manija(nuevoElem(d.elementos, "button", { titulo: txt(n), info: txt(info), cb }, lib), {}, lib)],
        NewToggle: (d, n, info, cb) => [manija(nuevoElem(d.elementos, "toggle", { titulo: txt(n), info: txt(info), valor: false, cb }, lib), {}, lib)],
        NewSlider: (d, n, info, max, min, cb) => [manija(nuevoElem(d.elementos, "slider", { titulo: txt(n), info: txt(info), min: Number(min) || 0, max: Number(max) || 100, paso: 1, valor: Number(min) || 0, cb }, lib), {}, lib)],
        NewTextBox: (d, n, info, cb) => [manija(nuevoElem(d.elementos, "input", { titulo: txt(n), info: txt(info), ph: txt(info), valor: "", cb }, lib), {}, lib)],
        NewKeybind: (d, n, info, tecla, cb) => [manija(nuevoElem(d.elementos, "keybind", { titulo: txt(n), info: txt(info), valor: teclaNombre(tecla), cb }, lib), {}, lib)],
        NewDropdown: (d, n, info, ops, cb) => [manija(nuevoElem(d.elementos, "dropdown", { titulo: txt(n), info: txt(info), opciones: lista(ops), valor: undefined, cb }, lib), {}, lib)],
        NewColorPicker: (d, n, info, col, cb) => [manija(nuevoElem(d.elementos, "colorpicker", { titulo: txt(n), info: txt(info), valor: colorArr(col) || [1, 1, 1], cb }, lib), {}, lib)],
        NewLabel: (d, n) => [manija(nuevoElem(d.elementos, "label", { titulo: txt(n) }, lib), {}, lib)],
        UpdateSection: (d, n) => {
          d.titulo = txt(n);
          marcar();
          return [];
        }
      };
      L.set(B("CreateLib"), nat("CreateLib", (...a) => {
        if (a[0] === L) a.shift();
        let [titulo, tema] = a;
        let colores = TEMAS_KAVO[txt(tema, "DarkTheme")] || TEMAS_KAVO.DarkTheme;
        if (tema instanceof LuaTabla) {
          let p = ["SchemeColor", "Background", "Header", "TextColor", "ElementColor"].map((k, i) => {
            let c = tema.get(B(k));
            return c instanceof Color3 ? [c.r * 255, c.g * 255, c.b * 255] : TEMAS_KAVO.DarkTheme[i];
          });
          colores = p;
        }
        let v = { titulo: txt(titulo, "Kavo UI"), tabs: [], colores };
        lib.modelo.ventanas.push(v);
        marcar();
        return [contenedorMetodos(lib, v, {
          NewTab: (vv, n) => {
            let tab = { titulo: txt(n), elementos: [] };
            vv.tabs.push(tab);
            marcar();
            return [contenedorMetodos(lib, tab, {
              NewSection: (t, n2) => {
                let s = nuevoElem(t.elementos, "group", { titulo: txt(n2), elementos: [] }, lib);
                return [contenedorMetodos(lib, s, sec)];
              }
            })];
          }
        })];
      }));
      L.set(B("ToggleUI"), nat("ToggleUI", () => {
        lib.modelo.visible = !lib.modelo.visible;
        marcar();
        return [];
      }));
      L.set(B("ChangeColor"), nat("ChangeColor", () => []));
      return L;
    };

    LIBRERIAS.fluent = (lib) => {
      let L = tb();
      let opciones = tb();
      L.set(B("Options"), opciones);
      lib.flags = opciones;
      const conId = (d, id, c, tipo, datos, campos) => {
        let e = nuevoElem(d.elementos, tipo, Object.assign({ titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Description")), cb: cfg(c, "Callback"), flag: txt(id) }, datos), lib);
        let m = manija(e, { campos: campos || ["Value"] }, lib);
        opciones.set(B(txt(id)), m);
        return [m];
      };
      const sec = (destino) => ({
        AddSection: (d, t) => {
          let s = nuevoElem(d.elementos, "group", { titulo: txt(t), elementos: [] }, lib);
          return [contenedorMetodos(lib, s, sec(s))];
        },
        AddParagraph: (d, c) => [manija(nuevoElem(d.elementos, "paragraph", { titulo: txt(cfg(c, "Title")), contenido: txt(cfg(c, "Content")) }, lib), {}, lib)],
        AddButton: (d, c) => [manija(nuevoElem(d.elementos, "button", { titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Description")), cb: cfg(c, "Callback") }, lib), {}, lib)],
        AddToggle: (d, id, c) => conId(d, id, c, "toggle", { valor: R.verdadero(cfg(c, "Default")) }),
        AddSlider: (d, id, c) => {
          let min = Number(cfg(c, "Min")) || 0;
          let max = Number(cfg(c, "Max")) || 100;
          let r = cfg(c, "Rounding");
          return conId(d, id, c, "slider", { min, max, paso: r === undefined ? 1 : Math.pow(10, -Number(r)), valor: Number(cfg(c, "Default")) || min });
        },
        AddDropdown: (d, id, c) => {
          let multi = R.verdadero(cfg(c, "Multi"));
          let def = cfg(c, "Default");
          let ops = lista(cfg(c, "Values"));
          let valor;
          if (multi) valor = def instanceof LuaTabla ? lista(def) : [];
          else valor = typeof def === "number" ? ops[def - 1] : def !== undefined ? txt(def) : undefined;
          return conId(d, id, c, "dropdown", { opciones: ops, multi, valor });
        },
        AddColorpicker: (d, id, c) => conId(d, id, c, "colorpicker", { valor: colorArr(cfg(c, "Default")) || [1, 1, 1] }),
        AddKeybind: (d, id, c) => conId(d, id, c, "keybind", { valor: teclaNombre(cfg(c, "Default")), modo: txt(cfg(c, "Mode"), "Toggle") }),
        AddInput: (d, id, c) => conId(d, id, c, "input", { valor: txt(cfg(c, "Default")), ph: txt(cfg(c, "Placeholder")), numerico: R.verdadero(cfg(c, "Numeric")), alTerminar: R.verdadero(cfg(c, "Finished")) })
      });
      const libM = {
        CreateWindow: (s, c) => {
          let tam = cfg(c, "Size");
          let v = { titulo: txt(cfg(c, "Title"), "Fluent"), subtitulo: txt(cfg(c, "SubTitle")), tabs: [], anchoTabs: Number(cfg(c, "TabWidth")) || 160, w: tam instanceof UDim2 ? tam.X.O : 580, h: tam instanceof UDim2 ? tam.Y.O : 460, tema: txt(cfg(c, "Theme"), "Dark"), acrilico: R.verdadero(cfg(c, "Acrylic")), tabSel: 0, dialogo: null };
          lib.teclaVentana = teclaNombre(cfg(c, "MinimizeKey")) || "LeftControl";
          lib.modelo.ventanas.push(v);
          marcar();
          return [contenedorMetodos(lib, v, {
            AddTab: (vv, c2) => {
              let tab = { titulo: txt(cfg(c2, "Title")), icono: txt(cfg(c2, "Icon")), elementos: [] };
              vv.tabs.push(tab);
              marcar();
              return [contenedorMetodos(lib, tab, sec(tab))];
            },
            SelectTab: (vv, n) => {
              vv.tabSel = Math.max(0, (Number(n) || 1) - 1);
              marcar();
              return [];
            },
            Dialog: (vv, c2) => {
              let botones = cfg(c2, "Buttons");
              let lb = [];
              if (botones instanceof LuaTabla) for (let i = 1; i <= botones.len(); i++) lb.push({ titulo: txt(cfg(botones.get(i), "Title")), cb: cfg(botones.get(i), "Callback") });
              let e = nuevoElem([], "dialog", { titulo: txt(cfg(c2, "Title")), contenido: txt(cfg(c2, "Content")), botones: lb.map((b) => b.titulo) }, lib);
              elementos.get(e.id).botones = lb;
              vv.dialogo = e;
              marcar();
              return [];
            },
            Minimize: (vv) => {
              lib.modelo.visible = !lib.modelo.visible;
              marcar();
              return [];
            }
          })];
        },
        Notify: (s, c) => {
          notifLib(lib, { titulo: txt(cfg(c, "Title")), texto: txt(cfg(c, "Content")), sub: txt(cfg(c, "SubContent")), dur: Number(cfg(c, "Duration")) || 5 });
          return [];
        },
        Destroy: () => {
          lib.destruida = true;
          marcar();
          return [];
        },
        SetTheme: () => [],
        ToggleAcrylic: () => [],
        ToggleTransparency: () => []
      };
      for (let [k, f] of Object.entries(libM)) L.set(B(k), nat(k, f));
      L.set(B("Unloaded"), false);
      L.set(B("Version"), B("1.1.0"));
      return L;
    };

    function linoriaComun(lib, obsidian) {
      let L = tb();
      let toggles = genv.get(B("Toggles"));
      let opciones = genv.get(B("Options"));
      lib.flags = opciones;
      const registrar = (id, m, tipo) => {
        if (tipo === "toggle") toggles.set(B(txt(id)), m);
        else opciones.set(B(txt(id)), m);
      };
      const extras = (e) => ({
        AddColorPicker: (s, id, c) => {
          let sub = nuevoElem(e.extras || (e.extras = []), "colorpicker", { titulo: txt(cfg(c, "Title")), valor: colorArr(cfg(c, "Default")) || [1, 1, 1], cb: cfg(c, "Callback"), flag: txt(id) }, lib);
          let m = manija(sub, { campos: ["Value"] }, lib);
          registrar(id, m, "color");
          return [s];
        },
        AddKeyPicker: (s, id, c) => {
          let sub = nuevoElem(e.extras || (e.extras = []), "keybind", { titulo: txt(cfg(c, "Text")), valor: teclaNombre(cfg(c, "Default")), modo: txt(cfg(c, "Mode"), "Toggle"), cb: cfg(c, "Callback"), flag: txt(id) }, lib);
          let m = manija(sub, { campos: ["Value"] }, lib);
          registrar(id, m, "key");
          return [s];
        },
        AddButton: (s, c, f) => {
          let sub = nuevoElem(e.extras || (e.extras = []), "button", { titulo: c instanceof LuaTabla ? txt(cfg(c, "Text")) : txt(c), cb: c instanceof LuaTabla ? cfg(c, "Func") : f }, lib);
          return [manija(sub, {}, lib)];
        },
        AddTooltip: (s) => [s]
      });
      const grupo = (g) => ({
        AddToggle: (d, id, c) => {
          let e = nuevoElem(d.elementos, "toggle", { titulo: txt(cfg(c, "Text")), valor: R.verdadero(cfg(c, "Default")), cb: cfg(c, "Callback"), flag: txt(id), riesgo: R.verdadero(cfg(c, "Risky")), estilo: obsidian ? "switch" : "check" }, lib);
          let m = manija(e, { campos: ["Value"], metodos: extras(e) }, lib);
          registrar(id, m, "toggle");
          return [m];
        },
        AddCheckbox: (d, id, c) => {
          let e = nuevoElem(d.elementos, "toggle", { titulo: txt(cfg(c, "Text")), valor: R.verdadero(cfg(c, "Default")), cb: cfg(c, "Callback"), flag: txt(id), estilo: "check" }, lib);
          let m = manija(e, { campos: ["Value"], metodos: extras(e) }, lib);
          registrar(id, m, "toggle");
          return [m];
        },
        AddButton: (d, c, f) => {
          let e = nuevoElem(d.elementos, "button", { titulo: c instanceof LuaTabla ? txt(cfg(c, "Text")) : txt(c), cb: c instanceof LuaTabla ? cfg(c, "Func") : f, riesgo: c instanceof LuaTabla && R.verdadero(cfg(c, "Risky")) }, lib);
          return [manija(e, { metodos: extras(e) }, lib)];
        },
        AddLabel: (d, t, wrap) => {
          let e = nuevoElem(d.elementos, "label", { titulo: t instanceof LuaTabla ? txt(cfg(t, "Text")) : txt(t) }, lib);
          return [manija(e, { metodos: extras(e) }, lib)];
        },
        AddDivider: (d) => [manija(nuevoElem(d.elementos, "divider", {}, lib), {}, lib)],
        AddSlider: (d, id, c) => {
          let min = Number(cfg(c, "Min")) || 0;
          let max = Number(cfg(c, "Max")) || 100;
          let r = cfg(c, "Rounding");
          let e = nuevoElem(d.elementos, "slider", { titulo: txt(cfg(c, "Text")), min, max, paso: r === undefined ? 1 : Math.pow(10, -Number(r)), valor: Number(cfg(c, "Default")) || min, sufijo: txt(cfg(c, "Suffix")), cb: cfg(c, "Callback"), flag: txt(id), compacto: R.verdadero(cfg(c, "Compact")) }, lib);
          let m = manija(e, { campos: ["Value"] }, lib);
          registrar(id, m, "slider");
          return [m];
        },
        AddInput: (d, id, c) => {
          let e = nuevoElem(d.elementos, "input", { titulo: txt(cfg(c, "Text")), valor: txt(cfg(c, "Default")), ph: txt(cfg(c, "Placeholder")), cb: cfg(c, "Callback"), flag: txt(id) }, lib);
          let m = manija(e, { campos: ["Value"] }, lib);
          registrar(id, m, "input");
          return [m];
        },
        AddDropdown: (d, id, c) => {
          let multi = R.verdadero(cfg(c, "Multi"));
          let ops = lista(cfg(c, "Values"));
          let def = cfg(c, "Default");
          let valor = multi ? (def instanceof LuaTabla ? lista(def) : []) : typeof def === "number" ? ops[def - 1] : def !== undefined ? txt(def) : undefined;
          let e = nuevoElem(d.elementos, "dropdown", { titulo: txt(cfg(c, "Text")), opciones: ops, multi, valor, cb: cfg(c, "Callback"), flag: txt(id) }, lib);
          let m = manija(e, { campos: ["Value"] }, lib);
          registrar(id, m, "dropdown");
          return [m];
        },
        AddDependencyBox: (d) => {
          let s = nuevoElem(d.elementos, "box", { elementos: [] }, lib);
          return [contenedorMetodos(lib, s, grupo(s))];
        },
        AddViewport: (d) => [proxySilencioso("Viewport")],
        AddImage: (d, id, c) => [manija(nuevoElem(d.elementos, "label", { titulo: "[imagen]" }, lib), {}, lib)]
      });
      const libM = {
        CreateWindow: (s, c) => {
          let tam = cfg(c, "Size");
          let v = { titulo: txt(cfg(c, "Title"), obsidian ? "Obsidian" : "LinoriaLib"), pie: txt(cfg(c, "Footer")), tabs: [], w: tam instanceof UDim2 ? tam.X.O : obsidian ? 720 : 550, h: tam instanceof UDim2 ? tam.Y.O : 600, tabSel: 0 };
          lib.modelo.ventanas.push(v);
          marcar();
          const tabM = (tab) => ({
            AddLeftGroupbox: (t, n) => {
              let g = { titulo: txt(n), elementos: [], lado: "izq" };
              t.grupos.push(g);
              marcar();
              return [contenedorMetodos(lib, g, grupo(g))];
            },
            AddRightGroupbox: (t, n) => {
              let g = { titulo: txt(n), elementos: [], lado: "der" };
              t.grupos.push(g);
              marcar();
              return [contenedorMetodos(lib, g, grupo(g))];
            },
            AddLeftTabbox: (t, n) => {
              let tbx = { titulo: txt(n), pestanas: [], lado: "izq", elementos: [] };
              t.grupos.push(tbx);
              marcar();
              return [contenedorMetodos(lib, tbx, {
                AddTab: (x, n2) => {
                  let g = { titulo: txt(n2), elementos: [] };
                  x.pestanas.push(g);
                  marcar();
                  return [contenedorMetodos(lib, g, grupo(g))];
                }
              })];
            },
            AddRightTabbox: (t, n) => {
              let tbx = { titulo: txt(n), pestanas: [], lado: "der", elementos: [] };
              t.grupos.push(tbx);
              marcar();
              return [contenedorMetodos(lib, tbx, {
                AddTab: (x, n2) => {
                  let g = { titulo: txt(n2), elementos: [] };
                  x.pestanas.push(g);
                  marcar();
                  return [contenedorMetodos(lib, g, grupo(g))];
                }
              })];
            },
            UpdateWarningBox: () => []
          });
          return [contenedorMetodos(lib, v, {
            AddTab: (vv, n, icono) => {
              let tab = { titulo: txt(n), icono: txt(icono), grupos: [] };
              vv.tabs.push(tab);
              marcar();
              return [contenedorMetodos(lib, tab, tabM(tab))];
            },
            AddKeyTab: (vv, n) => {
              let tab = { titulo: txt(n), grupos: [] };
              vv.tabs.push(tab);
              marcar();
              return [contenedorMetodos(lib, tab, tabM(tab))];
            }
          })];
        },
        Notify: (s, t, dur) => {
          let texto = t instanceof LuaTabla ? txt(cfg(t, "Description", "Title")) : txt(t);
          let titulo = t instanceof LuaTabla ? txt(cfg(t, "Title")) : "";
          notifLib(lib, { titulo, texto, dur: Number(t instanceof LuaTabla ? cfg(t, "Time") : dur) || 5 });
          return [];
        },
        SetWatermark: (s, t) => {
          lib.modelo.marca = txt(t);
          marcar();
          return [];
        },
        SetWatermarkVisibility: (s, v) => {
          lib.modelo.marcaVisible = R.verdadero(v);
          marcar();
          return [];
        },
        OnUnload: () => [],
        Unload: () => {
          lib.destruida = true;
          marcar();
          return [];
        },
        Toggle: () => {
          lib.modelo.visible = !lib.modelo.visible;
          marcar();
          return [];
        },
        SetFont: () => [],
        SetDPIScale: () => [],
        GiveSignal: () => []
      };
      for (let [k, f] of Object.entries(libM)) L.set(B(k), nat(k, f));
      L.set(B("KeybindFrame"), new Generico("Frame", { Visible: false }));
      L.set(B("Toggles"), toggles);
      L.set(B("Options"), opciones);
      L.set(B("Unloaded"), false);
      L.set(B("ForceCheckbox"), false);
      lib.teclaVentana = "RightControl";
      return L;
    }
    LIBRERIAS.linoria = (lib) => linoriaComun(lib, false);
    LIBRERIAS.obsidian = (lib) => linoriaComun(lib, true);

    LIBRERIAS.windui = (lib) => {
      let L = tb();
      const tabM = (tab) => ({
        Section: (d, c) => [manija(nuevoElem(d.elementos, "section", { titulo: txt(cfg(c, "Title")) }, lib), {}, lib)],
        Divider: (d) => [manija(nuevoElem(d.elementos, "divider", {}, lib), {}, lib)],
        Space: (d) => [manija(nuevoElem(d.elementos, "space", {}, lib), {}, lib)],
        Paragraph: (d, c) => [manija(nuevoElem(d.elementos, "paragraph", { titulo: txt(cfg(c, "Title")), contenido: txt(cfg(c, "Desc", "Content")) }, lib), {}, lib)],
        Code: (d, c) => [manija(nuevoElem(d.elementos, "paragraph", { titulo: txt(cfg(c, "Title")), contenido: txt(cfg(c, "Code")), codigo: true }, lib), {}, lib)],
        Button: (d, c) => [manija(nuevoElem(d.elementos, "button", { titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Desc")), cb: cfg(c, "Callback"), bloqueado: R.verdadero(cfg(c, "Locked")) }, lib), {}, lib)],
        Toggle: (d, c) => [manija(nuevoElem(d.elementos, "toggle", { titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Desc")), valor: R.verdadero(cfg(c, "Value", "Default")), cb: cfg(c, "Callback"), estilo: txt(cfg(c, "Type")) === "Checkbox" ? "check" : "switch" }, lib), { campos: ["Value"] }, lib)],
        Slider: (d, c) => {
          let v = cfg(c, "Value");
          let min = v instanceof LuaTabla ? Number(v.get(B("Min"))) || 0 : 0;
          let max = v instanceof LuaTabla ? Number(v.get(B("Max"))) || 100 : 100;
          let def = v instanceof LuaTabla ? Number(v.get(B("Default"))) || min : Number(v) || min;
          return [manija(nuevoElem(d.elementos, "slider", { titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Desc")), min, max, paso: Number(cfg(c, "Step")) || 1, valor: def, cb: cfg(c, "Callback") }, lib), { campos: ["Value"] }, lib)];
        },
        Input: (d, c) => [manija(nuevoElem(d.elementos, "input", { titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Desc")), valor: txt(cfg(c, "Value")), ph: txt(cfg(c, "Placeholder")), cb: cfg(c, "Callback"), area: txt(cfg(c, "Type")) === "Textarea" }, lib), { campos: ["Value"] }, lib)],
        Dropdown: (d, c) => {
          let multi = R.verdadero(cfg(c, "Multi"));
          let v = cfg(c, "Value");
          return [manija(nuevoElem(d.elementos, "dropdown", { titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Desc")), opciones: lista(cfg(c, "Values")), multi, valor: multi ? (v instanceof LuaTabla ? lista(v) : []) : v !== undefined ? txt(v) : undefined, cb: cfg(c, "Callback") }, lib), { campos: ["Value"] }, lib)];
        },
        Keybind: (d, c) => [manija(nuevoElem(d.elementos, "keybind", { titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Desc")), valor: teclaNombre(cfg(c, "Value")), cb: cfg(c, "Callback") }, lib), { campos: ["Value"] }, lib)],
        Colorpicker: (d, c) => [manija(nuevoElem(d.elementos, "colorpicker", { titulo: txt(cfg(c, "Title")), desc: txt(cfg(c, "Desc")), valor: colorArr(cfg(c, "Default")) || [1, 1, 1], cb: cfg(c, "Callback") }, lib), { campos: ["Value"] }, lib)],
        Select: () => []
      });
      const libM = {
        CreateWindow: (s, c) => {
          let tam = cfg(c, "Size");
          let v = { titulo: txt(cfg(c, "Title"), "WindUI"), autor: txt(cfg(c, "Author")), icono: txt(cfg(c, "Icon")), tabs: [], secciones: [], w: tam instanceof UDim2 ? tam.X.O : 580, h: tam instanceof UDim2 ? tam.Y.O : 460, anchoBarra: Number(cfg(c, "SideBarWidth")) || 200, tabSel: 0, tema: txt(cfg(c, "Theme"), "Dark") };
          lib.modelo.ventanas.push(v);
          marcar();
          const nuevaTab = (vv, c2, seccion) => {
            let tab = { titulo: txt(cfg(c2, "Title")), icono: txt(cfg(c2, "Icon")), elementos: [], seccion: seccion || "" };
            vv.tabs.push(tab);
            marcar();
            return [contenedorMetodos(lib, tab, tabM(tab))];
          };
          return [contenedorMetodos(lib, v, {
            Tab: (vv, c2) => nuevaTab(vv, c2),
            Section: (vv, c2) => {
              let nombre = txt(cfg(c2, "Title"));
              vv.secciones.push(nombre);
              return [contenedorMetodos(lib, vv, { Tab: (v3, c3) => nuevaTab(v3, c3, nombre) })];
            },
            SelectTab: (vv, n) => {
              vv.tabSel = Math.max(0, (Number(n) || 1) - 1);
              marcar();
              return [];
            },
            Dialog: (vv, c2) => {
              let botones = cfg(c2, "Buttons");
              let lb = [];
              if (botones instanceof LuaTabla) for (let i = 1; i <= botones.len(); i++) lb.push({ titulo: txt(cfg(botones.get(i), "Title")), cb: cfg(botones.get(i), "Callback") });
              let e = nuevoElem([], "dialog", { titulo: txt(cfg(c2, "Title")), contenido: txt(cfg(c2, "Content")), botones: lb.map((b) => b.titulo) }, lib);
              elementos.get(e.id).botones = lb;
              vv.dialogo = e;
              marcar();
              return [];
            },
            Destroy: () => {
              lib.destruida = true;
              marcar();
              return [];
            },
            Close: () => {
              lib.modelo.visible = false;
              marcar();
              return [];
            },
            Open: () => {
              lib.modelo.visible = true;
              marcar();
              return [];
            },
            Toggle: () => {
              lib.modelo.visible = !lib.modelo.visible;
              marcar();
              return [];
            },
            SetToggleKey: (vv, k) => {
              lib.teclaVentana = teclaNombre(k);
              return [];
            },
            EditOpenButton: () => [],
            SetBackgroundImage: () => [],
            CreateTopbarButton: () => []
          })];
        },
        Notify: (s, c) => {
          notifLib(lib, { titulo: txt(cfg(c, "Title")), texto: txt(cfg(c, "Content")), dur: Number(cfg(c, "Duration")) || 5 });
          return [];
        },
        SetTheme: () => [],
        AddTheme: () => [],
        Gradient: () => [tb()],
        Popup: (s, c) => {
          notifLib(lib, { titulo: txt(cfg(c, "Title")), texto: txt(cfg(c, "Content")), dur: 6 });
          return [];
        },
        Localization: () => [tb()],
        SetLanguage: () => [],
        SetFont: () => [],
        Destroy: () => {
          lib.destruida = true;
          marcar();
          return [];
        }
      };
      for (let [k, f] of Object.entries(libM)) L.set(B(k), nat(k, f));
      lib.teclaVentana = "G";
      return L;
    };

    function crearInput(tipoEntrada, estado, pos, tecla) {
      let campos = {
        UserInputType: E("UserInputType", tipoEntrada),
        UserInputState: E("UserInputState", estado),
        Position: new Vector3(pos ? pos.x : posRaton.x, pos ? pos.y - INSET : posRaton.y - INSET, 0),
        Delta: new Vector3(0, 0, 0),
        KeyCode: E("KeyCode", tecla || "Unknown")
      };
      let o = new Generico("InputObject", campos);
      o.senalCambio = new Senal("Changed");
      campos.Changed = o.senalCambio;
      campos.IsModifierKeyDown = nat("IsModifierKeyDown", () => [false]);
      return o;
    }

    let presionado = null;
    let entradaActual = null;
    let bajoRaton = new Set();
    let ultimoPos = null;

    function evento(m) {
      if (detenido) return;
      if (m.tipo === "puntero") {
        let pos = new Vector2(m.x, m.y);
        let pila = (m.ids || []).map((id) => porId.get(id)).filter(Boolean);
        if (m.fase === "mover") {
          let delta = ultimoPos ? new Vector3(m.x - ultimoPos.x, m.y - ultimoPos.y, 0) : new Vector3(0, 0, 0);
          ultimoPos = pos;
          posRaton = pos;
          raton.campos.X = m.x;
          raton.campos.Y = m.y - INSET;
          let inp = crearInput("MouseMovement", "Change", pos);
          inp.campos.Delta = delta;
          uis.disparar("InputChanged", [inp, false]);
          raton.campos.Move.disparar([]);
          if (entradaActual) {
            entradaActual.campos.Position = new Vector3(m.x, m.y - INSET, 0);
            entradaActual.campos.Delta = delta;
          }
          for (let o of pila) o.disparar("InputChanged", [inp]);
          let nuevos = new Set(pila);
          for (let o of bajoRaton) if (!nuevos.has(o)) o.disparar("MouseLeave", [m.x, m.y - INSET]);
          for (let o of nuevos) {
            if (!bajoRaton.has(o)) o.disparar("MouseEnter", [m.x, m.y - INSET]);
            o.disparar("MouseMoved", [m.x, m.y - INSET]);
          }
          bajoRaton = nuevos;
        } else if (m.fase === "abajo") {
          posRaton = pos;
          ultimoPos = pos;
          botonAbajo = true;
          let inp = crearInput(m.tactil ? "Touch" : "MouseButton1", "Begin", pos);
          entradaActual = inp;
          let procesado = false;
          presionado = null;
          if (enfocado && !pila.includes(enfocado)) {
            let ant = enfocado;
            enfocado = null;
            ant.disparar("FocusLost", [false, inp]);
          }
          for (let o of pila) {
            o.disparar("InputBegan", [inp]);
            if (esBoton(o.clase) || o.clase === "TextBox") {
              presionado = o;
              procesado = true;
              if (esBoton(o.clase)) o.disparar("MouseButton1Down", [m.x, m.y - INSET]);
              break;
            }
            if (o.p.Active) {
              procesado = true;
              break;
            }
          }
          uis.disparar("InputBegan", [inp, procesado]);
          raton.campos.Button1Down.disparar([]);
        } else if (m.fase === "arriba") {
          botonAbajo = false;
          let inp = entradaActual || crearInput("MouseButton1", "End", pos);
          inp.campos.UserInputState = E("UserInputState", "End");
          inp.campos.Position = new Vector3(m.x, m.y - INSET, 0);
          inp.senalCambio.disparar([B("UserInputState")]);
          for (let o of pila) o.disparar("InputEnded", [inp]);
          uis.disparar("InputEnded", [inp, Boolean(presionado)]);
          raton.campos.Button1Up.disparar([]);
          if (presionado && esBoton(presionado.clase)) {
            presionado.disparar("MouseButton1Up", [m.x, m.y - INSET]);
            if (pila.includes(presionado)) {
              presionado.disparar("MouseButton1Click", []);
              presionado.disparar("Activated", [inp, 1]);
            }
          }
          presionado = null;
          entradaActual = null;
        } else if (m.fase === "rueda") {
          let inp = crearInput("MouseWheel", "Change", pos);
          inp.campos.Position = new Vector3(m.x, m.y - INSET, m.dy < 0 ? 1 : -1);
          uis.disparar("InputChanged", [inp, false]);
          for (let o of pila) o.disparar(m.dy < 0 ? "MouseWheelForward" : "MouseWheelBackward", [m.x, m.y]);
        }
      } else if (m.tipo === "tecla") {
        let n = m.tecla;
        if (!n) return;
        if (m.fase === "abajo") {
          teclasAbajo.add(n);
          let inp = crearInput("Keyboard", "Begin", null, n);
          uis.disparar("InputBegan", [inp, Boolean(enfocado)]);
          if (!enfocado) {
            for (let l of libsVivas()) if (l.teclaVentana && l.teclaVentana === n) {
              l.modelo.visible = !l.modelo.visible;
              marcar();
            }
            for (let reg of elementos.values()) {
              if (reg.e.tipo === "keybind" && reg.e.valor === n && !reg.lib.destruida) {
                reg.e.activo = !reg.e.activo;
                if (reg.e.cb instanceof LuaFuncion) {
                  if (reg.lib.tipo === "fluent" || reg.lib.tipo === "linoria" || reg.lib.tipo === "obsidian") lanzar(reg.e.cb, [reg.e.activo]);
                  else if (reg.lib.tipo === "rayfield") lanzar(reg.e.cb, [B(n)]);
                  else lanzar(reg.e.cb, []);
                }
                if (reg.alClic) lanzar(reg.alClic, []);
              }
            }
          }
          raton.campos.KeyDown.disparar([B(n.toLowerCase())]);
        } else {
          teclasAbajo.delete(n);
          let inp = crearInput("Keyboard", "End", null, n);
          uis.disparar("InputEnded", [inp, Boolean(enfocado)]);
          raton.campos.KeyUp.disparar([B(n.toLowerCase())]);
        }
      } else if (m.tipo === "texto") {
        let o = porId.get(m.id);
        if (!o || o.clase !== "TextBox") return;
        let v = B(String(m.valor || ""));
        if (o.p.Text !== v) {
          o.p.Text = v;
          o.cambiado("Text");
        }
        if (m.fase === "foco") {
          enfocado = o;
          if (o.p.ClearTextOnFocus && o.p.Text !== "") {
            o.p.Text = "";
            o.cambiado("Text");
          }
          o.disparar("Focused", []);
          uis.disparar("TextBoxFocused", [o]);
        } else if (m.fase === "fin") {
          if (enfocado === o) enfocado = null;
          o.disparar("FocusLost", [Boolean(m.enter), crearInput("Keyboard", "End", null, m.enter ? "Return" : "Unknown")]);
          uis.disparar("TextBoxFocusReleased", [o]);
        }
        sucio = true;
      } else if (m.tipo === "scroll") {
        let o = porId.get(m.id);
        if (o && o.clase === "ScrollingFrame") {
          o.p.CanvasPosition = new Vector2(m.x, m.y);
          if (o.cambio && o.cambio.CanvasPosition) o.cambio.CanvasPosition.disparar([]);
        }
      } else if (m.tipo === "lib" && m.lib !== undefined) {
        let l = libs.find((x) => x.modelo.id === m.lib);
        if (!l) return;
        if (m.accion === "llave") {
          for (let v of l.modelo.ventanas) if (v.llave) {
            if (v.llave.claves.includes(String(m.valor))) v.llave.abierta = false;
            else v.llave.error = true;
          }
        } else if (m.accion === "cerrar") l.destruida = true;
        marcar();
      } else if (m.tipo === "lib") {
        let reg = elementos.get(m.id);
        if (!reg) return;
        let { e, lib } = reg;
        if (m.accion === "clic") {
          if (e.tipo === "dialog") {
            let b = reg.botones && reg.botones[m.valor];
            for (let v of lib.modelo.ventanas) if (v.dialogo === e) v.dialogo = null;
            if (b && b.cb instanceof LuaFuncion) lanzar(b.cb, []);
            marcar();
          } else if (e.cb instanceof LuaFuncion) lanzar(e.cb, []);
          if (reg.alClic) lanzar(reg.alClic, []);
        } else if (m.accion === "valor") {
          let v = m.valor;
          if (e.tipo === "colorpicker" && Array.isArray(v)) v = new Color3(v[0], v[1], v[2]);
          else if (e.tipo === "dropdown" && Array.isArray(v)) v = tb(v.map(B));
          else if (e.tipo === "keybind") v = E("KeyCode", String(v));
          else if (typeof v === "string") v = B(v);
          aplicarValor(e, v, lib);
          if (reg.actualizar) reg.actualizar();
          marcar();
          dispararCambio(m.id, true);
          if (e.tipo === "input" && e.limpiar) {
            e.valor = "";
            marcar();
          }
        } else if (m.accion === "llave") {
          for (let v of lib.modelo.ventanas) {
            if (v.llave && v.llave.claves.includes(String(m.valor))) v.llave.abierta = false;
            else if (v.llave) v.llave.error = true;
          }
          marcar();
        } else if (m.accion === "visible") {
          lib.modelo.visible = Boolean(m.valor);
          marcar();
        } else if (m.accion === "cerrar") {
          lib.destruida = true;
          marcar();
        }
      } else if (m.tipo === "pantalla") {
        pantalla.w = m.w;
        pantalla.h = m.h;
        camara.metodos.ViewportSize = new Vector2(m.w, m.h);
        raton.campos.ViewSizeX = m.w;
        raton.campos.ViewSizeY = m.h;
        uis.metodos.TouchEnabled = Boolean(m.tactil);
        uis.metodos.KeyboardEnabled = !m.tactil;
        uis.metodos.MouseEnabled = !m.tactil;
        if (camara.cambio && camara.cambio.ViewportSize) camara.cambio.ViewportSize.disparar([]);
        marcar();
      }
      despertar();
    }

    function ejecutar(fuente) {
      let src = B(fuente);
      let f;
      try {
        f = R.compilarFuente(src, "script");
      } catch (e) {
        let m = e instanceof ErrorLua ? String(e.valor) : String(e && e.message);
        log("error", D(m).replace(/^script:/, "Error de sintaxis en la línea "));
        enviarEstado(true);
        return false;
      }
      let co = new Hilo(f);
      R.hiloPrincipal = co;
      hilosPendientes.push({ co, args: [] });
      despertar();
      return true;
    }

    return {
      R,
      ejecutar,
      evento,
      detener: pararTodo,
      enviarEstado,
      calcularLayout,
      raicesGui,
      porId,
      libs,
      consola,
      pantalla
    };
  }

  return { crearMundo };
})();

if (typeof module !== "undefined") module.exports = RobloxSim;
