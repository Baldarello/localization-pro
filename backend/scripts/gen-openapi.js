// Rigenera openapi.json (repo root) a partire dal router Express dell'app:
// - i path/metodi vengono scoperti automaticamente dallo stack del router
// - le entry gia' presenti in openapi.json (con schéma/descrizioni) restano intatte
// - i path nuovi entrano come stub TODO da completare a mano
// Uso: cd backend && npm run gen:openapi   (poi committa openapi.json)

// Evita di toccare il DB reale: prima di caricare l'app, default a sqlite in-memory.
process.env.DB_DIALECT = process.env.DB_DIALECT || "sqlite";
process.env.DB_STORAGE = process.env.DB_STORAGE || ":memory:";
process.env.SESSION_SECRET = process.env.SESSION_SECRET || "gen-openapi";
process.env.NODE_ENV = process.env.NODE_ENV || "development";

const fs = require("fs");
const path = require("path");

const app = require("../app.js").default;

// Estrae il mount path dai layer del router Express 4.
const mountPath = (layer) => {
  if (layer.regexp.fast_slash) return "";
  let s = layer.regexp.source
    .replace(/^\^/, "")
    .replace(/\\(.)/g, "$1"); // unescape \/ ecc.
  // rimuovi le code generate da path-to-regexp (end:false): (?:\/(?=$))?$ oppure /?(?=/|$)
  s = s.replace(/\(\?:\/\(\?=\$\)\)\?\$/, "");
  s = s.replace(/\/?\?\(\?=\/\|?\$\)$/, "");
  s = s.replace(/\(\?=\$\)$/, "");
  s = s.replace(/\$$/, "");
  if (!s.startsWith("/")) s = "/" + s;
  if (s.length > 1 && s.endsWith("/")) s = s.slice(0, -1);
  return s;
};

const routes = [];
const walk = (stack, prefix) => {
  for (const layer of stack || []) {
    if (layer.route) {
      const paths = Array.isArray(layer.route.path) ? layer.route.path : [layer.route.path];
      for (const p of paths) {
        for (const m of Object.keys(layer.route.methods)) {
          if (m === "head" || m === "options") continue;
          const full = prefix + p;
          if (!full.startsWith("/api/v1")) continue; // salta /openapi.json, /api-docs, 404...
          routes.push({ method: m.toUpperCase(), path: full });
        }
      }
    } else if (layer.name === "router" && layer.handle && layer.handle.stack) {
      walk(layer.handle.stack, prefix + mountPath(layer));
    }
  }
};
walk(app._router.stack, "");

const specPath = path.join(__dirname, "..", "..", "openapi.json");
const raw = fs.readFileSync(specPath, "utf8").replace(/\r\n/g, "\n");
const spec = JSON.parse(raw);
spec.paths = spec.paths || {};

const added = [];
for (const r of routes) {
  // /api/v1 -> radice; parametri Express :id -> stile OpenAPI {id}
  const p = (r.path.replace(/\/api\/v1/, "").replace(/:([^/]+)/g, "{$1}")) || "/";
  spec.paths[p] = spec.paths[p] || {};
  const key = r.method.toLowerCase();
  if (!spec.paths[p][key]) {
    spec.paths[p][key] = { summary: "TODO", tags: ["Uncategorized"], responses: { 200: { description: "OK" } } };
    added.push(`${r.method} ${p}`);
  }
}

// stesso formato del file originale: "{\n    " + JSON compatto + "}"
fs.writeFileSync(specPath, "{\n    " + JSON.stringify(spec).slice(1), "utf8");
console.log(`openapi.json rigenerato: ${routes.length} rotte trovate, ${added.length} stub aggiunti`);
if (added.length) console.log("Stub nuovi:\n  " + added.join("\n  "));
process.exit(0);
