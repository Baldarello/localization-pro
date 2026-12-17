// Genera un client JS minimale da openapi.json: node scripts/gen-client.mjs > docs/generated/client.js
import { readFileSync } from "node:fs";
const spec = JSON.parse(readFileSync(new URL("../openapi.json", import.meta.url), "utf8"));
const BASE = "https://localizationpro-api.tnl.one/api/v1";
const camel = (s) => s.replace(/[^a-zA-Z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : "")).replace(/^[A-Z]/, (c) => c.toLowerCase());
const ops = [];
const used = new Set();
for (const [path, methods] of Object.entries(spec.paths || {})) {
  for (const [method, op] of Object.entries(methods)) {
    if (!["get", "post", "put", "delete", "patch"].includes(method)) continue;
    const params = (path.match(/{(\w+)}/g) || []).map((s) => s.slice(1, -1));
    let id = op.operationId || camel(method + " " + path.replace(/[{}]/g, " "));
    while (used.has(id)) id += "_";
    used.add(id);
    ops.push({ id, method: method.toUpperCase(), path, params });
  }
}
const headers = `headers: { "Content-Type": "application/json", "X-Api-Key-Prefix": (apiKey && apiKey.prefix) || "", Authorization: "Bearer " + ((apiKey && apiKey.secret) || "") }, credentials: "include"`;
const lines = ops.map(({ id, method, path, params }) => {
  const destructure = (params.length ? params.join(", ") + ", " : "") + "apiKey, body";
  const replaces = params.map((p) => `.replace("{${p}}", encodeURIComponent(${p}))`).join("");
  const bodyOpt = method === "GET" ? "" : `, body: JSON.stringify(body)`;
  return `export function ${id}({ ${destructure} }) {\n  const url = "${BASE}${path}"${replaces};\n  return fetch(url, { method: "${method}", ${headers}${bodyOpt} }).then((r) => r.json());\n}`;
});
console.log(`// Auto-generato da openapi.json (${ops.length} operations) — non editarlo a mano. Rigenera: node scripts/gen-client.mjs > docs/generated/client.js\n// Uso: import { getProjects } from "./client.js"; await getProjects({ apiKey: { prefix, secret } });\n`);
console.log(lines.join("\n\n"));
