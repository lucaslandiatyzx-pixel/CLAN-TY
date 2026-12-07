
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return Response.json({
        status: "online",
        project: "CLAN",
        message: "El puente está funcionando"
      });
    }

    
    return new Response("CLAN - Astra Bridge", {
      headers: { "Content-Type": "text/plain" }
    });
  }
};
