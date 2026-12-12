export const librerias = {
  propia: { nombre: "LoadstringGenerator UI", url: "" },
  fluent: { nombre: "Fluent", url: "https://github.com/dawid-scripts/Fluent/releases/latest/download/main.lua" },
  windui: { nombre: "WindUI", url: "https://github.com/Footagesus/WindUI/releases/latest/download/main.lua" },
  linoria: { nombre: "LinoriaLib", url: "https://raw.githubusercontent.com/violin-suzutsuki/LinoriaLib/main/Library.lua" },
  rayfield: { nombre: "Rayfield", url: "https://sirius.menu/rayfield" },
  obsidian: { nombre: "Obsidian", url: "https://raw.githubusercontent.com/deividcomsono/Obsidian/main/Library.lua" },
  orion: { nombre: "Orion", url: "https://raw.githubusercontent.com/DenDenZZZ/Orion-UI-Library/refs/heads/main/source" },
  kavo: { nombre: "Kavo", url: "https://raw.githubusercontent.com/xHeptc/Kavo-UI-Library/main/source.lua" }
};

const textosLua = {
  es: {
    titulo: "Sistema de llaves",
    entrada: "Llave",
    phEntrada: "Pega tu llave aquí...",
    verificar: "Verificar llave",
    conseguir: "Conseguir llave",
    copiado: "Link copiado. Ábrelo en tu navegador.",
    linkEs: "Link: ",
    verificando: "Verificando...",
    ok: "¡Llave correcta! Cargando...",
    invalida: "Llave inválida.",
    vencida: "Tu llave venció. Consigue otra.",
    usada: "Esa llave ya fue usada.",
    otro_jugador: "Esa llave pertenece a otro jugador.",
    jugador: "No se pudo leer tu jugador.",
    pausado: "El Key System está pausado.",
    lista_negra: "Estás bloqueado.",
    limite: "Demasiados intentos. Espera unos minutos.",
    proyecto: "Key System no encontrado.",
    red: "No se pudo conectar con el servidor.",
    firma: "Respuesta falsa detectada.",
    vacia: "Escribe tu llave primero."
  },
  en: {
    titulo: "Key System",
    entrada: "Key",
    phEntrada: "Paste your key here...",
    verificar: "Verify key",
    conseguir: "Get key",
    copiado: "Link copied. Open it in your browser.",
    linkEs: "Link: ",
    verificando: "Verifying...",
    ok: "Key accepted! Loading...",
    invalida: "Invalid key.",
    vencida: "Your key expired. Get a new one.",
    usada: "That key was already used.",
    otro_jugador: "That key belongs to another player.",
    jugador: "Could not read your player.",
    pausado: "The Key System is paused.",
    lista_negra: "You are blocked.",
    limite: "Too many attempts. Wait a few minutes.",
    proyecto: "Key System not found.",
    red: "Could not reach the server.",
    firma: "Fake response detected.",
    vacia: "Type your key first."
  }
};

export function cadenaLua(valor) {
  let out = '"';
  for (let ch of String(valor ?? "")) {
    let c = ch.codePointAt(0);
    if (ch === "\\") out += "\\\\";
    else if (ch === '"') out += '\\"';
    else if (ch === "\n") out += "\\n";
    else if (c < 32 || c === 127) out += "\\" + String(c).padStart(3, "0");
    else if (c > 127) out += [...new TextEncoder().encode(ch)].map((b) => "\\" + String(b).padStart(3, "0")).join("");
    else out += ch;
  }
  return out + '"';
}

function colorLua(hex) {
  let h = /^#[0-9a-fA-F]{6}$/.test(hex || "") ? hex : "#335FFF";
  return `Color3.fromRGB(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)})`;
}

