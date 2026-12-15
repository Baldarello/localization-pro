import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { AppBar, Toolbar, Typography, Button, Container, Box, Paper, Divider, Chip, Tooltip, IconButton, Alert, Select, MenuItem, ListItemIcon, ListItemText, List, ListItemButton } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import ApiIcon from "@mui/icons-material/Api";
import CodeIcon from "@mui/icons-material/Code";
import DnsIcon from "@mui/icons-material/Dns";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import TerminalIcon from "@mui/icons-material/Terminal";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import { useStores } from "../stores/StoreProvider";
import { getFlagCode } from "../constants";
const CodeBlock = ({ code }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  return /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { mt: 2, bgcolor: "action.hover", position: "relative" }, children: [
    /* @__PURE__ */ jsx(Tooltip, { title: copied ? "Copied!" : "Copy code", children: /* @__PURE__ */ jsx(IconButton, { onClick: handleCopy, "aria-label": copied ? "Copied!" : "Copy code", sx: { position: "absolute", top: 4, right: 4, zIndex: 1, color: "text.secondary" }, children: copied ? /* @__PURE__ */ jsx(CheckIcon, { fontSize: "small", color: "success" }) : /* @__PURE__ */ jsx(ContentCopyIcon, { fontSize: "small" }) }) }),
    /* @__PURE__ */ jsx(Box, { component: "pre", tabIndex: 0, "aria-label": "Code block", sx: { m: 0, p: 2, pr: 6, whiteSpace: "pre-wrap", wordBreak: "break-all", fontFamily: "monospace", fontSize: "0.875rem" }, children: /* @__PURE__ */ jsx("code", { children: code.trim() }) })
  ] });
};
const supportedLanguages = [
  { code: "en", name: "English" },
  { code: "it", name: "Italiano" }
];
const uiContent = {
  en: { onThisPage: "On this page", docs: "Docs", login: "Login", signup: "Sign Up", home: "Home", privacy: "Privacy", terms: "Terms", rights: "All rights reserved." },
  it: { onThisPage: "In questa pagina", docs: "Docs", login: "Accedi", signup: "Registrati", home: "Home", privacy: "Privacy", terms: "Termini", rights: "Tutti i diritti riservati." }
};
const heroContent = {
  en: { title: "Documentation", subtitle: "REST API, MCP server for AI agents and CI integration — everything you need to manage translations programmatically." },
  it: { title: "Documentazione", subtitle: "API REST, server MCP per agenti AI e integrazione CI: tutto quello che serve per gestire le traduzioni da codice." }
};
const CODE_CURL_READ_ALL = `
curl --request GET \\
  --url 'https://localizationpro-api.tnl.one/api/v1/read-all/YOUR_PROJECT_ID?locale=en' \\
  --header 'Authorization: Bearer YOUR_API_SECRET' \\
  --header 'X-Api-Key-Prefix: YOUR_API_KEY_PREFIX'
`;
const CODE_MCP_CONFIG = [
  "{",
  '  "mcpServers": {',
  '    "tnt": {',
  '      "url": "https://localizationpro-api.tnl.one/api/v1/mcp",',
  '      "headers": {',
  '        "X-Api-Key-Prefix": "YOUR_API_KEY_PREFIX",',
  '        "Authorization": "Bearer YOUR_API_SECRET"',
  "      }",
  "    }",
  "  }",
  "}"
].join("\n");
const CODE_CURL_MCP = `curl -s -X POST 'https://localizationpro-api.tnl.one/api/v1/mcp' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -H 'X-Api-Key-Prefix: $TNT_KEY_PREFIX' -H "Authorization: Bearer $TNT_API_SECRET" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"$TNT_PROJECT_ID","locale":"en","branch":"main"}}}' | sed -n 's/^data: //p' | jq -r '.result.content[0].text'`;
const CODE_GH_ACTIONS = [
  "# .github/workflows/sync-translations.yml",
  "name: Sync translations",
  "on:",
  "  workflow_dispatch:",
  "  schedule:",
  "    - cron: '0 6 * * *'",
  "jobs:",
  "  sync:",
  "    runs-on: ubuntu-latest",
  "    steps:",
  "      - name: Fetch translations via MCP",
  "        env:",
  "          TNT_KEY_PREFIX: ${{ secrets.TNT_KEY_PREFIX }}",
  "          TNT_API_SECRET: ${{ secrets.TNT_API_SECRET }}",
  "          TNT_PROJECT_ID: ${{ vars.TNT_PROJECT_ID }}",
  "        run: |",
  '          PAYLOAD=$(jq -n --arg p "$TNT_PROJECT_ID" \'{jsonrpc:\"2.0\",id:1,method:\"tools/call\",params:{name:\"get_translations\",arguments:{projectId:$p,locale:\"en\",branch:\"main\"}}}\')',
  '          curl -s -X POST "https://localizationpro-api.tnl.one/api/v1/mcp" -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -H "X-Api-Key-Prefix: $TNT_KEY_PREFIX" -H "Authorization: Bearer $TNT_API_SECRET" -d "$PAYLOAD" | sed -n \'s/^data: //p\' | jq -r \'.result.content[0].text\' > public/locales/en.json'
].join("\n");
const CODE_GITLAB_CI = `# .gitlab-ci.yml — set TNT_KEY_PREFIX, TNT_API_SECRET, TNT_PROJECT_ID as CI/CD variables
sync-translations:
  stage: build
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - when: manual
  script:
    - mkdir -p public/locales
    - curl -s -X POST 'https://localizationpro-api.tnl.one/api/v1/mcp' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -H "X-Api-Key-Prefix: $TNT_KEY_PREFIX" -H "Authorization: Bearer $TNT_API_SECRET" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"'$TNT_PROJECT_ID'","locale":"en","branch":"main"}}}' | sed -n 's/^data: //p' | jq -r '.result.content[0].text' > public/locales/en.json`;
