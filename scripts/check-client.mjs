import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../worker.js", import.meta.url), "utf8");
const app = source.match(/const APP = `([\s\S]*?)`;\s*\nconst SYSTEM_RULES =/);
if (!app) throw new Error("No se encontró el HTML de MULTIVERSE en worker.js.");

const client = app[1].match(/<script>([\s\S]*?)<\/script>/);
if (!client) throw new Error("No se encontró el script del navegador.");

new vm.Script(client[1], { filename: "multiverse-client.js" });
console.log("OK: worker.js y el JavaScript del navegador tienen sintaxis válida.");
