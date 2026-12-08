# CLAN — ASTRA ROLEPLAY

## Archivos
- `worker.js`: aplicación web, API, salas y lógica de ASTRA.
- `wrangler.jsonc`: configuración de Cloudflare Workers y Durable Objects.
- `package.json`: comandos de desarrollo y despliegue.

## Requisitos de Cloudflare
1. Crear un Worker llamado `clan` o adaptar `name` en `wrangler.jsonc`.
2. Configurar el secreto `CLAN` con una API key válida de Gemini:
   `npx wrangler secret put CLAN`
3. Desplegar desde esta carpeta:
   `npm install`
   `npx wrangler deploy`

La clase Durable Object `ChatRoom` usa la migración `v1` declarada en el archivo. Si el Worker ya tiene esa clase y esa migración aplicadas, no vuelvas a crear una migración duplicada.

## Uso
- Abrí la URL del Worker.
- Creá una sala o entrá con el código que te compartan.
- Cada sala conserva su propio historial y memoria resumida.
- Cada participante registra su protagonista.
- El botón INVITAR copia el enlace de la sala.
- EXPORTAR descarga el historial en JSON.

## Alcance y límites de esta versión
Esta es una base multijugador funcional con salas aisladas, perfiles de protagonistas por sala, historial persistente en Durable Objects y memoria resumida de continuidad por sala. Las reglas globales de dirección narrativa están incorporadas en el prompt de ASTRA.

Todavía no incluye cuentas verificadas, recuperación de identidad entre dispositivos, permisos de moderación, carga/almacenamiento de imágenes, almacenamiento R2, chat en tiempo real por WebSocket, memoria global personal entre distintas salas ni herramientas de administración. El historial y la memoria pertenecen a cada sala. No compartas enlaces de salas privadas públicamente.

La exportación actual es JSON y no adjunta medios porque esta versión todavía no implementa carga persistente de archivos.