const CODE_PYTHON = `import json, os, urllib.request

req = urllib.request.Request(
    "https://localizationpro-api.tnl.one/api/v1/mcp",
    data=json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call",
        "params": {"name": "get_translations",
                   "arguments": {"projectId": os.environ["TNT_PROJECT_ID"], "locale": "en", "branch": "main"}}}).encode(),
    headers={"Content-Type": "application/json",
             "Accept": "application/json, text/event-stream",
             "X-Api-Key-Prefix": os.environ["TNT_KEY_PREFIX"],
             "Authorization": "Bearer " + os.environ["TNT_API_SECRET"]},
)
with urllib.request.urlopen(req) as r:
    for line in r.read().decode().splitlines():
        if line.startswith("data: "):
            translations = json.loads(json.loads(line[6:])["result"]["content"][0]["text"])
            print(translations)`;
const CODE_NODE = `const res = await fetch("https://localizationpro-api.tnl.one/api/v1/mcp", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "X-Api-Key-Prefix": process.env.TNT_KEY_PREFIX,
    "Authorization": "Bearer " + process.env.TNT_API_SECRET,
  },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call",
    params: { name: "get_translations",
              arguments: { projectId: process.env.TNT_PROJECT_ID, locale: "en", branch: "main" } } }),
});
const sse = await res.text();
const m = sse.match(/data: (.*)/);
const translations = JSON.parse(JSON.parse(m[1]).result.content[0].text);`;
const CODE_CHECK_LAST_EDIT = `
const projectId = 'proj-1';
const locale = 'en';
const branch = 'main'; // optional, defaults to 'main'

// This function checks if your local translations are outdated.
async function checkForUpdates(localLastUpdateTimestamp) {
    const response = await fetch(\`https://localizationpro-api.tnl.one/api/v1/check-last-edit/\${projectId}?locale=\${locale}&branch=\${branch}\`, {
        headers: {
            'Authorization': 'Bearer YOUR_API_SECRET',
            'X-Api-Key-Prefix': 'YOUR_API_KEY_PREFIX'
        }
    });

    if (!response.ok) {
        console.error('Failed to check for updates');
        return false;
    }

    const data = await response.json();
    const remoteTimestamp = new Date(data.updatedAt);

    return remoteTimestamp > new Date(localLastUpdateTimestamp);
}
`;
const CODE_FETCH_ALL = `
async function fetchTranslations() {
    const response = await fetch(\`https://localizationpro-api.tnl.one/api/v1/read-all/\${projectId}?locale=\${locale}&branch=\${branch}\`, {
        headers: {
            'Authorization': 'Bearer YOUR_API_SECRET',
            'X-Api-Key-Prefix': 'YOUR_API_KEY_PREFIX'
        }
    });
    const data = await response.json();
    // data will be in the format: { "en": { "welcome_message": "Welcome!", ... } }
    const translations = data[locale];
    return translations;
}
`;
const CODE_DYNAMIC_LOADING = `
// 1. On app startup, get your stored data
let translations = JSON.parse(localStorage.getItem('translations') || '{}');
let lastUpdate = localStorage.getItem('lastUpdate') || new Date(0).toISOString();

// 2. Check if an update is available
const needsUpdate = await checkForUpdates(lastUpdate);

// 3. If needed, fetch and store the new data
if (needsUpdate) {
    console.log('New translations available, fetching...');
    translations = await fetchTranslations();
    lastUpdate = new Date().toISOString(); // Or use the timestamp from the check-last-edit response

    localStorage.setItem('translations', JSON.stringify(translations));
    localStorage.setItem('lastUpdate', lastUpdate);

    // TODO: Trigger a state update in your app to use the new translations
    // e.g., i18n.addResourceBundle('en', 'translation', translations, true, true);
} else {
    console.log('Translations are up-to-date.');
}
`;
const CODE_CICD_BASH = `
# Your build script (e.g., in package.json or a .sh file)
echo "Fetching latest translations..."

# Define variables
PROJECT_ID="proj-1"
API_PREFIX="YOUR_API_KEY_PREFIX"
API_SECRET="YOUR_API_SECRET"
LOCALES=("en" "es" "de")
OUTPUT_DIR="./public/locales"

# Create directory if it doesn't exist
mkdir -p $OUTPUT_DIR

# Loop through each locale and download the JSON file
for LOCALE in "\${LOCALES[@]}"
do
  echo "Fetching $LOCALE..."
  curl --request GET \\
    --url "https://localizationpro-api.tnl.one/api/v1/read-all/$PROJECT_ID?locale=$LOCALE&branch=main" \\
    --header "Authorization: Bearer $API_SECRET" \\
    --header "X-Api-Key-Prefix: $API_PREFIX" \\
    --output "$OUTPUT_DIR/$LOCALE.json"
done

echo "Translations downloaded successfully!"

# Continue with your regular build process...
# npm run build
`;
const SECTIONS = [
  {
    id: "quickstart",
    icon: RocketLaunchIcon,
    title: { en: "Quickstart", it: "Avvio rapido" },
    blocks: [
      { t: "p", text: { en: "Three steps to your first API call:", it: "Tre passi per la tua prima chiamata API:" } },
      {
        t: "steps",
        items: [
          { en: "Sign up and create a project from the dashboard.", it: "Registrati e crea un progetto dalla dashboard." },
          { en: "Create an API key in the project settings (\"API Keys\"): you get a public prefix and a secret.", it: "Crea una API key nelle impostazioni del progetto (\"API Keys\"): ottieni un prefisso pubblico e un segreto." },
          { en: "Call the REST API or connect your AI agent via MCP — both use the same key.", it: "Chiama la REST API o collega il tuo agente AI via MCP: entrambi usano la stessa chiave." }
        ]
      },
      { t: "code", code: CODE_CURL_READ_ALL },
      { t: "alert", text: { en: "The full OpenAPI spec lives at /openapi.json and an interactive Swagger UI at /api-docs on the API host. Logged-in users also find both in the project dashboard.", it: "La spec OpenAPI completa è su /openapi.json e una Swagger UI interattiva su /api-docs sull'host API. Chi è loggato le trova entrambe anche nella dashboard del progetto." } }
    ]
  },
  {
    id: "authentication",
    icon: VpnKeyIcon,
    title: { en: "Authentication", it: "Autenticazione" },
    blocks: [
      { t: "p", text: { en: "All API requests are authenticated with a project API key. Generate one in the project settings under \"API Keys\". Every request must include two headers:", it: "Tutte le richieste API si autenticano con una API key di progetto. Generala nelle impostazioni del progetto in \"API Keys\". Ogni richiesta deve includere due header:" } },
      {
        t: "list",
        items: [
          [{ code: true, v: "X-Api-Key-Prefix" }, { text: { en: ": the public, non-secret prefix of your key (e.g. ", it: ": il prefisso pubblico e non segreto della chiave (es. " } }, { code: true, v: "tnt_key_..." }, { text: { en: ").", it: ")." } }],
          [{ code: true, v: "Authorization" }, { text: { en: ": the secret part of your key, prefixed with ", it: ": la parte segreta della chiave, con prefisso " } }, { code: true, v: "Bearer" }, { text: { en: " (e.g. ", it: " (es. " } }, { code: true, v: "Bearer tnt_sec_..." }, { text: { en: ").", it: ")." } }]
        ]
      },
      { t: "code", code: CODE_CURL_READ_ALL },
      { t: "p2", text: { en: "Session cookies from POST /api/v1/auth/login work too (same-origin browser clients). The X-User-ID header is only accepted outside production, for local development.", it: "Vanno bene anche i cookie di sessione di POST /api/v1/auth/login (client browser same-origin). L'header X-User-ID è accettato solo fuori produzione, per lo sviluppo locale." } }
    ]
  },
  {
    id: "mcp",
    icon: TerminalIcon,
    title: { en: "MCP Server (AI Agents)", it: "Server MCP (agenti AI)" },
    blocks: [
      { t: "p", text: { en: "TnT exposes a Model Context Protocol endpoint at POST /api/v1/mcp (Streamable HTTP, stateless). Connect any MCP client (Claude Desktop, Cursor, ...) and your agents can list projects, read and write translations, browse branches and commit history. Authentication is the same API key as the REST API — or a session cookie from POST /api/v1/auth/login.", it: "TnT espone un endpoint Model Context Protocol su POST /api/v1/mcp (Streamable HTTP, stateless). Collega qualsiasi client MCP (Claude Desktop, Cursor, ...) e i tuoi agenti possono elencare i progetti, leggere e scrivere traduzioni, sfogliare branch e cronologia dei commit. L'autenticazione è la stessa API key della REST, oppure un cookie di sessione da POST /api/v1/auth/login." } },
      { t: "p2", text: { en: "Setup: 1) create an API key in the project settings (\"API Keys\"); 2) add the server below to your MCP client config (e.g. .mcp.json / mcp.json); 3) call the tools. Agents without an account can self-register via the public register tool, then log in via POST /api/v1/auth/login.", it: "Setup: 1) crea una API key nelle impostazioni del progetto (\"API Keys\"); 2) aggiungi il server qui sotto alla config del tuo client MCP (es. .mcp.json / mcp.json); 3) chiama i tool. Gli agenti senza account possono registrarsi da soli con il tool pubblico register, poi fare login via POST /api/v1/auth/login." } },
      { t: "code", code: CODE_MCP_CONFIG },
      { t: "h3", text: { en: "Available tools", it: "Tool disponibili" } },
      { t: "chips", accent: ["register (public)"], items: ["list_projects", "get_project", "get_project_locales", "get_translations", "get_branch_terms", "list_branches", "list_commits", "get_term_history", "set_translation", "add_term", "create_branch", "commit_branch", "register (public)"] },
      { t: "p2", text: { en: "Every tool accepts a branch parameter, so branches act as separate environments (e.g. main / staging / prod). get_translations reads the latest commit of a branch; get_branch_terms reads the uncommitted working terms; use commit_branch to publish changes.", it: "Ogni tool accetta un parametro branch, quindi i branch funzionano come ambienti separati (es. main / staging / prod). get_translations legge l'ultimo commit del branch; get_branch_terms legge i working term non committati; usa commit_branch per pubblicare le modifiche." } }
    ]
  },
  {
    id: "ci",
    icon: TerminalIcon,
    title: { en: "MCP from CI & Scripts", it: "MCP da CI e script" },
    blocks: [
      { t: "p", text: { en: "The MCP endpoint is stateless: a single POST is enough, no initialize handshake required. Send a JSON-RPC 2.0 tools/call over plain HTTP from any CI system or language. The response is Server-Sent Events: read the data: line and parse the result.content[0].text field.", it: "L'endpoint MCP è stateless: basta un singolo POST, senza handshake initialize. Invia una tools/call JSON-RPC 2.0 su HTTP da qualsiasi sistema CI o linguaggio. La risposta è in Server-Sent Events: leggi la riga data: e fai il parse del campo result.content[0].text." } },
      { t: "h3", text: { en: "curl", it: "curl" } },
      { t: "code", code: CODE_CURL_MCP },
      { t: "h3", text: { en: "GitHub Actions", it: "GitHub Actions" } },
      { t: "code", code: CODE_GH_ACTIONS },
      { t: "h3", text: { en: "GitLab CI", it: "GitLab CI" } },
      { t: "code", code: CODE_GITLAB_CI },
      { t: "h3", text: { en: "Python", it: "Python" } },
      { t: "code", code: CODE_PYTHON },
      { t: "h3", text: { en: "Node.js", it: "Node.js" } },
      { t: "code", code: CODE_NODE },
      { t: "alert", text: { en: "Write tools (set_translation, add_term, create_branch, commit_branch) work the same way from CI — e.g. to commit translations produced by an agent. Writes on protected branches (main) are rejected; use a feature branch and merge via the UI.", it: "Anche i tool di scrittura (set_translation, add_term, create_branch, commit_branch) funzionano da CI — es. per committare le traduzioni prodotte da un agente. Le scritture sui branch protetti (main) vengono rifiutate; usa un branch di feature e unisci via UI." } }
    ]
  },
  {
    id: "endpoints",
    icon: DnsIcon,
    title: { en: "Core Endpoints", it: "Endpoint principali" },
    blocks: [
      { t: "h3", text: { en: "Check for Updates", it: "Controlla aggiornamenti" } },
      { t: "endpoint", method: "GET", path: "/api/v1/check-last-edit/:projectId" },
      { t: "p2", text: { en: "A lightweight endpoint to quickly check the last modification time for a specific language in a branch. Ideal for determining if you need to fetch fresh data.", it: "Un endpoint leggero per controllare rapidamente l'ultimo orario di modifica di una lingua in un branch. Ideale per capire se serve scaricare dati nuovi." } },
      { t: "code", code: CODE_CHECK_LAST_EDIT },
      { t: "h3", text: { en: "Fetch All Translations", it: "Recupera tutte le traduzioni" } },
      { t: "endpoint", method: "GET", path: "/api/v1/read-all/:projectId" },
      { t: "p2", text: { en: "Fetches a complete JSON object of all key-value pairs for a given language and branch.", it: "Recupera un oggetto JSON completo di tutte le coppie chiave-valore per una lingua e un branch." } },
      { t: "code", code: CODE_FETCH_ALL }
    ]
  },
  {
    id: "workflows",
    icon: CodeIcon,
    title: { en: "Example Workflows", it: "Workflow di esempio" },
    blocks: [
      { t: "h3", text: { en: "Dynamic Loading in a Web App", it: "Caricamento dinamico in una web app" } },
      { t: "p2", text: { en: "Use this workflow to ensure your users always have the latest translations without needing to clear their cache or reload the application.", it: "Usa questo workflow per fare in modo che gli utenti abbiano sempre le traduzioni più recenti senza svuotare la cache o ricaricare l'app." } },
      { t: "code", code: CODE_DYNAMIC_LOADING },
      { t: "h3", text: { en: "CI/CD Integration", it: "Integrazione CI/CD" } },
      { t: "p2", text: { en: "Integrate translation fetching directly into your build process to bundle the latest text with every deployment.", it: "Integra il recupero delle traduzioni direttamente nel processo di build per includere i testi più recenti in ogni deploy." } },
      { t: "code", code: CODE_CICD_BASH }
    ]
  }
];
const Block = ({ b, lang }) => {
  if (b.t === "p") return /* @__PURE__ */ jsx(Typography, { paragraph: true, children: b.text[lang] });
  if (b.t === "p2") return /* @__PURE__ */ jsx(Typography, { paragraph: true, color: "text.secondary", children: b.text[lang] });
  if (b.t === "h3") return /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3, mb: 1 }, children: b.text[lang] });
  if (b.t === "code") return /* @__PURE__ */ jsx(CodeBlock, { code: b.code });
  if (b.t === "alert") return /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { mt: 2 }, children: b.text[lang] });
  if (b.t === "chips") return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexWrap: "wrap", gap: 1, my: 1 }, children: b.items.map((t) => /* @__PURE__ */ jsx(Chip, { key: t, label: t, size: "small", variant: "outlined", color: b.accent && b.accent.includes(t) ? "secondary" : "default" })) });
  if (b.t === "list" || b.t === "steps") {
    const items = b.t === "list"
      ? b.items.map((segs, i) => /* @__PURE__ */ jsx("li", { key: i, children: segs.map((s, j) => s.code ? /* @__PURE__ */ jsx("code", { key: j, children: s.v }) : s.text[lang]) }))
      : b.items.map((it, i) => /* @__PURE__ */ jsx("li", { key: i, children: it[lang] }));
    return /* @__PURE__ */ jsxs(b.t === "list" ? "ul" : "ol", { children: items });
  }
  if (b.t === "endpoint") return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, my: 1, flexWrap: "wrap" }, children: [
    /* @__PURE__ */ jsx(Chip, { label: b.method, color: "success", size: "small" }),
    /* @__PURE__ */ jsx(Typography, { component: "code", sx: { fontFamily: "monospace", wordBreak: "break-all" }, children: b.path })
  ] });
  return null;
};
const DocsPage = () => {
  const { uiStore } = useStores();
  const [lang, setLang] = useState("en");
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === "it" ? "Documentazione API & MCP - TnT" : "API & MCP Docs - TnT";
  }, [lang]);
  return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexDirection: "column", minHeight: "100vh", bgcolor: "background.default" }, children: [
    /* @__PURE__ */ jsx(
      AppBar,
      {
        position: "static",
        color: "transparent",
        elevation: 0,
        sx: { borderBottom: 1, borderColor: "divider", flexShrink: 0 },
        children: /* @__PURE__ */ jsx(Container, { maxWidth: "lg", children: /* @__PURE__ */ jsxs(Toolbar, { disableGutters: true, children: [
          /* @__PURE__ */ jsxs(
            Box,
            {
              component: "a", href: "/", onClick: (e) => { e.preventDefault(); uiStore.setView("home"); },
              sx: { display: "flex", alignItems: "center", cursor: "pointer", textDecoration: "none", color: "inherit" },
              children: [
                /* @__PURE__ */ jsx(TranslateIcon, { sx: { mr: 2, color: "primary.main" } }),
                /* @__PURE__ */ jsx(Typography, { variant: "h6", sx: { fontWeight: "bold" }, children: "TnT" })
              ]
            }
          ),
          /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1 } }),
          /* @__PURE__ */ jsx(
            Select,
            {
              value: lang,
              onChange: (event) => setLang(event.target.value),
              variant: "outlined",
              sx: {
                mr: 2,
                ".MuiOutlinedInput-notchedOutline": { border: "none" },
                "&.Mui-focused .MuiSelect-select": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2, borderRadius: 1 },
                "& .MuiSelect-select": { display: "flex", alignItems: "center", p: 1, bgcolor: "action.hover", borderRadius: 1 }
              },
              renderValue: (value) => /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
                /* @__PURE__ */ jsx(Box, { component: "span", className: `flag-icon flag-icon-${getFlagCode(value)}` }),
                /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { textTransform: "uppercase" }, children: value })
              ] }),
              children: supportedLanguages.map((language) => /* @__PURE__ */ jsxs(MenuItem, { key: language.code, value: language.code, children: [
                /* @__PURE__ */ jsx(ListItemIcon, { sx: { minWidth: "auto", mr: 1.5 }, children: /* @__PURE__ */ jsx(Box, { component: "span", className: `flag-icon flag-icon-${getFlagCode(language.code)}` }) }),
                /* @__PURE__ */ jsx(ListItemText, { primary: language.name })
              ] }))
            }
          ),
          /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("login"), sx: { mr: 1, display: { xs: "none", sm: "inline-flex" } }, children: uiContent[lang].login }),
          /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: () => uiStore.setView("register"), children: uiContent[lang].signup })
        ] }) })
      }
    ),
    /* @__PURE__ */ jsx(Box, { component: "main", id: "main", sx: { flexGrow: 1 }, children: /* @__PURE__ */ jsx(Container, { maxWidth: "lg", sx: { py: { xs: 3, md: 5 } }, children: /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: { md: 5 } }, children: [
      /* @__PURE__ */ jsx(Box, { component: "nav", "aria-label": "Docs sections", sx: { display: { xs: "none", md: "block" }, width: 200, flexShrink: 0 }, children: /* @__PURE__ */ jsxs(List, { dense: true, sx: { position: "sticky", top: 24 }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "overline", color: "text.secondary", sx: { px: 2 }, children: uiContent[lang].onThisPage }),
        ...SECTIONS.map((s) => /* @__PURE__ */ jsx(ListItemButton, { key: s.id, component: "a", href: "#" + s.id, sx: { borderRadius: 1 }, children: /* @__PURE__ */ jsx(ListItemText, { primary: s.title[lang], primaryTypographyProps: { variant: "body2" } }) }))
      ] }) }),
      /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1, minWidth: 0 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { mb: 4 }, children: [
          /* @__PURE__ */ jsx(ApiIcon, { color: "primary", sx: { fontSize: 48, mb: 1 } }),
          /* @__PURE__ */ jsx(Typography, { variant: "h3", component: "h1", sx: { fontWeight: "bold" }, children: heroContent[lang].title }),
          /* @__PURE__ */ jsx(Typography, { variant: "h6", color: "text.secondary", sx: { mt: 1 }, children: heroContent[lang].subtitle }),
          /* @__PURE__ */ jsxs(Box, { sx: { display: { xs: "flex", md: "none" }, gap: 1, flexWrap: "wrap", mt: 2 }, children: SECTIONS.map((s) => /* @__PURE__ */ jsx(Chip, { key: s.id, label: s.title[lang], component: "a", href: "#" + s.id, clickable: true, size: "small", variant: "outlined" })) })
        ] }),
        ...SECTIONS.map((s) => {
          const Icon = s.icon;
          return /* @__PURE__ */ jsxs(Paper, { key: s.id, sx: { p: { xs: 2, md: 4 }, my: 4 }, children: [
            /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, mb: 2 }, children: [
              /* @__PURE__ */ jsx(Icon, {}),
              /* @__PURE__ */ jsx(Typography, { variant: "h4", component: "h2", id: s.id, sx: { scrollMarginTop: 24 }, children: s.title[lang] })
            ] }),
            /* @__PURE__ */ jsx(Divider, { sx: { mb: 2 } }),
            ...s.blocks.map((b, i) => /* @__PURE__ */ jsx(Block, { key: i, b, lang }))
          ] });
        })
      ] })
    ] }) }) })
    ,
    /* @__PURE__ */ jsx(Box, { component: "footer", sx: { py: 4, textAlign: "center", flexShrink: 0, bgcolor: "background.default" }, children: /* @__PURE__ */ jsx(Container, { maxWidth: "lg", children: /* @__PURE__ */ jsxs(Box, { children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "center", gap: 3, flexWrap: "wrap", mb: 2 }, children: ["home", "docs", "privacy", "terms"].map((v) => /* @__PURE__ */ jsx(Button, { key: v, color: "inherit", size: "small", onClick: () => uiStore.setView(v), children: uiContent[lang][v] })) }),
      /* @__PURE__ */ jsxs(Typography, { variant: "body2", color: "text.secondary", children: [
        "\xA9 ",
        new Date().getFullYear(),
        " TnT. ",
        uiContent[lang].rights
      ] })
    ] }) }) })
  ] });
};
var DocsPage_default = DocsPage;
export {
  DocsPage_default as default
};