const sha256Lua = `local function LG_SHA256(msg)
local K={0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2}
local H={0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19}
local band,bxor,bnot,rr,rs=bit32.band,bit32.bxor,bit32.bnot,bit32.rrotate,bit32.rshift
local largo=#msg
local bits=largo*8
local cola={}
for i=7,0,-1 do cola[#cola+1]=string.char(math.floor(bits/2^(8*i))%256) end
msg=msg.."\\128"..string.rep("\\0",(55-largo)%64)..table.concat(cola)
local w={}
for bloque=1,#msg,64 do
for j=1,16 do
local a,b,c,d=string.byte(msg,bloque+(j-1)*4,bloque+(j-1)*4+3)
w[j]=((a*256+b)*256+c)*256+d
end
for j=17,64 do
local x,y=w[j-15],w[j-2]
local s0=bxor(rr(x,7),rr(x,18),rs(x,3))
local s1=bxor(rr(y,17),rr(y,19),rs(y,10))
w[j]=(w[j-16]+s0+w[j-7]+s1)%4294967296
end
local a,b,c,d,e,f,g,h=H[1],H[2],H[3],H[4],H[5],H[6],H[7],H[8]
for j=1,64 do
local S1=bxor(rr(e,6),rr(e,11),rr(e,25))
local ch=bxor(band(e,f),band(bnot(e),g))
local t1=(h+S1+ch+K[j]+w[j])%4294967296
local S0=bxor(rr(a,2),rr(a,13),rr(a,22))
local maj=bxor(band(a,b),band(a,c),band(b,c))
local t2=(S0+maj)%4294967296
h=g g=f f=e e=(d+t1)%4294967296 d=c c=b b=a a=(t1+t2)%4294967296
end
H[1]=(H[1]+a)%4294967296 H[2]=(H[2]+b)%4294967296 H[3]=(H[3]+c)%4294967296 H[4]=(H[4]+d)%4294967296
H[5]=(H[5]+e)%4294967296 H[6]=(H[6]+f)%4294967296 H[7]=(H[7]+g)%4294967296 H[8]=(H[8]+h)%4294967296
end
local out={}
for i=1,8 do out[i]=string.format("%08x",H[i]) end
return table.concat(out)
end
`;

