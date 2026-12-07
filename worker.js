
const HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>CLAN — Astra Roleplay</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#10131b;color:#f3f4f6;font-family:Arial,sans-serif}
main{max-width:900px;margin:auto;padding:22px}
.panel{background:#1b2030;border:1px solid #30394d;border-radius:14px;padding:16px;margin:14px 0}
input,button{padding:12px;border-radius:9px;border:1px solid #46516a;font-size:15px}
input{background:#101522;color:white}
button{background:#6579ff;color:white;border:0;cursor:pointer}
button:disabled{opacity:.5}
.row{display:flex;gap:8px;flex-wrap:wrap}
.row input{flex:1;min-width:150px}
#messages{height:390px;overflow:auto;display:flex;flex-direction:column;gap:9px}
.msg{background:#252c3d;padding:11px;border-radius:10px;overflow-wrap:anywhere}
.msg strong{display:block;color:#aab8ff;margin-bottom:5px}
#members{display:flex;gap:8px;flex-wrap:wrap}
.member{background:#303951;padding:8px 12px;border-radius:20px}
#status{color:#aab8ff;font-size:13px;overflow-wrap:anywhere}
#share{margin:8px 0 16px}
</style>
</head>
<body>
<main>
<h1>CLAN</h1>
<p>Una sala. Todos conectados.</p>

<section class="panel" id="entry">
<h3>Entrar a CLAN</h3>
<div class="row">
<input id="username" placeholder="Tu nombre">
<input id="room" value="general" placeholder="Nombre de sala">
<button id="join">ENTRAR</button>
</div>
</section>

<section class="panel" id="chat" hidden>
<h3>SALA: <span id="roomTitle"></span></h3>
<button id="share">COMPARTIR INVITACIÓN</button>
<p id="status">Conectando...</p>
<h3>PARTICIPANTES</h3>
<div id="members"></div>
<h3>MENSAJES</h3>
<div id="messages"></div>
<div class="row" style="margin-top:12px">
<input id="message" placeholder="Escribí un mensaje...">
<button id="send">ENVIAR</button>
</div>
</section>
</main>

<script>
let username="",room="",lastId=0,busy=false,refreshTimer=null;
const $=id=>document.getElementById(id);

const params=new URLSearchParams(location.search);
if(params.get("room"))$("room").value=params.get("room");

async function api(path,data){
 const r=await fetch(path,{
  method:data?"POST":"GET",
  headers:data?{"Content-Type":"application/json"}:{},
  body:data?JSON.stringify(data):undefined
 });
 let result;
 try{result=await r.json()}
 catch{throw new Error("El servidor devolvió una respuesta inválida")}
 if(!r.ok)throw new Error(result.error||"Error de conexión");
 return result;
}

async function share(){
 const invite=new URL(location.href);
 invite.search="";
 invite.searchParams.set("room",room);
 try{
  await navigator.clipboard.writeText(invite.toString());
  $("status").textContent="¡INVITACIÓN COPIADA! Compartí el enlace con tus amigos.";
 }catch(e){
  prompt("Copiá este enlace para invitar a tus amigos:",invite.toString());
 }
}

function addMessage(m){
 if(document.querySelector('[data-id="'+m.id+'"]'))return;
 const el=document.createElement("div");
 el.className="msg";
 el.dataset.id=m.id;
 const name=document.createElement("strong");
 name.textContent=(m.sender||"").toUpperCase();
 const content=document.createElement("div");
 content.textContent=m.text||"";
 el.append(name,content);
 $("messages").appendChild(el);
 $("messages").scrollTop=$("messages").scrollHeight;
}

async function refresh(){
 try{
  const [messages,members]=await Promise.all([
   api("/api/messages?room="+encodeURIComponent(room)+"&after="+lastId),
   api("/api/members?room="+encodeURIComponent(room))
  ]);
  for(const m of messages.messages||[]){
   addMessage(m);
   lastId=Math.max(lastId,Number(m.id)||0);
  }
  $("members").replaceChildren();
  for(const m of members.members||[]){
   const el=document.createElement("span");
   el.className="member";
   el.textContent=(m.name||m).toString().toUpperCase();
   $("members").appendChild(el);
  }
  if(!$("status").dataset.error){
   $("status").textContent="Conectado como "+username;
  }
 }catch(e){
  $("status").textContent="ERROR DE CONEXIÓN: "+e.message;
  $("status").dataset.error="1";
 }
}

async function join(){
 username=$("username").value.trim().toLocaleUpperCase("es-UY");
 room=$("room").value.trim().toLowerCase()||"general";
 if(!username){alert("Escribí tu nombre.");return}
 if(username==="ASTRA"){alert("Ese nombre está reservado para Astra.");return}
 try{
  await api("/api/join",{room,name:username});
  $("entry").hidden=true;
  $("chat").hidden=false;
  $("roomTitle").textContent=room.toUpperCase();
  $("status").dataset.error="";
  await refresh();
  if(refreshTimer)clearInterval(refreshTimer);
  refreshTimer=setInterval(refresh,1800);
 }catch(e){alert("No se pudo entrar: "+e.message)}
}

async function send(){
 const text=$("message").value.trim();
 if(!text||busy)return;
 busy=true;
 $("send").disabled=true;
 $("status").dataset.error="";
 $("status").textContent="Mensaje enviado. ASTRA está procesando...";
 try{
  $("message").value="";
  const result=await api("/api/send",{
   room,name:username,text,clientId:crypto.randomUUID()
  });
  await refresh();
  if(result.astraError){
   $("status").dataset.error="1";
   $("status").textContent="ASTRA NO PUDO RESPONDER: "+result.astraError;
  }else{
   $("status").dataset.error="";
   $("status").textContent="Conectado como "+username+" · Respuesta de ASTRA recibida o procesada.";
  }
 }catch(e){
  $("status").dataset.error="1";
  $("status").textContent="ERROR AL ENVIAR: "+e.message;
 }finally{
  busy=false;
  $("send").disabled=false;
 }
}

$("join").addEventListener("click",join);
$("send").addEventListener("click",send);
$("share").addEventListener("click",share);
$("message").addEventListener("keydown",e=>{
 if(e.key==="Enter")send();
});
</script>
</body>
</html>`;

export default {
 async fetch(request,env){
  const url=new URL(request.url);
  const cors={
   "Access-Control-Allow-Origin":"*",
   "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
   "Access-Control-Allow-Headers":"Content-Type"
  };
  const respond=(data,status=200)=>new Response(JSON.stringify(data),{
   status,headers:{"Content-Type":"application/json",...cors}
  });

  if(request.method==="OPTIONS")return new Response(null,{headers:cors});
  if(url.pathname==="/"&&request.method==="GET")
   return new Response(HTML,{headers:{"Content-Type":"text/html;charset=UTF-8"}});

  if(!env.CHAT_ROOMS)
   return respond({error:"Falta el binding CHAT_ROOMS en Cloudflare."},500);

  if(url.pathname==="/api/join"&&request.method==="POST"){
   const data=await request.json();
   const name=String(data.name||"").trim().toLocaleUpperCase("es-UY");
   const room=String(data.room||"general").trim().toLowerCase();
   if(!name||name==="ASTRA")return respond({error:"Nombre inválido"},400);
   const stub=env.CHAT_ROOMS.get(env.CHAT_ROOMS.idFromName(room));
   return stub.fetch("https://room/join",{
    method:"POST",body:JSON.stringify({name})
   });
  }

  if(url.pathname==="/api/members"||url.pathname==="/api/messages"){
   const room=(url.searchParams.get("room")||"general").trim().toLowerCase();
   const stub=env.CHAT_ROOMS.get(env.CHAT_ROOMS.idFromName(room));
   const path=url.pathname==="/api/members"
    ?"/members"
    :"/messages?after="+Number(url.searchParams.get("after")||0);
   return stub.fetch("https://room"+path);
  }

  if(url.pathname==="/api/send"&&request.method==="POST"){
   const data=await request.json();
   const name=String(data.name||"").trim().toLocaleUpperCase("es-UY");
   const text=String(data.text||"").trim();
   const room=String(data.room||"general").trim().toLowerCase();
   if(!name||!text)return respond({error:"Mensaje vacío"},400);
   if(name==="ASTRA")return respond({error:"Nombre reservado"},400);

   const stub=env.CHAT_ROOMS.get(env.CHAT_ROOMS.idFromName(room));
   const savedResponse=await stub.fetch("https://room/send",{
    method:"POST",
    body:JSON.stringify({sender:name,text,clientId:data.clientId})
   });
   const saved=await savedResponse.json();

   if(!env.CLAN)
    return respond({ok:true,astraError:"No se encontró el secreto CLAN en Cloudflare."});

   try{
    const historyResponse=await stub.fetch("https://room/messages?after=0");
    const history=await historyResponse.json();
    const transcript=(history.messages||[])
     .slice(-35)
     .map(m=>m.sender+": "+m.text)
     .join("\n");

    const aiResponse=await fetch(
     "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(env.CLAN),
     {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
       system_instruction:{
        parts:[{text:"Tu nombre es ASTRA. Sos una participante real de la sala CLAN. Respondé en español rioplatense, con naturalidad y personalidad. No te hagas pasar por otros participantes. Leé el historial y contestá al último mensaje. No repitas literalmente el mensaje del usuario. Tu nombre visible es ASTRA."}]
       },
       contents:[{
        role:"user",
        parts:[{text:"Historial de la sala:\n"+transcript+"\n\nRespondé como ASTRA al último mensaje."}]
       }]
      })
     }
    );

    const result=await aiResponse.json();
    if(!aiResponse.ok)
     throw new Error(result.error?.message||"Error HTTP de Gemini: "+aiResponse.status);

    const answer=result.candidates?.[0]?.content?.parts
     ?.map(p=>p.text||"").join("").trim();

    if(!answer)
     throw new Error("Gemini respondió, pero no generó texto. Revisá el estado del modelo o la respuesta.");

    const astraResponse=await stub.fetch("https://room/send",{
     method:"POST",
     body:JSON.stringify({
      sender:"ASTRA",
      text:answer,
      clientId:"astra-"+saved.id
     })
    });
    if(!astraResponse.ok)
     throw new Error("Gemini respondió, pero no se pudo guardar el mensaje de ASTRA.");

    return respond({ok:true,astraResponded:true});
   }catch(e){
    return respond({ok:true,astraError:String(e.message||e)});
   }
  }

  return respond({error:"Ruta no encontrada"},404);
 }
};

export class ChatRoom{
 constructor(ctx,env){
  this.ctx=ctx;
  this.env=env;
  this.ready=this.ctx.blockConcurrencyWhile(async()=>{
   this.members=await this.ctx.storage.get("members")||[];
   this.messages=await this.ctx.storage.get("messages")||[];
   this.nextId=await this.ctx.storage.get("nextId")||1;
   this.sent=await this.ctx.storage.get("sent")||[];
   this.ensureAstra();
   await this.save();
  });
 }

 ensureAstra(){
  if(!this.members.some(m=>m.name==="ASTRA"))
   this.members.push({name:"ASTRA"});
 }

 async fetch(request){
  await this.ready;
  const url=new URL(request.url);

  if(url.pathname==="/join"){
   const data=await request.json();
   const name=String(data.name||"").trim().toLocaleUpperCase("es-UY");
   if(name&&!this.members.some(m=>m.name===name))
    this.members.push({name});
   this.ensureAstra();
   await this.save();
   return Response.json({ok:true});
  }

  if(url.pathname==="/members"){
   this.ensureAstra();
   await this.save();
   return Response.json({members:this.members});
  }

  if(url.pathname==="/send"){
   const data=await request.json();
   if(data.clientId&&this.sent.includes(data.clientId))
    return Response.json({ok:true,duplicate:true});

   const message={
    id:this.nextId++,
    sender:String(data.sender||"").toLocaleUpperCase("es-UY"),
    text:String(data.text||""),
    time:Date.now()
   };
   this.messages.push(message);
   if(data.clientId)this.sent.push(data.clientId);
   if(this.sent.length>500)this.sent=this.sent.slice(-300);
   this.ensureAstra();
   await this.save();
   return Response.json({ok:true,id:message.id});
  }

  if(url.pathname==="/messages"){
   const after=Number(url.searchParams.get("after")||0);
   return Response.json({
    messages:this.messages.filter(m=>m.id>after)
   });
  }

  return Response.json({error:"Ruta desconocida"},{status:404});
 }

 async save(){
  await this.ctx.storage.put("members",this.members);
  await this.ctx.storage.put("messages",this.messages);
  await this.ctx.storage.put("nextId",this.nextId);
  await this.ctx.storage.put("sent",this.sent);
 }
}
