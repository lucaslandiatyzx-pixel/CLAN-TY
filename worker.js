
const HTML = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>CLAN — Astra Roleplay</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#10131c;color:#f1f3fa;font-family:Arial,sans-serif}
header{padding:18px;background:#191e2b;border-bottom:1px solid #30384b}
h1{margin:0;font-size:25px;letter-spacing:3px}
small{color:#9ca8c4}
main{max-width:1000px;margin:auto;padding:18px}
.panel{background:#191e2b;border:1px solid #30384b;border-radius:14px;padding:15px;margin-bottom:14px}
input,button{font:inherit;border-radius:9px;padding:12px;border:1px solid #3b4660}
input{background:#10131c;color:white;width:100%;margin:8px 0}
button{background:#6579e8;color:white;border:0;font-weight:bold;cursor:pointer}
button:disabled{opacity:.5}
#members{display:flex;gap:8px;flex-wrap:wrap}
.member{background:#252d40;border-radius:20px;padding:7px 12px;font-size:13px}
.member.astra{background:#493d70;color:#e7dcff}
#messages{height:48vh;min-height:280px;overflow:auto;display:flex;flex-direction:column;gap:10px}
.msg{background:#252d40;padding:11px 13px;border-radius:12px;max-width:90%;overflow-wrap:anywhere}
.msg.mine{align-self:flex-end;background:#344a76}
.msg.astra{border:1px solid #8b70d5;background:#302747}
.msg b{display:block;margin-bottom:5px;color:#b8c7ff}
.msg.astra b{color:#d7bfff}
#sendrow{display:flex;gap:8px}
#sendrow input{flex:1;min-width:0}
#status{color:#9ca8c4;font-size:13px;margin-top:8px;overflow-wrap:anywhere}
#error{color:#ff8585;font-size:13px;margin-top:8px;overflow-wrap:anywhere}
.hidden{display:none}
</style>
</head>
<body>
<header>
<h1>CLAN</h1>
<small>ASTRA ROLEPLAY — SALA COMPARTIDA</small>
</header>
<main>
<section class="panel" id="joinPanel">
<h3>ENTRAR A LA SALA</h3>
<input id="name" maxlength="24" placeholder="Tu nombre">
<button id="joinBtn" onclick="join()">ENTRAR</button>
<div id="joinError"></div>
</section>

<section class="panel hidden" id="chatPanel">
<div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap">
<h3 style="margin:0">PARTICIPANTES</h3>
<button onclick="share()">COMPARTIR INVITACIÓN</button>
<button onclick="exportConversation()">EXPORTAR CONVERSACIÓN</button>
</div>
<div id="members" style="margin-top:12px"></div>
<div id="status">Conectando...</div>
<div id="error"></div>
</section>

<section class="panel hidden" id="messagesPanel">
<h3>CHAT</h3>
<div id="messages"></div>
<div id="sendrow" style="margin-top:12px">
<input id="message" maxlength="2000" placeholder="Escribí un mensaje..." onkeydown="if(event.key==='Enter')send()">
<button id="sendBtn" onclick="send()">ENVIAR</button>
</div>
</section>
</main>

<script>
let username="";
let room=new URLSearchParams(location.search).get("room")||"principal";
let lastId=0;
let busy=false;

const $=id=>document.getElementById(id);

async function api(path,body){
 const options=body?{
  method:"POST",
  headers:{"Content-Type":"application/json"},
  body:JSON.stringify(body)
 }:{};
 const response=await fetch(path+"?room="+encodeURIComponent(room),options);
 const data=await response.json().catch(()=>({error:"Respuesta inválida del servidor"}));
 if(!response.ok)throw new Error(data.error||"Error del servidor");
 return data;
}

async function join(){
 const name=$("name").value.trim().toUpperCase();
 if(!name){$("joinError").textContent="Escribí un nombre.";return}
 $("joinBtn").disabled=true;
 $("joinError").textContent="Entrando...";
 try{
  const result=await api("/api/join",{name});
  username=name;
  $("joinPanel").classList.add("hidden");
  $("chatPanel").classList.remove("hidden");
  $("messagesPanel").classList.remove("hidden");
  $("joinError").textContent="";
  await refresh();
  setInterval(refresh,1800);
 }catch(e){
  $("joinError").textContent=e.message;
  $("joinBtn").disabled=false;
 }
}

async function refresh(){
 try{
  const [membersData,messagesData]=await Promise.all([
   api("/api/members"),
   api("/api/messages")
  ]);

  $("members").innerHTML="";
  for(const member of membersData.members||[]){
   const el=document.createElement("span");
   el.className="member"+(member.name==="ASTRA"?" astra":"");
   el.textContent=member.name+(member.online?" · EN LÍNEA":"");
   $("members").appendChild(el);
  }

  for(const msg of messagesData.messages||[]){
   if(msg.id<=lastId)continue;
   lastId=msg.id;
   const el=document.createElement("div");
   el.className="msg"+(msg.name==="ASTRA"?" astra":"")+(msg.name===username?" mine":"");
   const author=document.createElement("b");
   author.textContent=msg.name;
   const content=document.createElement("div");
   content.textContent=msg.text;
   el.append(author,content);
   $("messages").appendChild(el);
  }

  $("messages").scrollTop=$("messages").scrollHeight;
  $("status").textContent="Sala: "+room+" · Conectado";
  $("error").textContent="";
 }catch(e){
  $("status").textContent="Intentando reconectar...";
  $("error").textContent=e.message;
 }
}

async function send(){
 const text=$("message").value.trim();
 if(!text||busy)return;
 busy=true;
 $("sendBtn").disabled=true;
 $("error").textContent="";
 try{
  await api("/api/send",{name:username,text});
  $("message").value="";
  await refresh();
 }catch(e){
  $("error").textContent=e.message;
 }
 busy=false;
 $("sendBtn").disabled=false;
}

async function exportConversation(){
 try{
  $("error").textContent="";
  $("status").textContent="Preparando la exportación...";
  const data=await api("/api/messages");
  const messages=data.messages||[];
  const safeRoom=room.replace(/[^a-z0-9_-]/gi,"_").slice(0,60)||"sala";
  const exportedAt=new Date().toISOString();
  const json={
   app:"CLAN — Astra Roleplay",
   formatVersion:1,
   room:room,
   exportedAt,
   messageCount:messages.length,
   messages
  };
  const download=(blob,filename)=>{
   const url=URL.createObjectURL(blob);
   const link=document.createElement("a");
   link.href=url;
   link.download=filename;
   document.body.appendChild(link);
   link.click();
   link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
  };
  download(
   new Blob([JSON.stringify(json,null,2)],{type:"application/json;charset=utf-8"}),
   "CLAN-"+safeRoom+"-conversacion.json"
  );
  const escapeHTML=value=>String(value==null?"":value).replace(/[&<>"']/g,ch=>({
   "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
  const getMedia=msg=>{
   const values=[];
   if(msg.image)values.push(msg.image);
   if(Array.isArray(msg.images))values.push(...msg.images);
   if(Array.isArray(msg.attachments))values.push(...msg.attachments);
   return values.map(item=>{
    if(typeof item==="string")return item;
    if(item&&typeof item==="object")return item.dataUrl||item.data||item.url||"";
    return "";
   }).filter(src=>typeof src==="string"&&/^(data:image\\/|https?:\\/\\/)/i.test(src));
  };
  const articles=messages.map(msg=>{
   const media=getMedia(msg).map(src=>"<img src=\\""+escapeHTML(src)+"\\" alt=\\"Imagen adjunta\\">").join("\\n");
   const date=msg.time?new Date(msg.time):null;
   const dateText=date&&!Number.isNaN(date.getTime())?date.toLocaleString("es-UY"):"Fecha no disponible";
   return "<article><header><strong>"+escapeHTML(msg.name||"Participante")+
    "</strong><time>"+escapeHTML(dateText)+"</time></header><p>"+
    escapeHTML(msg.text||"")+"</p>"+media+"</article>";
  }).join("\\n");
  const html="<!doctype html><html lang=\\"es\\"><head><meta charset=\\"utf-8\\"><meta name=\\"viewport\\" content=\\"width=device-width,initial-scale=1\\"><title>CLAN — "+
   escapeHTML(room)+"</title><style>body{font:16px/1.5 system-ui,Arial;max-width:920px;margin:32px auto;padding:0 16px;background:#10131c;color:#f1f3fa}h1{overflow-wrap:anywhere}article{background:#252d40;border:1px solid #3b4660;border-radius:12px;padding:14px;margin:14px 0;overflow-wrap:anywhere}article header{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;color:#c8d3f2}time{font-size:12px;color:#9ca8c4}p{white-space:pre-wrap}img{display:block;max-width:100%;height:auto;margin:12px 0;border-radius:8px}</style></head><body><h1>CLAN — "+
   escapeHTML(room)+"</h1><p>Exportado: "+escapeHTML(new Date(exportedAt).toLocaleString("es-UY"))+" · "+messages.length+" mensajes</p>"+
   articles+"</body></html>";
  download(new Blob([html],{type:"text/html;charset=utf-8"}),"CLAN-"+safeRoom+"-conversacion.html");
  $("status").textContent="Exportación lista: se descargaron el JSON y el HTML con las imágenes disponibles.";
 }catch(e){
  $("error").textContent="No se pudo exportar: "+(e.message||String(e));
  $("status").textContent="Falló la exportación.";
 }
}

async function share(){
 const url=new URL(location.href);
 url.searchParams.set("room",room);
 try{
  await navigator.clipboard.writeText(url.toString());
  $("status").textContent="¡Invitación copiada! Compartí el enlace.";
 }catch(e){
  prompt("Copiá este enlace para invitar:",url.toString());
 }
}
</script>
</body>
</html>`;

export default {
 async fetch(request,env){
  const url=new URL(request.url);

  if(url.pathname.startsWith("/api/")){
   const roomName=(url.searchParams.get("room")||"principal").slice(0,80);
   const id=env.CHAT_ROOMS.idFromName(roomName);
   const stub=env.CHAT_ROOMS.get(id);
   return stub.fetch(request);
  }

  return new Response(HTML,{
   headers:{"Content-Type":"text/html;charset=UTF-8"}
  });
 }
};

export class ChatRoom {
 constructor(ctx,env){
  this.ctx=ctx;
  this.env=env;
  this.ready=this.ctx.blockConcurrencyWhile(async()=>{
   const storage=this.ctx.storage;
   if(!await storage.get("members"))await storage.put("members",[]);
   if(!await storage.get("messages"))await storage.put("messages",[]);
   if(!await storage.get("nextId"))await storage.put("nextId",1);
   if(!await storage.get("sent"))await storage.put("sent",[]);
   await this.ensureAstra();
  });
 }

 async ensureAstra(){
  const members=await this.ctx.storage.get("members")||[];
  if(!members.some(m=>m.name==="ASTRA")){
   members.push({name:"ASTRA",online:true});
   await this.ctx.storage.put("members",members);
  }
 }

 async fetch(request){
  await this.ready;
  const url=new URL(request.url);
  const path=url.pathname;

  if(path==="/api/join"&&request.method==="POST"){
   const data=await request.json();
   const name=String(data.name||"").trim().toUpperCase().slice(0,24);
   if(!name)return Response.json({error:"Nombre inválido."},{status:400});
   if(name==="ASTRA")return Response.json({error:"Ese nombre está reservado para ASTRA."},{status:400});

   const members=await this.ctx.storage.get("members")||[];
   const existing=members.find(m=>m.name===name);
   if(existing)existing.online=true;
   else members.push({name,online:true});
   await this.ctx.storage.put("members",members);
   return Response.json({ok:true,name});
  }

  if(path==="/api/members"){
   await this.ensureAstra();
   return Response.json({members:await this.ctx.storage.get("members")||[]});
  }

  if(path==="/api/messages"){
   return Response.json({messages:await this.ctx.storage.get("messages")||[]});
  }

  if(path==="/api/send"&&request.method==="POST"){
   const data=await request.json();
   const name=String(data.name||"").trim().toUpperCase().slice(0,24);
   const text=String(data.text||"").trim().slice(0,2000);
   if(!name||!text)return Response.json({error:"Mensaje vacío."},{status:400});
   if(name==="ASTRA")return Response.json({error:"Nombre reservado."},{status:400});

   const members=await this.ctx.storage.get("members")||[];
   if(!members.some(m=>m.name===name)){
    members.push({name,online:true});
    await this.ctx.storage.put("members",members);
   }

   const messages=await this.ctx.storage.get("messages")||[];
   const nextId=await this.ctx.storage.get("nextId")||1;
   const userMessage={id:nextId,name,text,time:Date.now()};
   messages.push(userMessage);
   await this.ctx.storage.put("messages",messages.slice(-300));
   await this.ctx.storage.put("nextId",nextId+1);

   let astraError=null;
   try{
    const history=messages.slice(-30).map(m=>({
     role:m.name==="ASTRA"?"model":"user",
     parts:[{text:m.name+": "+m.text}]
    }));

    const prompt={
     system_instruction:{
      parts:[{
       text:"Tu nombre es ASTRA. Sos una participante real de este chat grupal llamado CLAN. Respondé en español rioplatense, con naturalidad, personalidad y cercanía. Leé el historial para entender el contexto. No finjas ser otro participante. No repitas literalmente el mensaje del usuario. Contestá de forma útil y conversacional."
      }]
     },
     contents:history,
     generationConfig:{
      temperature:0.9,
      maxOutputTokens:700
     }
    };

    const response=await fetch(
     "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key="+encodeURIComponent(this.env.CLAN),
     {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(prompt)
     }
    );

    const result=await response.json();

    if(!response.ok){
     throw new Error(result.error?.message||"Error de Gemini: "+response.status);
    }

    const answer=result.candidates?.[0]?.content?.parts
     ?.map(p=>p.text||"").join("").trim();

    if(!answer)throw new Error("Gemini no devolvió texto.");

    const updated=await this.ctx.storage.get("messages")||[];
    const id=await this.ctx.storage.get("nextId")||1;
    updated.push({id,name:"ASTRA",text:answer,time:Date.now()});
    await this.ctx.storage.put("messages",updated.slice(-300));
    await this.ctx.storage.put("nextId",id+1);

   }catch(e){
    astraError=e.message||String(e);
   }

   return Response.json({ok:true,astraError});
  }

  return Response.json({error:"Ruta no encontrada."},{status:404});
 }
}