function nucleo(o) {
  let txt = textosLua[o.idioma === "en" ? "en" : "es"];
  let lib = librerias[o.libreria] || librerias.propia;
  let lineasTxt = Object.entries(txt).map(([k, v]) => `${k}=${cadenaLua(v)}`).join(",");
  return `local Players=game:GetService("Players")
local HttpService=game:GetService("HttpService")
local LP=Players.LocalPlayer
local CFG={P=${cadenaLua(o.proyecto)},A=${cadenaLua(o.api)},S=${cadenaLua(o.firmas ? o.secreto : "")},T=${cadenaLua(o.titulo)},L=${cadenaLua(o.linkLlave)},D=${cadenaLua(o.discord || "")},W=${cadenaLua(o.web || "")},R=${o.recordar ? "true" : "false"},C=${o.modo === "servidor" ? "true" : "false"},F=${o.firmas ? "true" : "false"},LIB=${cadenaLua(lib.url)}}
local TXT={${lineasTxt}}
${o.firmas ? sha256Lua : ""}local G=(getgenv and getgenv()) or _G
G.LG_KS=G.LG_KS or {}
local function LG_hwid()
local ok,v=pcall(function()
if gethwid then return gethwid() end
return game:GetService("RbxAnalyticsService"):GetClientId()
end)
v=ok and tostring(v or "") or ""
return (string.sub(string.gsub(v,"[^%w_%.:{}%-]",""),1,128))
end
local LG_ARCHIVO="LoadstringGenerator/"..CFG.P..".key"
local function LG_leer()
if not (CFG.R and isfile and readfile) then return nil end
local ok,v=pcall(function() if isfile(LG_ARCHIVO) then return readfile(LG_ARCHIVO) end end)
if ok and type(v)=="string" and #v>0 then return v end
return nil
end
local function LG_guardar(k)
if not (CFG.R and writefile) then return end
pcall(function()
if makefolder and isfolder and not isfolder("LoadstringGenerator") then makefolder("LoadstringGenerator") end
writefile(LG_ARCHIVO,k)
end)
end
local function LG_borrar()
if delfile and isfile then pcall(function() if isfile(LG_ARCHIVO) then delfile(LG_ARCHIVO) end end) end
end
local function LG_numero(n)
return string.format("%.0f",tonumber(n) or 0)
end
local function LG_firmaOk(k,n,r)
if not CFG.F then return true end
local esperado=LG_SHA256(CFG.S.."|"..n.."|"..(r.ok==true and "1" or "0").."|"..LG_numero(r.exp).."|"..k)
return r.f==esperado
end
local function LG_validar(k)
k=string.upper(string.gsub(tostring(k or ""),"%s",""))
if k=="" then return false,"vacia" end
if #k<4 or #k>40 or not string.match(k,"^[A-Z0-9%-]+$") then return false,"invalida" end
local n=string.gsub(HttpService:GenerateGUID(false),"%-","")
local url=CFG.A.."/ks/v?p="..CFG.P.."&k="..HttpService:UrlEncode(k).."&u="..tostring(LP and LP.UserId or "").."&h="..HttpService:UrlEncode(LG_hwid()).."&n="..n..(CFG.C and "&c=1" or "")
local ok,cuerpo=pcall(function() return game:HttpGet(url) end)
if not ok or type(cuerpo)~="string" then return false,"red" end
local ok2,r=pcall(function() return HttpService:JSONDecode(cuerpo) end)
if not ok2 or type(r)~="table" then return false,"red" end
if not LG_firmaOk(k,n,r) then return false,"firma" end
if r.ok==true then
G.LG_KS[CFG.P]={k=k,n=n,f=r.f,exp=r.exp,ok=true,en=os.time(),s=r.s}
end
return r.ok==true,r.m,r,k
end
local function LG_cacheOk()
local c=G.LG_KS[CFG.P]
if type(c)~="table" or c.ok~=true then return nil end
if os.time()-(c.en or 0)>600 then return nil end
local exp=tonumber(c.exp) or 0
if exp>0 and exp/1000<os.time() then return nil end
if CFG.F and not LG_firmaOk(c.k,c.n,{ok=true,exp=c.exp,f=c.f}) then return nil end
if CFG.C and type(c.s)~="string" then return nil end
return c
end
local LG_cargaLocal=function()
${o.modo === "servidor" ? "" : o.scriptLocal || ""}
end
local function LG_ejecutar(r)
if CFG.C then
if type(r)=="table" and type(r.s)=="string" and #r.s>0 then
local f,err=loadstring(r.s)
if f then task.spawn(f) else warn("[KeySystem] "..tostring(err)) end
end
else
task.spawn(LG_cargaLocal)
end
end
local function LG_copiarLink()
if setclipboard then pcall(setclipboard,CFG.L) return TXT.copiado end
return TXT.linkEs..CFG.L
end
local function LG_contenedores()
local t={}
pcall(function() table.insert(t,game:GetService("CoreGui")) end)
pcall(function() if gethui then table.insert(t,gethui()) end end)
pcall(function() table.insert(t,LP:FindFirstChildOfClass("PlayerGui")) end)
return t
end
local function LG_foto()
local s={}
for _,c in ipairs(LG_contenedores()) do
pcall(function() for _,g in ipairs(c:GetChildren()) do s[g]=true end end)
end
return s
end
local function LG_quitarNuevos(s)
for _,c in ipairs(LG_contenedores()) do
pcall(function()
for _,g in ipairs(c:GetChildren()) do
if not s[g] and g:IsA("ScreenGui") and g.Name~="LG_Ejecutando" then pcall(function() g:Destroy() end) end
end
end)
end
end
local LG_ocupado=false
local function LG_intentar(k,avisar,cerrar)
if LG_ocupado then return end
LG_ocupado=true
avisar(TXT.verificando)
local ok,m,r,limpia=LG_validar(k)
LG_ocupado=false
if ok then
LG_guardar(limpia)
avisar(TXT.ok)
task.wait(0.5)
pcall(cerrar)
LG_ejecutar(r)
else
if m=="vencida" or m=="otro_jugador" or m=="usada" then LG_borrar() end
avisar(TXT[m] or TXT.invalida)
end
end
local LG_fuente=nil
if CFG.LIB~="" then
task.spawn(function()
local ok,src=pcall(function() return game:HttpGet(CFG.LIB) end)
LG_fuente=ok and src or false
end)
end
local function LG_libreria()
local espera=0
while LG_fuente==nil and espera<20 do espera=espera+task.wait() end
if not LG_fuente then return nil end
local f=loadstring(LG_fuente)
return f and f() or nil
end
`;
}

