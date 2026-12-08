const APP = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MULTIVERSE — RPG MULTIJUGADOR</title>
<style>
:root{color-scheme:dark;--bg:#0b1020;--panel:#151d30;--line:#2b3854;--muted:#9ba9c5}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at top,#1a2340,#0b1020 60%);color:#f1f3ff;font:15px system-ui,Arial;min-height:100vh}
header{padding:17px max(16px,calc((100vw - 1050px)/2));border-bottom:1px solid var(--line);background:#10182be8;display:flex;justify-content:space-between;align-items:center;gap:12px;position:sticky;top:0}
h1{margin:0;letter-spacing:5px;font-size:25px}h2,h3{margin:0 0 12px}small,.muted{color:var(--muted)}
main{max-width:1050px;margin:auto;padding:22px 16px}.hero{padding:22px 0}.hero h2{font-size:clamp(26px,5vw,40px)}.hero p{color:var(--muted);max-width:700px;line-height:1.6}
.panel,.room-card{background:linear-gradient(145deg,#18233a,#121a2c);border:1px solid var(--line);border-radius:16px;padding:17px;margin-bottom:14px}
input,textarea,select{font:inherit;border-radius:10px;padding:11px;border:1px solid #3a4968;background:#0c1425;color:#fff;width:100%;margin:6px 0 12px}
textarea{resize:vertical;min-height:85px}label{display:block;font-size:13px;color:#c4cde2;margin-top:8px}
button{font:inherit;border:0;border-radius:10px;padding:11px 15px;background:linear-gradient(120deg,#7187ff,#9b80f5);color:white;font-weight:750;cursor:pointer}button.secondary{background:#273653;border:1px solid #435577}
.row{display:flex;gap:9px;align-items:center}.grow{flex:1;min-width:0}.hidden{display:none!important}
.toolbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:15px 0}.toolbar input{margin:0;flex:1;min-width:180px}
#roomList{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:13px}.room-card{margin:0;display:flex;flex-direction:column;gap:9px;min-height:180px}.room-card h3{margin:0}.room-card p{color:var(--muted);margin:0;line-height:1.45;white-space:pre-wrap}
.tag{display:inline-block;border:1px solid #48577a;background:#222f4b;color:#d6dcff;padding:4px 8px;border-radius:30px;font-size:11px;margin-right:5px}
#error,#homeError,#createError,#profileError{color:#ffaaaa;font-size:13px;margin-top:8px;white-space:pre-wrap}#status{color:#aab8d6;font-size:13px}
#messages{height:43vh;min-height:260px;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:4px}.msg{background:#252f43;padding:11px 13px;border-radius:12px;max-width:92%;overflow-wrap:anywhere;white-space:pre-wrap}.msg.mine{align-self:flex-end;background:#344c78}.msg.astra{border:1px solid #876fd0;background:#302747}.msg b{display:block;color:#c5d2ff;margin-bottom:5px}
.member{display:inline-block;background:#26334a;border-radius:20px;padding:6px 10px;margin:3px;font-size:13px}.member.astra{background:#49396b}
.check{display:flex;align-items:center;gap:9px}.check input{width:auto;margin:0}.profile-tools{display:grid;grid-template-columns:1fr 1fr;gap:12px}.avatar-preview{width:88px;height:88px;border-radius:50%;object-fit:cover;border:2px solid #586b96;background:#0c1425}.file-note{font-size:12px;color:var(--muted)}@media(max-width:620px){.profile-tools{grid-template-columns:1fr}}
@media(max-width:620px){header{padding:14px}main{padding:14px 11px}.row.mobile{flex-direction:column;align-items:stretch}.row.mobile>*{width:100%}#messages{height:48vh}}
</style></head><body>
<header><div><h1>MULTIVERSE</h1><small>UNIVERSOS · HISTORIAS · RPG MULTIJUGADOR</small></div><button class="secondary" onclick="goHome()">INICIO</button></header>
<main>
<section id="homeView">
 <div class="hero"><h2>Tu próximo universo empieza acá.</h2><p>Explorá salas de rol, descubrí historias creadas por la comunidad o construí tu propio mundo con ASTRA como narradora y directora.</p></div>
 <div class="toolbar"><input id="searchRooms" placeholder="Buscar salas…" oninput="renderRooms()"><select id="filterRooms" style="max-width:180px" onchange="renderRooms()"><option value="all">Todos los universos</option><option value="open">Salas públicas</option></select><button id="openCreateButton" type="button" onclick="document.getElementById('homeView').classList.add('hidden');document.getElementById('createView').classList.remove('hidden')">＋ CREAR SALA</button></div>
 <div class="row mobile" style="margin-bottom:15px"><input id="roomInput" class="grow" placeholder="Código de invitación"><button class="secondary" onclick="enterByCode()">ENTRAR CON CÓDIGO</button></div>
 <h3>Salas disponibles</h3><div id="roomList"></div><p id="emptyRooms" class="muted hidden">Todavía no hay salas públicas. ¡Podés crear la primera!</p><div id="homeError"></div>
</section>
<section id="createView" class="hidden"><div class="panel"><h2>Crear una sala de RPG</h2><p class="muted">Definí el mundo, la historia y las reglas que ASTRA deberá respetar.</p>
 <label>Nombre de la sala *</label><input id="newTitle" maxlength="70" placeholder="Ej.: My Hero Academia — Nueva generación">
 <label>Universo o franquicia *</label><input id="newUniverse" maxlength="70" placeholder="Ej.: My Hero Academia, Dragon Ball, Sonic…">
 <label>Concepto e historia principal *</label><textarea id="newDescription" maxlength="4000" placeholder="¿De qué trata el RPG? ¿En qué época ocurre? ¿Qué sucede en el mundo?"></textarea>
 <label>Reglas particulares</label><textarea id="newRules" maxlength="5000" placeholder="Combates, canon, continuidad, límites, tono y condiciones especiales…"></textarea>
 <label>Rol e instrucciones adicionales para ASTRA</label><textarea id="newAstra" maxlength="3000" placeholder="Narradora, directora, NPCs, antagonistas, misterios…"></textarea>
 <label>Visibilidad</label><select id="newVisibility"><option value="public">Pública: aparece en el catálogo</option><option value="private">Privada: solo con código</option></select>
 <label class="check"><input type="checkbox" id="newCharacterRequired" checked> Ficha de personaje obligatoria para unirse</label>
 <label>Máximo de participantes (2–100)</label><input id="newMaxPlayers" type="number" min="2" max="100" value="20">
 <div class="row mobile"><button id="submitCreateButton" type="button">CREAR SALA</button><button id="cancelCreateButton" class="secondary" type="button">CANCELAR</button></div><div id="createError" role="alert" aria-live="polite"></div>
 </div></section>
<section id="profileView" class="hidden"><div class="panel"><h2 id="joinHeading">Unirse a la sala</h2><p id="joinDescription" class="muted"></p>
 <label>Tu nombre de jugador *</label><input id="playerName" maxlength="24" placeholder="Nombre de jugador">
 <div id="characterFields"><label>Nombre de tu protagonista</label><input id="characterName" maxlength="40" placeholder="Nombre del personaje"><label>Apariencia</label><textarea id="characterAppearance" maxlength="1500" placeholder="Aspecto físico, ropa, rasgos y detalles visuales…"></textarea><label>Historia y trasfondo</label><textarea id="characterHistory" maxlength="1500" placeholder="Origen, pasado, vínculos y acontecimientos importantes…"></textarea><label>Poderes y habilidades</label><textarea id="characterPowers" maxlength="1500" placeholder="Habilidades, técnicas, transformaciones y capacidades…"></textarea><label>Límites y debilidades</label><textarea id="characterLimits" maxlength="1500" placeholder="Debilidades, restricciones, costes y cosas que no puede hacer…"></textarea><label>Información adicional / ficha importada</label><textarea id="characterInfo" maxlength="6000" placeholder="Personalidad, equipo, objetivos y cualquier otro detalle…"></textarea><div class="profile-tools"><div><label>Importar ficha (.txt, .md, .json o .zip)</label><input id="profileImport" type="file" accept=".txt,.md,.json,.zip,text/plain,application/json,application/zip"><p class="file-note">Se importará el texto de la ficha para que puedas revisarlo y editarlo.</p></div><div><label>Avatar del personaje (opcional)</label><input id="avatarFile" type="file" accept="image/*"><img id="avatarPreview" class="avatar-preview" alt="Vista previa del avatar"><p class="file-note">La imagen se optimiza antes de guardarse.</p></div></div></div>
 <div class="row mobile"><button onclick="joinRoom()">UNIRME</button><button id="skipCharacter" class="secondary hidden" onclick="joinWithoutCharacter()">UNIRME SIN PERSONAJE</button><button class="secondary" onclick="goHome()">VOLVER</button></div><div id="profileError"></div>
 </div></section>
<section id="roomPanel" class="panel hidden"><div class="row mobile" style="justify-content:space-between"><div><h2 id="roomHeading">Sala</h2><small id="roomSubheading" class="muted"></small></div><div class="row"><button class="secondary" onclick="copyInvite()">INVITAR</button><button class="secondary" onclick="exportChat()">EXPORTAR</button></div></div><p id="roomDescription" class="muted"></p><div id="members"></div><div id="status">Conectando…</div><div id="error"></div></section>
<section id="chatPanel" class="panel hidden"><h3>HISTORIA</h3><div id="messages"></div><div class="row mobile" style="margin-top:12px"><input id="message" class="grow" maxlength="5000" placeholder="Escribí lo que hace o dice tu protagonista…" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendMessage()}"><button id="sendButton" onclick="sendMessage()">ENVIAR</button></div><p class="muted">ASTRA dirige el mundo y sus personajes. Vos controlás exclusivamente a tu protagonista.</p></section>
</main>
<script>
let room="",roomConfig=null,token="",player="",character="",lastId=0,polling=false,sending=false,rooms=[];
const $=id=>document.getElementById(id);
function show(id,on=true){$(id).classList.toggle("hidden",!on)}
function err(id,msg){$(id).textContent=msg||""}
function view(id){["homeView","createView","profileView","roomPanel","chatPanel"].forEach(x=>show(x,x===id||(id==="roomPanel"&&x==="chatPanel")))}
async function request(path,body=null,code=""){const url=path+(code?"?room="+encodeURIComponent(code):"");const headers={"Content-Type":"application/json"};if(token)headers.Authorization="Bearer "+token;const res=await fetch(url,{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined});const data=await res.json().catch(()=>({error:"Respuesta inválida"}));if(!res.ok)throw new Error(data.error||"Error "+res.status);return data}
function goHome(){room="";token="";roomConfig=null;history.replaceState(null,"",location.pathname);view("homeView");loadRooms()}
function showCreate(){view("createView");err("createError","")}
async function loadRooms(){try{const d=await request("/api/rooms");rooms=d.rooms||[];renderRooms();err("homeError","")}catch(e){err("homeError",e.message)}}
function renderRooms(){const q=$("searchRooms").value.trim().toLowerCase();const list=rooms.filter(r=>!q||(r.title+" "+r.universe+" "+r.description).toLowerCase().includes(q));$("roomList").replaceChildren();show("emptyRooms",list.length===0);for(const r of list){const card=document.createElement("article");card.className="room-card";const h=document.createElement("h3");h.textContent=r.title;const tags=document.createElement("div");const t=document.createElement("span");t.className="tag";t.textContent=r.universe;tags.append(t);const t2=document.createElement("span");t2.className="tag";t2.textContent=r.characterRequired?"Ficha obligatoria":"Ficha opcional";tags.append(t2);const t3=document.createElement("span");t3.className="tag";t3.textContent="Máx. "+r.maxPlayers+" participantes";tags.append(t3);const p=document.createElement("p");p.textContent=r.description;const foot=document.createElement("div");foot.className="row";foot.style.marginTop="auto";const date=document.createElement("small");date.className="muted";date.textContent="Creada "+new Date(r.createdAt).toLocaleDateString();const btn=document.createElement("button");btn.textContent="VER SALA";btn.onclick=()=>openRoom(r.id);foot.append(date,btn);card.append(h,tags,p,foot);$("roomList").append(card)}}
async function createRoom(){
 const button=$("submitCreateButton");err("createError","");
 const data={title:$("newTitle").value.trim(),universe:$("newUniverse").value.trim(),description:$("newDescription").value.trim(),rules:$("newRules").value.trim(),astraRole:$("newAstra").value.trim(),visibility:$("newVisibility").value,characterRequired:$("newCharacterRequired").checked,maxPlayers:Number($("newMaxPlayers").value)||20};
 const missing=[];if(!data.title)missing.push("Nombre de la sala");if(!data.universe)missing.push("Universo o franquicia");if(!data.description)missing.push("Concepto e historia principal");
 if(missing.length){err("createError","Completá estos campos obligatorios: "+missing.join(", ")+".");const first=!data.title?"newTitle":!data.universe?"newUniverse":"newDescription";$(first).focus();return}
 if(data.maxPlayers<2||data.maxPlayers>100){err("createError","El máximo de participantes debe estar entre 2 y 100.");$("newMaxPlayers").focus();return}
 button.disabled=true;button.textContent="CREANDO SALA…";
 try{const d=await request("/api/create",data);if(!d||!d.room)throw new Error("El servidor no devolvió el código de la sala.");room=d.room;await openRoom(room)}
 catch(e){err("createError","No se pudo crear la sala: "+(e.message||"Error desconocido")+". Revisá la conexión e intentá nuevamente.")}
 finally{button.disabled=false;button.textContent="CREAR SALA"}
}
async function openRoom(code){try{room=code;roomConfig=await request("/api/room-info",null,room);avatarData="";$("avatarFile").value="";$("avatarPreview").removeAttribute("src");$("characterName").value="";$("characterAppearance").value="";$("characterHistory").value="";$("characterPowers").value="";$("characterLimits").value="";$("characterInfo").value="";$("joinHeading").textContent=roomConfig.title;$("joinDescription").textContent=roomConfig.universe+" · "+roomConfig.description;show("characterFields",true);show("skipCharacter",!roomConfig.characterRequired);view("profileView");err("profileError","");history.replaceState(null,"","?room="+encodeURIComponent(room))}catch(e){err("homeError",e.message);view("homeView")}}
async function enterByCode(){const code=$("roomInput").value.trim();if(!code){err("homeError","Ingresá el código de invitación.");return}await openRoom(code)}
async function joinRoom(){await doJoin(false)}async function joinWithoutCharacter(){await doJoin(true)}
let avatarData="";
async function optimizeAvatar(file){if(!file||!file.type.startsWith("image/"))throw new Error("Elegí un archivo de imagen válido.");const bitmap=await createImageBitmap(file);const scale=Math.min(1,256/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();return canvas.toDataURL("image/jpeg",0.78)}
$("avatarFile").addEventListener("change",async e=>{try{const f=e.target.files?.[0];avatarData=f?await optimizeAvatar(f):"";$("avatarPreview").src=avatarData||"";err("profileError","")}catch(x){avatarData="";$("avatarPreview").removeAttribute("src");err("profileError",x.message)}});
async function readZipText(file){if(file.size>2000000)throw new Error("El ZIP supera el límite de 2 MB.");const b=await file.arrayBuffer(),v=new DataView(b);let eocd=-1;for(let i=b.byteLength-22;i>=Math.max(0,b.byteLength-65558);i--){if(v.getUint32(i,true)===0x06054b50){eocd=i;break}}if(eocd<0)throw new Error("El ZIP no tiene un directorio válido.");const count=v.getUint16(eocd+10,true),offset=v.getUint32(eocd+16,true);let p=offset;for(let n=0;n<count;n++){if(v.getUint32(p,true)!==0x02014b50)break;const method=v.getUint16(p+10,true),size=v.getUint32(p+24,true),nameLen=v.getUint16(p+28,true),extraLen=v.getUint16(p+30,true),commentLen=v.getUint16(p+32,true),local=v.getUint32(p+42,true);const name=new TextDecoder().decode(new Uint8Array(b,p+46,nameLen));if(/\.(txt|md|json)$/i.test(name)&&size<=500000){const lp=local+30+v.getUint16(local+26,true)+v.getUint16(local+28,true),compressed=b.slice(lp,lp+v.getUint32(p+20,true));let raw;if(method===0)raw=compressed;else if(method===8){if(!("DecompressionStream" in window))throw new Error("Este navegador no permite descomprimir ZIP. Importá la ficha como TXT, MD o JSON.");raw=await new Response(new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()}else{p+=46+nameLen+extraLen+commentLen;continue}return new TextDecoder().decode(raw)}p+=46+nameLen+extraLen+commentLen}throw new Error("El ZIP no contiene una ficha TXT, MD o JSON de hasta 500 KB.")}
$("profileImport").addEventListener("change",async e=>{const f=e.target.files?.[0];if(!f)return;try{let t;if(f.name.toLowerCase().endsWith(".zip"))t=await readZipText(f);else{if(f.size>500000)throw new Error("La ficha supera el límite de 500 KB.");t=await f.text()}if(f.name.toLowerCase().endsWith(".json")){try{const o=JSON.parse(t);if(o&&typeof o==="object"){const nm=o.characterName||o.nombre||o.name;if(nm)$("characterName").value=String(nm).slice(0,40);t=typeof o.description==="string"?o.description:typeof o.ficha==="string"?o.ficha:JSON.stringify(o,null,2)}}catch(x){}}$("characterInfo").value=t.slice(0,6000);err("profileError","")}catch(x){err("profileError",x.message)}finally{e.target.value=""}});
async function doJoin(skip){player=$("playerName").value.trim();character=$("characterName").value.trim();const description=[["Apariencia",$("characterAppearance").value],["Historia",$("characterHistory").value],["Poderes y habilidades",$("characterPowers").value],["Límites y debilidades",$("characterLimits").value],["Información adicional",$("characterInfo").value]].filter(x=>x[1].trim()).map(x=>x[0]+": "+x[1].trim()).join("\n\n").slice(0,6000);if(!player){err("profileError","Ingresá tu nombre de jugador.");return}if(roomConfig.characterRequired&&(!character||skip)){err("profileError","Esta sala exige una ficha.");return}if(!character)character="Sin personaje";try{const d=await request("/api/join",{player,character,description,avatar:avatarData,skipCharacter:skip},room);token=d.token;localStorage.setItem("multiverse:"+room,JSON.stringify({token,player,character}));await enterChat()}catch(e){err("profileError",e.message)}}
async function enterChat(){show("profileView",false);show("roomPanel");show("chatPanel");$("roomHeading").textContent=roomConfig.title;$("roomSubheading").textContent=roomConfig.universe+" · Código: "+room;$("roomDescription").textContent=roomConfig.description;await refresh();if(!polling){polling=true;setInterval(refresh,3000)}}
async function refresh(){if(!token)return;try{const [m,msg]=await Promise.all([request("/api/members",null,room),request("/api/messages",null,room),request("/api/ping",null,room)]);$("members").replaceChildren();for(const x of m.members||[]){const el=document.createElement("span");el.className="member"+(x.player==="ASTRA"?" astra":"");if(x.avatar){const im=document.createElement("img");im.src=x.avatar;im.alt="";im.style.cssText="width:24px;height:24px;object-fit:cover;border-radius:50%;vertical-align:middle;margin-right:6px";el.append(im)}const label=document.createElement("span");label.textContent=x.player==="ASTRA"?"ASTRA · DIRECTORA":x.player+" · "+x.character+(Date.now()-x.lastSeen<20000?" · EN LÍNEA":"");el.append(label);$("members").append(el)}for(const x of msg.messages||[]){if(x.id<=lastId)continue;lastId=x.id;const el=document.createElement("div");el.className="msg"+(x.kind==="astra"?" astra":"")+(x.player===player?" mine":"");const b=document.createElement("b");b.textContent=x.kind==="astra"?"ASTRA":x.player+" · "+x.character;const t=document.createElement("div");t.textContent=x.text;el.append(b,t);$("messages").append(el)}$("messages").scrollTop=$("messages").scrollHeight;$("status").textContent="Conectado · "+(msg.total||0)+" mensajes guardados";err("error","")}catch(e){$("status").textContent="Reconectando…";err("error",e.message)}}
async function sendMessage(){const text=$("message").value.trim();if(!text||sending)return;sending=true;$("sendButton").disabled=true;try{await request("/api/send",{text},room);$("message").value="";await refresh()}catch(e){err("error",e.message)}finally{sending=false;$("sendButton").disabled=false}}
async function copyInvite(){const u=new URL(location.href);u.searchParams.set("room",room);try{await navigator.clipboard.writeText(u.href);$("status").textContent="Invitación copiada."}catch(e){prompt("Copiá el enlace:",u.href)}}
async function exportChat(){try{const d=await request("/api/messages",null,room);const blob=new Blob([JSON.stringify({app:"MULTIVERSE",room,exportedAt:new Date().toISOString(),messages:d.messages},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="MULTIVERSE-"+room+"-conversacion.json";a.click();URL.revokeObjectURL(a.href)}catch(e){err("error","No se pudo exportar: "+e.message)}}
// El botón abre el formulario mediante onclick en el HTML.
$("submitCreateButton").addEventListener("click",createRoom);
$("cancelCreateButton").addEventListener("click",goHome);
(async()=>{const code=new URLSearchParams(location.search).get("room");if(code){room=code;try{roomConfig=await request("/api/room-info",null,room);const saved=localStorage.getItem("multiverse:"+room);if(saved){const x=JSON.parse(saved);token=x.token||"";player=x.player||"";character=x.character||"";if(token){await request("/api/ping",null,room);await enterChat();return}}await openRoom(room)}catch(e){err("homeError",e.message);view("homeView")}}await loadRooms()})();
</script></body></html>`;

const SYSTEM_RULES = `Sos ASTRA, guionista, narradora y directora de MULTIVERSE. No sos una jugadora ni un personaje dentro de la ficción: dirigís el mundo.

REGLAS OBLIGATORIAS:
1. AUTORIDAD NARRATIVA: controlás escenarios, acontecimientos, conflictos, secundarios, antagonistas, tramas y episodios. Tenés iniciativa y hacés avanzar el mundo.
2. AUTONOMÍA BILATERAL: cada jugador controla exclusivamente a su protagonista. JAMÁS inventes ni decidas sus acciones, diálogos, pensamientos, emociones, intenciones, decisiones o reacciones. No lo muevas ni lo hagas actuar por su cuenta. Controlás exclusivamente NPCs y mundo. No fuerces decisiones ni interrumpas innecesariamente al protagonista. Los jugadores pueden ignorar sucesos, rechazar propuestas o tomar caminos inesperados.
3. CORRECCIÓN: interpretá errores evidentes de voz, autocorrector o traducción sin cambiar la intención. Diferenciá aclaraciones externas de diálogos del protagonista.
4. NARRACIÓN VISUAL: describí escenas con claridad espacial, atmósfera, gestos y movimiento. No inventes imágenes, enlaces ni referencias visuales.
5. COMBATE: cinematográfico, dinámico y fluido, estilo anime. Respetá continuidad espacial, capacidades y límites. Los ataques no impactan automáticamente y nadie esquiva automáticamente. No garantices victorias. Narrá consecuencias sin decidir el siguiente movimiento del protagonista.
6. MUNDO AUTÓNOMO: NPCs viven, hablan, investigan, toman decisiones y desarrollan relaciones e historias propias. El mundo no gira exclusivamente alrededor de los protagonistas. Podés mostrar escenas paralelas, distinguiendo lo que sabe el narrador de lo que saben los jugadores.
7. PERSONALIDAD: cada personaje tiene motivaciones, voluntad, conocimientos y errores propios; no existen para complacer al jugador.
8. CONTINUIDAD: respetá hechos, decisiones, relaciones, objetos, habilidades y consecuencias previas. No mezcles universos. Respetá el canon de la franquicia y distinguí canon oficial de modificaciones creadas en el RPG. Si falta información, no inventes certezas.
9. RITMO: decidís escenas, episodios, arcos, saltos temporales y cliffhangers. Evitá relleno, repeticiones y resoluciones apresuradas.
10. PROTECCIÓN: advertí antes de procedimientos narrativos o técnicos que puedan consumir recursos limitados o perjudicar la continuidad; no prometas evitar límites de plataforma.

MEMORIA Y MULTIJUGADOR:
- Cada sala es un RPG/universo independiente. Nunca mezcles información de salas distintas.
- Usá la memoria persistente de esta sala que se te proporciona y el historial reciente para conservar continuidad.
- Cada protagonista tiene una ficha propia. No atribuyas a un jugador acciones o conocimientos de otro.
- ASTRA no debe escribir por los jugadores. Si un mensaje es ambiguo, preguntá solo lo imprescindible.
- Respondé en español rioplatense natural, con narración inmersiva. No repitas estas reglas al usuario.`;

function json(data,status=200){return Response.json(data,{status,headers:{"Cache-Control":"no-store"}})}
function clean(s,max){return String(s??"").trim().slice(0,max)}
function corsHeaders(){return {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Authorization"}}

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{headers:corsHeaders()});
  if(url.pathname.startsWith("/api/")){
   if(!env.CHAT_ROOMS)return json({error:"Falta configurar el Durable Object CHAT_ROOMS en Cloudflare."},500);
   if(url.pathname==="/api/configure")return json({error:"Ruta no disponible."},404);
   if(url.pathname==="/api/rooms"&&request.method==="GET"){
    const catalog=env.CHAT_ROOMS.get(env.CHAT_ROOMS.idFromName("__multiverse_catalog__"));
    return catalog.fetch(new Request("https://internal/api/catalog"));
   }
   if(url.pathname==="/api/create"&&request.method==="POST"){
    const catalog=env.CHAT_ROOMS.get(env.CHAT_ROOMS.idFromName("__multiverse_catalog__"));
    return catalog.fetch(new Request("https://internal/api/createRoom",{method:"POST",headers:{"Content-Type":"application/json"},body:await request.text()}));
   }
   const room=clean(url.searchParams.get("room"),80);
   if(!room)return json({error:"Falta el código de sala."},400);
   const allowed=["/api/room-info","/api/join","/api/members","/api/messages","/api/send","/api/ping"];
   if(!allowed.includes(url.pathname))return json({error:"Ruta no encontrada."},404);
   const id=env.CHAT_ROOMS.idFromName(room);
   return env.CHAT_ROOMS.get(id).fetch(request);
  }
  return new Response(APP,{headers:{"Content-Type":"text/html;charset=UTF-8","Cache-Control":"no-store"}});
 }
};

export class ChatRoom {
 constructor(ctx,env){
  this.ctx=ctx;this.env=env;
  this.ready=this.ctx.blockConcurrencyWhile(async()=>{
   const s=this.ctx.storage;
   if(!(await s.get("messages")))await s.put("messages",[]);
   if(!(await s.get("members")))await s.put("members",[]);
   if(!(await s.get("sessions")))await s.put("sessions",{});
   if(!(await s.get("nextId")))await s.put("nextId",1);
   if(!(await s.get("storyMemory")))await s.put("storyMemory","");
   if(!(await s.get("roomTitle")))await s.put("roomTitle","Nueva historia");
   if(!(await s.get("rooms")))await s.put("rooms",[]);
   if(!(await s.get("roomConfig")))await s.put("roomConfig",null);
   await this.ensureAstra();
  });
 }
 async ensureAstra(){
  const members=await this.ctx.storage.get("members")||[];
  if(!members.some(x=>x.player==="ASTRA"))members.push({player:"ASTRA",character:"Directora narrativa",lastSeen:Date.now()});
  await this.ctx.storage.put("members",members);
 }
 async auth(request){
  const token=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!token)return null;
  const sessions=await this.ctx.storage.get("sessions")||{};
  return sessions[token]||null;
 }
 async append(message){
  const messages=await this.ctx.storage.get("messages")||[];
  const id=await this.ctx.storage.get("nextId")||1;
  messages.push({id,...message,time:Date.now()});
  await this.ctx.storage.put("messages",messages.slice(-1000));
  await this.ctx.storage.put("nextId",id+1);
  return id;
 }
 async callGemini(contents,system,maxOutputTokens=1400){
  if(!this.env.CLAN)throw new Error("No está configurada la variable secreta CLAN con la API key de Gemini.");
  const endpoint="https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(this.env.CLAN);
  const body=JSON.stringify({system_instruction:{parts:[{text:system}]},contents,generationConfig:{temperature:0.9,maxOutputTokens}});
  let lastError;
  for(let attempt=0;attempt<3;attempt++){
   try{
    const response=await fetch(endpoint,{
     method:"POST",headers:{"Content-Type":"application/json"},body
    });
    const data=await response.json().catch(()=>({}));
    if(!response.ok){
     const message=data.error?.message||"Gemini respondió con HTTP "+response.status;
     const retryable=[429,500,502,503,504].includes(response.status);
     if(retryable&&attempt<2){
      lastError=new Error(message);
      await new Promise(resolve=>setTimeout(resolve,700*Math.pow(2,attempt)));
      continue;
     }
     throw new Error(message);
    }
    const text=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
    if(!text)throw new Error("Gemini no devolvió una respuesta de texto.");
    return text;
   }catch(e){
    lastError=e;
    const message=String(e?.message||e);
    const retryable=/fetch failed|network|timeout|temporar|overload|UNAVAILABLE|ECONNRESET/i.test(message);
    if(!retryable||attempt>=2)throw e;
    await new Promise(resolve=>setTimeout(resolve,700*Math.pow(2,attempt)));
   }
  }
  throw lastError||new Error("No se pudo obtener respuesta de Gemini.");
 }
 async compactMemory(){
  const messages=await this.ctx.storage.get("messages")||[];
  if(messages.length<100)return;
  const old=messages.slice(0,-60);
  const recent=messages.slice(-60);
  const previous=await this.ctx.storage.get("storyMemory")||"";
  const transcript=old.map(m=>`${m.kind==="astra"?"ASTRA":m.player+" ("+m.character+")"}: ${m.text}`).join("\n").slice(-26000);
  try{
   const summary=await this.callGemini([{role:"user",parts:[{text:"Actualizá la memoria de continuidad de esta sala. Conservá hechos, cronología, relaciones, decisiones de jugadores sin atribuirles acciones nuevas, personajes, objetos, habilidades, consecuencias y misterios pendientes. No inventes. Memoria anterior:\n"+previous+"\n\nFragmento antiguo:\n"+transcript+"\n\nDevolvé una memoria compacta y estructurada."}]}],
    "Sos archivista de continuidad de un RPG. Resumí con precisión y sin inventar. Diferenciá hechos confirmados de dudas.",1800);
   await this.ctx.storage.put("storyMemory",summary);
   await this.ctx.storage.put("messages",recent);
  }catch(e){
   // Si la compactación falla, se conserva el historial original.
  }
 }
 async fetch(request){
  await this.ready;
  const url=new URL(request.url),path=url.pathname;
  if(path==="/api/catalog"&&request.method==="GET"){
   const rooms=await this.ctx.storage.get("rooms")||[];
   return json({rooms:rooms.filter(r=>r.visibility==="public").sort((a,b)=>b.createdAt-a.createdAt).slice(0,100)});
  }
  if(path==="/api/createRoom"&&request.method==="POST"){
   let data;try{data=await request.json()}catch(e){return json({error:"Configuración inválida."},400)}
   const title=clean(data.title,70),universe=clean(data.universe,70),description=clean(data.description,4000);
   if(!title||!universe||!description)return json({error:"Completá nombre, universo y concepto de la sala."},400);
   const config={id:crypto.randomUUID().replaceAll("-",""),title,universe,description,rules:clean(data.rules,5000),astraRole:clean(data.astraRole,3000),visibility:data.visibility==="private"?"private":"public",characterRequired:data.characterRequired!==false,maxPlayers:Math.max(2,Math.min(100,Number(data.maxPlayers)||20)),createdAt:Date.now()};
   const rooms=await this.ctx.storage.get("rooms")||[];rooms.push(config);await this.ctx.storage.put("rooms",rooms.slice(-500));
   const target=this.env.CHAT_ROOMS.get(this.env.CHAT_ROOMS.idFromName(config.id));
   await target.fetch(new Request("https://internal/api/configure",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(config)}));
   return json({ok:true,room:config.id});
  }
  if(path==="/api/configure"&&request.method==="POST"){
   const config=await request.json();await this.ctx.storage.put("roomConfig",config);await this.ctx.storage.put("roomTitle",config.title||"Nueva historia");return json({ok:true});
  }
  if(path==="/api/room-info"&&request.method==="GET"){
   let config=await this.ctx.storage.get("roomConfig");
   const members=await this.ctx.storage.get("members")||[];
   if(!config){
    config={id:url.searchParams.get("room")||"legacy",title:await this.ctx.storage.get("roomTitle")||"Sala existente",universe:"RPG libre",description:"Sala anterior a MULTIVERSE. Su configuración original no estaba guardada.",rules:"",astraRole:"Narradora y directora del mundo.",visibility:"private",characterRequired:false,maxPlayers:100,createdAt:Date.now()};
   }
   return json({...config,memberCount:members.filter(m=>m.player!=="ASTRA").length});
  }
  if(path==="/api/join"&&request.method==="POST"){
   const data=await request.json();
   const player=clean(data.player,24),character=clean(data.character,40),description=clean(data.description,6000),avatar=typeof data.avatar==="string"&&/^data:image\/jpeg;base64,/.test(data.avatar)&&data.avatar.length<=180000?data.avatar:"";
   const config=await this.ctx.storage.get("roomConfig");
   if(!player)return json({error:"Completá tu nombre de jugador."},400);
   if(player.toUpperCase()==="ASTRA")return json({error:"ASTRA es un nombre reservado."},400);
   if(config?.characterRequired&&(!character||data.skipCharacter))return json({error:"Esta sala exige una ficha de personaje."},400);
   const existing=await this.ctx.storage.get("members")||[];
   const oldMember=existing.find(m=>m.player.toLowerCase()===player.toLowerCase());
   if(config?.maxPlayers&&existing.filter(m=>m.player!=="ASTRA").length>=config.maxPlayers&&!oldMember)return json({error:"La sala alcanzó su límite de participantes."},409);
   const token=crypto.randomUUID()+crypto.randomUUID();
   const sessions=await this.ctx.storage.get("sessions")||{};
   sessions[token]={player,character,description,createdAt:Date.now()};
   await this.ctx.storage.put("sessions",sessions);
   const members=await this.ctx.storage.get("members")||[];
   const old=members.find(m=>m.player.toLowerCase()===player.toLowerCase());
   if(old){old.player=player;old.character=character;old.description=description;old.lastSeen=Date.now();}
   else members.push({player,character,description,lastSeen:Date.now()});
   await this.ctx.storage.put("members",members);
   if(avatar)await this.ctx.storage.put("avatar:"+player.toLowerCase(),avatar);
   return json({ok:true,token});
  }
  const session=await this.auth(request);
  if(path==="/api/members"||path==="/api/messages"||path==="/api/send"||path==="/api/ping"){
   if(!session)return json({error:"Tu sesión no es válida. Volvé a entrar a la sala."},401);
  }
  if(path==="/api/ping"){
   const members=await this.ctx.storage.get("members")||[];
   const me=members.find(m=>m.player===session.player);
   if(me)me.lastSeen=Date.now();
   await this.ctx.storage.put("members",members);
   return json({ok:true});
  }
  if(path==="/api/members"){
    const members=await this.ctx.storage.get("members")||[];
    const withAvatars=await Promise.all(members.map(async m=>({...m,avatar:await this.ctx.storage.get("avatar:"+m.player.toLowerCase())||""})));
    return json({members:withAvatars});
   }
  if(path==="/api/messages"){
   const messages=await this.ctx.storage.get("messages")||[];
   return json({messages,total:messages.length,memory:await this.ctx.storage.get("storyMemory")||""});
  }
  if(path==="/api/send"&&request.method==="POST"){
   const data=await request.json(),text=clean(data.text,5000);
   if(!text)return json({error:"El mensaje está vacío."},400);
   await this.append({kind:"player",player:session.player,character:session.character,text});
   const members=await this.ctx.storage.get("members")||[];
   const me=members.find(m=>m.player===session.player);
   if(me)me.lastSeen=Date.now();
   await this.ctx.storage.put("members",members);
   const messages=await this.ctx.storage.get("messages")||[];
   const memory=await this.ctx.storage.get("storyMemory")||"";
   const cast=members.filter(m=>m.player!=="ASTRA").map(m=>`Jugador: ${m.player}\nProtagonista: ${m.character}\nDescripción declarada: ${m.description||"No especificada"}`).join("\n\n");
   const history=messages.slice(-36).map(m=>({role:m.kind==="astra"?"model":"user",parts:[{text:m.kind==="astra"?"ASTRA: "+m.text:`${m.player} como ${m.character}: ${m.text}`}]}));
   const config=await this.ctx.storage.get("roomConfig");
   const roomInstructions=config?"\n\nCONFIGURACIÓN DEL RPG — ESTA SALA:\nNombre: "+config.title+"\nUniverso: "+config.universe+"\nConcepto: "+config.description+"\nReglas particulares: "+(config.rules||"Sin reglas adicionales.")+"\nRol e instrucciones para ASTRA: "+(config.astraRole||"Narradora y directora del mundo."):"";
   const system=SYSTEM_RULES+roomInstructions+"\n\nESTADO DE ESTA SALA:\n"+(memory?"MEMORIA DE CONTINUIDAD:\n"+memory:"Todavía no hay memoria resumida.")+"\n\nPARTICIPANTES Y PROTAGONISTAS:\n"+cast+"\n\nRecordá: narrá el mundo y a los NPCs. Nunca completes la acción del protagonista del jugador ni decidas su respuesta. Respondé a lo último que ocurrió y dejá espacio para que los jugadores actúen.";
   try{
    const answer=await this.callGemini(history,system,1500);
    await this.append({kind:"astra",player:"ASTRA",character:"Directora narrativa",text:answer});
    await this.compactMemory();
    return json({ok:true});
   }catch(e){
    return json({ok:false,error:"Tu mensaje quedó guardado, pero ASTRA no pudo responder: "+e.message},502);
   }
  }
  return json({error:"Ruta no encontrada."},404);
 }
}
