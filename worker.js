
import { DurableObject } from "cloudflare:workers";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

function json(data, status = 200) {
  return Response.json(data, { status, headers: cors });
}

const page = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CLAN - Astra Roleplay</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#10111b;color:#eee;font-family:Arial,sans-serif}
header{padding:20px;background:#191b2b;text-align:center;border-bottom:1px solid #343650}
h1{margin:0;color:#a99aff}
main{max-width:750px;margin:25px auto;padding:15px}
.panel{background:#1b1d2d;border:1px solid #353750;border-radius:14px;padding:18px}
input,button{padding:13px;border-radius:9px;border:1px solid #41445f;font-size:16px}
input{background:#111321;color:white;width:100%;margin:6px 0}
button{background:#7864dc;color:white;border:0;cursor:pointer;margin:5px 0}
#chat{display:none}
#messages{height:55vh;overflow:auto;padding:10px;background:#111321;border-radius:10px;margin:12px 0}
.msg{padding:9px;margin:8px 0;background:#24263b;border-radius:9px;overflow-wrap:anywhere}
.msg b{color:#b6a6ff}
small{color:#999}
#status{color:#9bdda8}
</style>
</head>
<body>
<header><h1>CLAN</h1><p>Astra Roleplay · Espacio compartido</p></header>
<main>
<section id="entry" class="panel">
<h2>Entrar a CLAN</h2>
<p>Elegí tu nombre y entrá a la sala.</p>
<input id="name" placeholder="Tu nombre">
<input id="room" placeholder="Nombre de la sala" value="general">
<button id="join">Entrar a la sala</button>
<p id="error"></p>
</section>
<section id="chat" class="panel">
<h2 id="roomTitle">Sala</h2>
<p id="status">Conectando...</p>
<button id="share">Compartir invitación</button>
<div id="messages"></div>
<form id="sendForm">
<input id="message" placeholder="Escribí un mensaje..." autocomplete="off">
<button>Enviar mensaje</button>
</form>
</section>
</main>
<script>
const $ = id => document.getElementById(id);
let room = new URLSearchParams(location.search).get("room") || "general";
let username = "";
let last = 0;
let timer;

$("room").value = room;
$("name").value = localStorage.getItem("clan_name") || "";

$("join").onclick = async () => {
  username = $("name").value.trim().slice(0,30);
  room = $("room").value.trim().replace(/[^a-zA-Z0-9_-]/g,"").slice(0,40);
  if (!username || !room) {
    $("error").textContent = "Ingresá un nombre y una sala.";
    return;
  }
  localStorage.setItem("clan_name", username);
  const r = await fetch("/api/join?room="+encodeURIComponent(room), {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({name:username})
  });
  if (!r.ok) {
    $("error").textContent = "No se pudo entrar.";
    return;
  }
  history.replaceState(null,"","?room="+encodeURIComponent(room));
  $("entry").style.display="none";
  $("chat").style.display="block";
  $("roomTitle").textContent="Sala: "+room;
  $("status").textContent="Conectado como "+username;
  $("share").onclick = async () => {
    const link = location.href;
    try {
      await navigator.clipboard.writeText(link);
      $("status").textContent="¡Invitación copiada!";
    } catch {
      prompt("Copiá este enlace:",link);
    }
  };
  await refresh();
  timer = setInterval(refresh,1500);
};

async function refresh() {
  try {
    const r = await fetch("/api/messages?room="+encodeURIComponent(room)+"&after="+last);
    const data = await r.json();
    for (const m of data.messages || []) {
      const div = document.createElement("div");
      div.className="msg";
      const b = document.createElement("b");
      b.textContent=m.name+": ";
      const span = document.createElement("span");
      span.textContent=m.text;
      div.append(b,span);
      $("messages").append(div);
      last = Math.max(last,m.createdAt);
    }
    if ((data.messages || []).length) $("messages").scrollTop=$("messages").scrollHeight;
  } catch {
    $("status").textContent="Reconectando...";
  }
}

$("sendForm").onsubmit = async e => {
  e.preventDefault();
  const text = $("message").value.trim();
  if (!text) return;
  $("message").value="";
  const r = await fetch("/api/send?room="+encodeURIComponent(room), {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({name:username,text})
  });
  if (!r.ok) $("status").textContent="No se pudo enviar el mensaje.";
  await refresh();
};
</script>
</body>
</html>`;

export class ChatRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
  }

  async join(name) {
    const members = await this.ctx.storage.get("members") || [];
    if (!members.includes(name)) {
      members.push(name);
      await this.ctx.storage.put("members", members.slice(-100));
    }
    return { ok: true };
  }

  async send(name, text) {
    const messages = await this.ctx.storage.get("messages") || [];
    const message = {
      name,
      text,
      createdAt: Date.now()
    };
    messages.push(message);
    await this.ctx.storage.put("messages", messages.slice(-200));
    return message;
  }

  async getMessages(after) {
    const messages = await this.ctx.storage.get("messages") || [];
    return messages.filter(m => m.createdAt > after);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (path === "/" && request.method === "GET") {
      return new Response(page, {
        headers: { "Content-Type": "text/html; charset=UTF-8" }
      });
    }

    if (path === "/api/health") {
      return json({
        status: "online",
        project: "CLAN",
        message: "El puente está funcionando"
      });
    }

    const room = url.searchParams.get("room") || "general";
    if (!/^[a-zA-Z0-9_-]{1,40}$/.test(room)) {
      return json({ error: "Nombre de sala inválido" }, 400);
    }

    const stub = env.CHAT_ROOMS.getByName(room);

    if (path === "/api/join" && request.method === "POST") {
      const body = await request.json();
      const name = String(body.name || "").trim().slice(0,30);
      if (!name) return json({ error: "Falta el nombre" },400);
      return json(await stub.join(name));
    }

    if (path === "/api/messages" && request.method === "GET") {
      const after = Number(url.searchParams.get("after")) || 0;
      return json({ messages: await stub.getMessages(after) });
    }

    if (path === "/api/send" && request.method === "POST") {
      const body = await request.json();
      const name = String(body.name || "").trim().slice(0,30);
      const message = String(body.text || "").trim().slice(0,2000);
      if (!name || !message) return json({ error: "Mensaje inválido" },400);
      return json({ message: await stub.send(name,message) });
    }

    return new Response("CLAN - Astra Roleplay", {
      headers: { "Content-Type": "text/plain" }
    });
  }
};