function uiPropia(o) {
  let logo = String(o.logo || "").replace(/[^0-9]/g, "");
  return `local function LG_abrirUI()
local gui=Instance.new("ScreenGui")
gui.Name="LG_KeySystem"
gui.ResetOnSpawn=false
gui.ZIndexBehavior=Enum.ZIndexBehavior.Sibling
gui.IgnoreGuiInset=true
local padre=(gethui and gethui()) or game:GetService("CoreGui")
if not pcall(function() gui.Parent=padre end) then gui.Parent=LP:WaitForChild("PlayerGui") end
local ACENTO,FONDO,TEXTO=${colorLua(o.acento)},${colorLua(o.fondo)},${colorLua(o.texto)}
local function esquina(obj,r) local c=Instance.new("UICorner") c.CornerRadius=UDim.new(0,r) c.Parent=obj end
local function borde(obj,color,t) local s=Instance.new("UIStroke") s.Color=color s.Thickness=t or 1 s.Transparency=0.6 s.Parent=obj return s end
local marco=Instance.new("Frame")
marco.AnchorPoint=Vector2.new(0.5,0.5)
marco.Position=UDim2.fromScale(0.5,0.5)
marco.Size=UDim2.fromOffset(360,${logo ? 300 : 260})
marco.BackgroundColor3=FONDO
marco.Parent=gui
esquina(marco,14)
borde(marco,ACENTO,1.5)
local escala=Instance.new("UIScale") escala.Scale=0.85 escala.Parent=marco
game:GetService("TweenService"):Create(escala,TweenInfo.new(0.35,Enum.EasingStyle.Back),{Scale=1}):Play()
local cam=workspace.CurrentCamera
if cam and cam.ViewportSize.X<420 then escala.Scale=math.clamp(cam.ViewportSize.X/420,0.6,1) end
local contenido=Instance.new("Frame")
contenido.Size=UDim2.fromScale(1,1)
contenido.BackgroundTransparency=1
contenido.Parent=marco
local relleno=Instance.new("UIPadding")
relleno.PaddingTop=UDim.new(0,18) relleno.PaddingBottom=UDim.new(0,18) relleno.PaddingLeft=UDim.new(0,18) relleno.PaddingRight=UDim.new(0,18)
relleno.Parent=contenido
local lista=Instance.new("UIListLayout")
lista.Padding=UDim.new(0,10)
lista.HorizontalAlignment=Enum.HorizontalAlignment.Center
lista.SortOrder=Enum.SortOrder.LayoutOrder
lista.Parent=contenido
local orden=0
local function siguiente() orden=orden+1 return orden end
${logo ? `local logo=Instance.new("ImageLabel")
logo.Size=UDim2.fromOffset(48,48)
logo.BackgroundTransparency=1
logo.Image="rbxassetid://${logo}"
logo.LayoutOrder=siguiente()
logo.Parent=contenido
esquina(logo,10)
` : ""}local titulo=Instance.new("TextLabel")
titulo.Size=UDim2.new(1,0,0,24)
titulo.BackgroundTransparency=1
titulo.Font=Enum.Font.GothamBold
titulo.TextSize=19
titulo.TextColor3=TEXTO
titulo.Text=CFG.T
titulo.LayoutOrder=siguiente()
titulo.Parent=contenido
local caja=Instance.new("TextBox")
caja.Size=UDim2.new(1,0,0,40)
caja.BackgroundColor3=FONDO:Lerp(Color3.new(0,0,0),0.35)
caja.Font=Enum.Font.Code
caja.TextSize=15
caja.TextColor3=TEXTO
caja.PlaceholderText=TXT.phEntrada
caja.PlaceholderColor3=TEXTO:Lerp(FONDO,0.5)
caja.Text=""
caja.ClearTextOnFocus=false
caja.LayoutOrder=siguiente()
caja.Parent=contenido
esquina(caja,9)
local bordeCaja=borde(caja,TEXTO,1)
caja.Focused:Connect(function() bordeCaja.Color=ACENTO bordeCaja.Transparency=0 end)
caja.FocusLost:Connect(function() bordeCaja.Color=TEXTO bordeCaja.Transparency=0.6 end)
local estado=Instance.new("TextLabel")
estado.Size=UDim2.new(1,0,0,16)
estado.BackgroundTransparency=1
estado.Font=Enum.Font.Gotham
estado.TextSize=13
estado.TextColor3=TEXTO:Lerp(FONDO,0.3)
estado.Text=""
estado.TextWrapped=true
estado.LayoutOrder=siguiente()
estado.Parent=contenido
local fila=Instance.new("Frame")
fila.Size=UDim2.new(1,0,0,38)
fila.BackgroundTransparency=1
fila.LayoutOrder=siguiente()
fila.Parent=contenido
local filaLista=Instance.new("UIListLayout")
filaLista.FillDirection=Enum.FillDirection.Horizontal
filaLista.Padding=UDim.new(0,8)
filaLista.Parent=fila
local function boton(padreB,texto,color,ancho)
local b=Instance.new("TextButton")
b.Size=ancho
b.BackgroundColor3=color
b.Font=Enum.Font.GothamBold
b.TextSize=14
b.TextColor3=Color3.new(1,1,1)
b.Text=texto
b.AutoButtonColor=true
b.Parent=padreB
esquina(b,9)
return b
end
local gris=FONDO:Lerp(Color3.new(1,1,1),0.12)
local bVerificar=boton(fila,TXT.verificar,ACENTO,UDim2.new(0.5,-4,1,0))
local bConseguir=boton(fila,TXT.conseguir,gris,UDim2.new(0.5,-4,1,0))
if CFG.D~="" or CFG.W~="" then
local fila2=Instance.new("Frame")
fila2.Size=UDim2.new(1,0,0,32)
fila2.BackgroundTransparency=1
fila2.LayoutOrder=siguiente()
fila2.Parent=contenido
local l2=Instance.new("UIListLayout") l2.FillDirection=Enum.FillDirection.Horizontal l2.Padding=UDim.new(0,8) l2.Parent=fila2
local ancho=(CFG.D~="" and CFG.W~="") and UDim2.new(0.5,-4,1,0) or UDim2.new(1,0,1,0)
if CFG.D~="" then boton(fila2,"Discord",Color3.fromRGB(88,101,242),ancho).MouseButton1Click:Connect(function() if setclipboard then pcall(setclipboard,CFG.D) estado.Text=TXT.copiado else estado.Text=CFG.D end end) end
if CFG.W~="" then boton(fila2,"Web",gris,ancho).MouseButton1Click:Connect(function() if setclipboard then pcall(setclipboard,CFG.W) estado.Text=TXT.copiado else estado.Text=CFG.W end end) end
end
local cerrar=Instance.new("TextButton")
cerrar.AnchorPoint=Vector2.new(1,0)
cerrar.Position=UDim2.new(1,-6,0,6)
cerrar.Size=UDim2.fromOffset(26,26)
cerrar.BackgroundTransparency=1
cerrar.Text="×"
cerrar.Font=Enum.Font.GothamBold
cerrar.TextSize=22
cerrar.TextColor3=TEXTO:Lerp(FONDO,0.4)
cerrar.Parent=marco
cerrar.MouseButton1Click:Connect(function() gui:Destroy() end)
local arrastrando,inicio,posInicio=false,nil,nil
marco.InputBegan:Connect(function(i)
if i.UserInputType==Enum.UserInputType.MouseButton1 or i.UserInputType==Enum.UserInputType.Touch then
arrastrando=true inicio=i.Position posInicio=marco.Position
i.Changed:Connect(function() if i.UserInputState==Enum.UserInputState.End then arrastrando=false end end)
end
end)
game:GetService("UserInputService").InputChanged:Connect(function(i)
if arrastrando and (i.UserInputType==Enum.UserInputType.MouseMovement or i.UserInputType==Enum.UserInputType.Touch) then
local d=i.Position-inicio
marco.Position=UDim2.new(posInicio.X.Scale,posInicio.X.Offset+d.X,posInicio.Y.Scale,posInicio.Y.Offset+d.Y)
end
end)
local function avisar(t) estado.Text=t end
bVerificar.MouseButton1Click:Connect(function() LG_intentar(caja.Text,avisar,function() gui:Destroy() end) end)
caja.FocusLost:Connect(function(enter) if enter then LG_intentar(caja.Text,avisar,function() gui:Destroy() end) end end)
bConseguir.MouseButton1Click:Connect(function() avisar(LG_copiarLink()) end)
end
`;
}

