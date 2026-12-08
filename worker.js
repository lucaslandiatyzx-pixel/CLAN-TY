const APP = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CLAN — ASTRA ROLEPLAY</title>
<style>
:root{color-scheme:dark}*{box-sizing:border-box}body{margin:0;background:#0d111b;color:#eef1fb;font:15px system-ui,Arial}
header{padding:18px 22px;background:#171e2d;border-bottom:1px solid #303a50;display:flex;justify-content:space-between;align-items:center;gap:12px}
h1{margin:0;letter-spacing:4px;font-size:25px}small,.muted{color:#9ba8c5}
main{max-width:1050px;margin:auto;padding:18px}.panel{background:#171e2d;border:1px solid #303a50;border-radius:14px;padding:16px;margin-bottom:14px}
input,textarea,button{font:inherit;border-radius:9px;padding:11px;border:1px solid #3b4862}
input,textarea{background:#0d111b;color:#fff;width:100%;margin:6px 0}button{background:#7185f4;color:#fff;border:0;font-weight:700;cursor:pointer}button:disabled{opacity:.5}
.row{display:flex;gap:8px;align-items:center}.row>*{min-width:0}.grow{flex:1}.hidden{display:none!important}
#messages{height:48vh;min-height:280px;overflow:auto;display:flex;flex-direction:column;gap:10px;padding:4px}
.msg{background:#252f43;padding:11px 13px;border-radius:12px;max-width:92%;overflow-wrap:anywhere;white-space:pre-wrap}
.msg.mine{align-self:flex-end;background:#344c78}.msg.astra{border:1px solid #876fd0;background:#302747}
.msg b{display:block;color:#c5d2ff;margin-bottom:5px}.msg.astra b{color:#ddc9ff}
.member{display:inline-block;background:#26334a;border-radius:20px;padding:6px 10px;margin:3px;font-size:13px}.member.astra{background:#49396b}
#status,#error{font-size:13px;margin-top:8px}#status{color:#a8b5d2}#error{color:#ff9696}
@media(max-width:600px){header{padding:14px}main{padding:10px}.row.mobile{flex-direction:column;align-items:stretch}#messages{height:52vh}}
</style></head><body>
<header><div><h1>CLAN</h1><small>ASTRA ROLEPLAY · MULTIJUGADOR</small></div><small id="roomLabel">Sin sala</small></header>
<main>
<section class="panel" id="start">
<h3>CREAR O ENTRAR A UNA SALA</h3>
<div class="row mobile"><button onclick="createRoom()">CREAR SALA NUEVA</button><input id="roomInput" class="grow" placeholder="Código de sala"><button onclick="enterRoom()">ENTRAR</button></div>
<div id="startError" class="muted"></div>
</section>
<section class="panel hidden" id="profile">
<h3>TU PARTICIPANTE</h3>
<input id="playerName" maxlength="24" placeholder="Tu nombre de jugador">
<input id="characterName" maxlength="40" placeholder="Nombre de tu protagonista">
<textarea id="characterInfo" rows="3" maxlength="2500" placeholder="Descripción, habilidades, límites y datos de tu protagonista (opcional)"></textarea>
<button onclick="joinRoom()">UNIRME A LA SALA</button><div id="profileError" class="muted"></div>
</section>
<section class="panel hidden" id="roomPanel">
<div class="row mobile" style="justify-content:space-between"><h3 style="margin:0">SALA Y PARTICIPANTES</h3><div class="row"><button onclick="copyInvite()">INVITAR</button><button onclick="exportChat()">EXPORTAR</button></div></div>
<div id="members"></div><div id="status">Conectando…</div><div id="error"></div>
</section>
<section class="panel hidden" id="chatPanel"><h3>HISTORIA</h3><div id="messages"></div>
<div class="row mobile" style="margin-top:12px"><input id="message" class="grow" maxlength="5000" placeholder="Escribí lo que hace o dice tu protagonista…" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();sendMessage()}"><button id="sendButton" onclick="sendMessage()">ENVIAR</button></div>
<p class="muted">ASTRA dirige el mundo y sus personajes. Vos controlás exclusivamente a tu protagonista.</p></section>
</main>
<script>
let room=new URLSearchParams(location.search).get("room")||"";
let token="",player="",character="",lastId=0,polling=false,sending=false;
const $=id=>document.getElementById(id);
function show(id,on=true){$(id).classList.toggle("hidden",!on)}
function err(id,msg){$(id).textContent=msg||""}
async function call(path,body=null,auth=true){
 const headers={"Content-Type":"application/json"};
 if(auth&&token)headers.Authorization="Bearer "+token;
 const res=await fetch(path+(path.includes("?")?"&":"?")+"room="+encodeURIComponent(room),{method:body?"POST":"GET",headers,body:body?JSON.stringify(body):undefined});
 const data=await res.json().catch(()=>({error:"Respuesta inválida"}));
 if(!res.ok)throw new Error(data.error||"Error "+res.status);
 return data;
}
async function createRoom(){
 try{const r=await fetch("/api/create",{method:"POST"});const d=await r.json();if(!r.ok)throw Error(d.error||"No se pudo crear la sala");room=d.room;history.replaceState(null,"","?room="+encodeURIComponent(room));beginProfile();}
 catch(e){err("startError",e.message)}
}
function enterRoom(){const value=$("roomInput").value.trim();if(!value){err("startError","Ingresá un código de sala.");return}room=value;history.replaceState(null,"","?room="+encodeURIComponent(room));beginProfile()}
function beginProfile(){err("startError","");$("roomLabel").textContent="Sala "+room;show("start",false);show("profile");}
async function joinRoom(){
 player=$("playerName").value.trim();character=$("characterName").value.trim();const description=$("characterInfo").value.trim();
 if(!player||!character){err("profileError","Completá tu nombre y el de tu protagonista.");return}
 try{
  const d=await call("/api/join",{player,character,description},false);token=d.token;
  localStorage.setItem("clan:"+room,JSON.stringify({token,player,character}));
  show("profile",false);show("roomPanel");show("chatPanel");$("roomLabel").textContent="Sala "+room;
  await refresh();if(!polling){polling=true;setInterval(refresh,2500)}
 }catch(e){err("profileError",e.message)}
}
async function refresh(){
 if(!token)return;
 try{
  const [m,msg]=await Promise.all([call("/api/members"),call("/api/messages"),call("/api/ping")]);
  $("members").replaceChildren();
  for(const x of m.members||[]){const el=document.createElement("span");el.className="member"+(x.player==="ASTRA"?" astra":"");el.textContent=x.player==="ASTRA"?"ASTRA · DIRECTORA":x.player+" · "+x.character+(Date.now()-x.lastSeen<20000?" · EN LÍNEA":"");$("members").append(el)}
  for(const x of msg.messages||[]){if(x.id<=lastId)continue;lastId=x.id;const el=document.createElement("div");el.className="msg"+(x.kind==="astra"?" astra":"")+(x.player===player?" mine":"");const b=document.createElement("b");b.textContent=x.kind==="astra"?"ASTRA":x.player+" · "+x.character;const t=document.createElement("div");t.textContent=x.text;el.append(b,t);$("messages").append(el)}
  $("messages").scrollTop=$("messages").scrollHeight;$("status").textContent="Conectado · "+(msg.total||0)+" mensajes guardados";err("error","");
 }catch(e){$("status").textContent="Reconectando…";err("error",e.message)}
}
async function sendMessage(){
 const text=$("message").value.trim();if(!text||sending)return;sending=true;$("sendButton").disabled=true;
 try{await call("/api/send",{text});$("message").value="";await refresh()}
 catch(e){err("error",e.message)}
 finally{sending=false;$("sendButton").disabled=false}
}
async function copyInvite(){const u=new URL(location.href);u.searchParams.set("room",room);try{await navigator.clipboard.writeText(u.href);$("status").textContent="Invitación copiada."}catch(e){prompt("Copiá el enlace:",u.href)}}
async function exportChat(){
 try{const d=await call("/api/messages");const payload={app:"CLAN — ASTRA ROLEPLAY",room,exportedAt:new Date().toISOString(),messages:d.messages};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="CLAN-"+room+"-conversacion.json";a.click();URL.revokeObjectURL(a.href)}
 catch(e){err("error","No se pudo exportar: "+e.message)}
}
(async()=>{if(room){$("roomInput").value=room;beginProfile();const saved=localStorage.getItem("clan:"+room);if(saved){try{const x=JSON.parse(saved);$("playerName").value=x.player||"";$("characterName").value=x.character||"";token=x.token||"";player=x.player||"";character=x.character||"";if(token){const me=await call("/api/ping");show("profile",false);show("roomPanel");show("chatPanel");await refresh();if(!polling){polling=true;setInterval(refresh,2500)}}}catch(e){token="";localStorage.removeItem("clan:"+room)}}}})();
</script></body></html>`;

const SYSTEM_RULES = `Sos ASTRA, guionista, narradora y directora de CLAN — Astra Roleplay. No sos una jugadora ni un personaje dentro de la ficción: dirigís el mundo.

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
  if(url.pathname==="/api/create"&&request.method==="POST"){
   const room=crypto.randomUUID().replaceAll("-","").slice(0,12);
   return json({ok:true,room});
  }
  if(url.pathname.startsWith("/api/")){
   if(!env.CHAT_ROOMS)return json({error:"Falta configurar el Durable Object CHAT_ROOMS en Cloudflare."},500);
   const room=clean(url.searchParams.get("room"),80);
   if(!room)return json({error:"Falta el código de sala."},400);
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
  if(path==="/api/join"&&request.method==="POST"){
   const data=await request.json();
   const player=clean(data.player,24),character=clean(data.character,40),description=clean(data.description,2500);
   if(!player||!character)return json({error:"Completá el nombre del jugador y el de tu protagonista."},400);
   if(player.toUpperCase()==="ASTRA")return json({error:"ASTRA es un nombre reservado."},400);
   const token=crypto.randomUUID()+crypto.randomUUID();
   const sessions=await this.ctx.storage.get("sessions")||{};
   sessions[token]={player,character,description,createdAt:Date.now()};
   await this.ctx.storage.put("sessions",sessions);
   const members=await this.ctx.storage.get("members")||[];
   const old=members.find(m=>m.player===player);
   if(old){old.character=character;old.description=description;old.lastSeen=Date.now();}
   else members.push({player,character,description,lastSeen:Date.now()});
   await this.ctx.storage.put("members",members);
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
  if(path==="/api/members")return json({members:await this.ctx.storage.get("members")||[]});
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
   const system=SYSTEM_RULES+"\n\nESTADO DE ESTA SALA:\n"+(memory?"MEMORIA DE CONTINUIDAD:\n"+memory:"Todavía no hay memoria resumida.")+"\n\nPARTICIPANTES Y PROTAGONISTAS:\n"+cast+"\n\nRecordá: narrá el mundo y a los NPCs. Nunca completes la acción del protagonista del jugador ni decidas su respuesta. Respondé a lo último que ocurrió y dejá espacio para que los jugadores actúen.";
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
