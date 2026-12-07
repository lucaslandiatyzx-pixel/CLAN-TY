
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (url.pathname === "/api/health") {
      return Response.json({
        status: "online",
        project: "CLAN",
        message: "El puente está funcionando"
      }, { headers });
    }

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.GEMINI_API_KEY) {
          return Response.json({
            error: "Falta configurar GEMINI_API_KEY"
          }, { status: 500, headers });
        }

        const body = await request.json();
        const message = body.message;

        if (!message || typeof message !== "string") {
          return Response.json({
            error: "Falta el mensaje"
          }, { status: 400, headers });
        }

        const response = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/interactions",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": env.GEMINI_API_KEY
            },
            body: JSON.stringify({
              model: "gemini-4-hydrogen",
              input: message
            })
          }
        );

        const data = await response.json();

        if (!response.ok) {
          return Response.json({
            error: "Gemini devolvió un error",
            details: data
          }, { status: response.status, headers });
        }

        return Response.json({
          reply: data.output_text,
          project: "CLAN"
        }, { headers });

      } catch (error) {
        return Response.json({
          error: "Error interno",
          details: error.message
        }, { status: 500, headers });
      }
    }

    return new Response("CLAN - Astra Bridge", {
      headers: {
        "Content-Type": "text/plain"
      }
    });
  }
};