function uiLibreria(o) {
  let titulo = "CFG.T";
  let comunes = `local escrita=""
local antes=LG_foto()
local Lib=LG_libreria()
if not Lib then warn("[KeySystem] "..TXT.red) return end
`;
  let botonesExtra = (agregar) =>
    `if CFG.D~="" then ${agregar("\"Discord\"", `if setclipboard then pcall(setclipboard,CFG.D) avisar(TXT.copiado) else avisar(CFG.D) end`)} end
if CFG.W~="" then ${agregar("\"Web\"", `if setclipboard then pcall(setclipboard,CFG.W) avisar(TXT.copiado) else avisar(CFG.W) end`)} end`;

  if (o.libreria === "fluent") {
    return `local function LG_abrirUI()
${comunes}local Window=Lib:CreateWindow({Title=${titulo},SubTitle=TXT.titulo,TabWidth=140,Size=UDim2.fromOffset(480,330),Acrylic=false,Theme="Dark",MinimizeKey=Enum.KeyCode.LeftControl})
local Tab=Window:AddTab({Title=TXT.titulo,Icon="key"})
local function avisar(t) pcall(function() Lib:Notify({Title=${titulo},Content=t,Duration=4}) end) end
local function cerrar() pcall(function() Lib:Destroy() end) LG_quitarNuevos(antes) end
Tab:AddInput("LGKey",{Title=TXT.entrada,Default="",Placeholder=TXT.phEntrada,Numeric=false,Finished=false,Callback=function(v) escrita=tostring(v or "") end})
Tab:AddButton({Title=TXT.verificar,Callback=function() LG_intentar(escrita,avisar,cerrar) end})
Tab:AddButton({Title=TXT.conseguir,Callback=function() avisar(LG_copiarLink()) end})
${botonesExtra((n, c) => `Tab:AddButton({Title=${n},Callback=function() ${c} end})`)}
Window:SelectTab(1)
end
`;
  }

  if (o.libreria === "windui") {
    return `local function LG_abrirUI()
${comunes}local Window=Lib:CreateWindow({Title=${titulo},Icon="key",Author=TXT.titulo,Folder="LoadstringGenerator",Size=UDim2.fromOffset(480,340)})
local Tab=Window:Tab({Title=TXT.titulo,Icon="key"})
local function avisar(t) pcall(function() Lib:Notify({Title=${titulo},Content=t,Duration=4}) end) end
local function cerrar() pcall(function() Window:Destroy() end) LG_quitarNuevos(antes) end
Tab:Input({Title=TXT.entrada,Placeholder=TXT.phEntrada,Callback=function(v) escrita=tostring(v or "") end})
Tab:Button({Title=TXT.verificar,Callback=function() LG_intentar(escrita,avisar,cerrar) end})
Tab:Button({Title=TXT.conseguir,Callback=function() avisar(LG_copiarLink()) end})
${botonesExtra((n, c) => `Tab:Button({Title=${n},Callback=function() ${c} end})`)}
end
`;
  }

  if (o.libreria === "rayfield") {
    return `local function LG_abrirUI()
${comunes}local Window=Lib:CreateWindow({Name=${titulo},LoadingTitle=${titulo},LoadingSubtitle=TXT.titulo,ConfigurationSaving={Enabled=false},KeySystem=false})
local Tab=Window:CreateTab(TXT.titulo,"key")
local function avisar(t) pcall(function() Lib:Notify({Title=${titulo},Content=t,Duration=4}) end) end
local function cerrar() pcall(function() Lib:Destroy() end) LG_quitarNuevos(antes) end
Tab:CreateInput({Name=TXT.entrada,CurrentValue="",PlaceholderText=TXT.phEntrada,RemoveTextAfterFocusLost=false,Flag="LGKey",Callback=function(v) escrita=tostring(v or "") end})
Tab:CreateButton({Name=TXT.verificar,Callback=function() LG_intentar(escrita,avisar,cerrar) end})
Tab:CreateButton({Name=TXT.conseguir,Callback=function() avisar(LG_copiarLink()) end})
${botonesExtra((n, c) => `Tab:CreateButton({Name=${n},Callback=function() ${c} end})`)}
end
`;
  }

  if (o.libreria === "linoria" || o.libreria === "obsidian") {
    let extraVentana = o.libreria === "obsidian" ? `,Footer=TXT.titulo,Icon="key"` : "";
    return `local function LG_abrirUI()
${comunes}local Window=Lib:CreateWindow({Title=${titulo}${extraVentana},Center=true,AutoShow=true})
local Tab=Window:AddTab(TXT.titulo${o.libreria === "obsidian" ? ',"key"' : ""})
local Caja=Tab:AddLeftGroupbox(TXT.entrada)
local function avisar(t) pcall(function() Lib:Notify(t,4) end) end
local function cerrar() pcall(function() Lib:Unload() end) LG_quitarNuevos(antes) end
Caja:AddInput("LGKey",{Text=TXT.entrada,Default="",Numeric=false,Finished=false,Placeholder=TXT.phEntrada,Callback=function(v) escrita=tostring(v or "") end})
Caja:AddButton({Text=TXT.verificar,Func=function() LG_intentar(escrita,avisar,cerrar) end})
Caja:AddButton({Text=TXT.conseguir,Func=function() avisar(LG_copiarLink()) end})
${botonesExtra((n, c) => `Caja:AddButton({Text=${n},Func=function() ${c} end})`)}
end
`;
  }

  if (o.libreria === "orion") {
    return `local function LG_abrirUI()
${comunes}local Window=Lib:MakeWindow({Name=${titulo},HidePremium=true,SaveConfig=false,IntroEnabled=false})
local Tab=Window:MakeTab({Name=TXT.titulo,Icon="rbxassetid://4483345998",PremiumOnly=false})
local function avisar(t) pcall(function() Lib:MakeNotification({Name=${titulo},Content=t,Image="rbxassetid://4483345998",Time=4}) end) end
local function cerrar() pcall(function() Lib:Destroy() end) LG_quitarNuevos(antes) end
Tab:AddTextbox({Name=TXT.entrada,Default="",TextDisappear=false,Callback=function(v) escrita=tostring(v or "") end})
Tab:AddButton({Name=TXT.verificar,Callback=function() LG_intentar(escrita,avisar,cerrar) end})
Tab:AddButton({Name=TXT.conseguir,Callback=function() avisar(LG_copiarLink()) end})
${botonesExtra((n, c) => `Tab:AddButton({Name=${n},Callback=function() ${c} end})`)}
pcall(function() Lib:Init() end)
end
`;
  }

  return `local function LG_abrirUI()
${comunes}local Window=Lib.CreateLib(${titulo},"DarkTheme")
local Tab=Window:NewTab(TXT.titulo)
local Seccion=Tab:NewSection(TXT.entrada)
local Estado=Seccion:NewLabel(TXT.phEntrada)
local function avisar(t) pcall(function() Estado:UpdateLabel(t) end) end
local function cerrar() LG_quitarNuevos(antes) end
Seccion:NewTextBox(TXT.entrada,TXT.phEntrada,function(v) escrita=tostring(v or "") end)
Seccion:NewButton(TXT.verificar,TXT.verificar,function() LG_intentar(escrita,avisar,cerrar) end)
Seccion:NewButton(TXT.conseguir,TXT.conseguir,function() avisar(LG_copiarLink()) end)
${botonesExtra((n, c) => `Seccion:NewButton(${n},${n},function() ${c} end)`)}
end
`;
}

export function construirKeySystem(opciones) {
  let o = { idioma: "es", libreria: "propia", modo: "servidor", recordar: true, ...opciones };
  let ui = o.libreria === "propia" ? uiPropia(o) : uiLibreria(o);
  return `${nucleo(o)}${ui}local LG_c=LG_cacheOk()
if LG_c then
LG_ejecutar(LG_c)
else
local LG_guardada=LG_leer()
local LG_listo=false
if LG_guardada then
local ok,m,r=LG_validar(LG_guardada)
if ok then
LG_listo=true
LG_ejecutar(r)
elseif m~="red" then
LG_borrar()
end
end
if not LG_listo then LG_abrirUI() end
end
`;
}
