import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { AppBar, Toolbar, Typography, Button, Container, Box, Paper, Divider, Chip, Tooltip, IconButton, Alert } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import ApiIcon from "@mui/icons-material/Api";
import CodeIcon from "@mui/icons-material/Code";
import DnsIcon from "@mui/icons-material/Dns";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import TerminalIcon from "@mui/icons-material/Terminal";
import { useStores } from "../stores/StoreProvider";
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
const DocsPage = () => {
  const { uiStore } = useStores();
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
          /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("docs"), sx: { mr: 1 }, children: "Docs" }),
          /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("login"), sx: { mr: 1 }, children: "Login" }),
          /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: () => uiStore.setView("register"), children: "Sign Up" })
        ] }) })
      }
    ),
    /* @__PURE__ */ jsx(Box, { component: "main", id: "main", sx: { flexGrow: 1 }, children: /* @__PURE__ */ jsxs(Container, { maxWidth: "lg", sx: { py: { xs: 3, md: 5 } }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { mb: 4, textAlign: "center" }, children: [
        /* @__PURE__ */ jsx(ApiIcon, { color: "primary", sx: { fontSize: 60, mb: 1 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h3", component: "h1", sx: { fontWeight: "bold" }, children: "API Documentation & Workflows" }),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", color: "text.secondary", sx: { mt: 1 }, children: "Integrate your translations anywhere with our simple and powerful API." }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 1, flexWrap: "wrap", justifyContent: "center", mt: 2, mb: 2 }, children: ["authentication", "mcp", "ci", "endpoints", "workflows"].map((a) => /* @__PURE__ */ jsx(Chip, { key: a, label: a, component: "a", href: "#" + a, clickable: true, size: "small", variant: "outlined" })) })
      ] }),
      /* @__PURE__ */ jsxs(Paper, { sx: { p: { xs: 2, md: 4 }, my: 4 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, mb: 2 }, children: [
          /* @__PURE__ */ jsx(VpnKeyIcon, {}),
          /* @__PURE__ */ jsx(Typography, { variant: "h4", component: "h2", id: "authentication", children: "Authentication" })
        ] }),
        /* @__PURE__ */ jsx(Divider, { sx: { mb: 2 } }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, children: `All API requests must be authenticated using an API key. You can generate keys within a project's settings under "API Keys". Each request must include two headers:` }),
        /* @__PURE__ */ jsxs("ul", { children: [
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Typography, { component: "li", children: [
            /* @__PURE__ */ jsx("code", { children: "X-Api-Key-Prefix" }),
            ": The public, non-secret prefix of your key (e.g., ",
            /* @__PURE__ */ jsx("code", { children: "tnt_key_..." }),
            ")."
          ] }) }),
          /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Typography, { component: "li", children: [
            /* @__PURE__ */ jsx("code", { children: "Authorization" }),
            ": The secret part of your key, prefixed with `Bearer ` (e.g., ",
            /* @__PURE__ */ jsx("code", { children: "Bearer tnt_sec_..." }),
            ")."
          ] }) })
        ] }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `
curl --request GET \\
  --url 'https://localizationpro-api.tnl.one/api/v1/read-all/YOUR_PROJECT_ID?locale=en' \\
  --header 'Authorization: Bearer YOUR_API_SECRET' \\
  --header 'X-Api-Key-Prefix: YOUR_API_KEY_PREFIX'
                        ` }),
        /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { mt: 2 }, children: "Logged-in users can access a full, interactive OpenAPI (Swagger) specification from the project dashboard for a complete list of all available endpoints." })
      ] }),
      /* @__PURE__ */ jsxs(Paper, { sx: { p: { xs: 2, md: 4 }, my: 4 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, mb: 2 }, children: [
          /* @__PURE__ */ jsx(TerminalIcon, {}),
          /* @__PURE__ */ jsx(Typography, { variant: "h4", component: "h2", id: "mcp", children: "MCP Server (AI Agents)" })
        ] }),
        /* @__PURE__ */ jsx(Divider, { sx: { mb: 2 } }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, children: "TnT exposes a Model Context Protocol endpoint at POST /api/v1/mcp (Streamable HTTP, stateless). Connect any MCP client (Claude Desktop, Cursor, ...) and your agents can list projects, read and write translations, browse branches and commit history. Authentication is the same API key as the REST API (or a session cookie from /api/v1/auth/login)." }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, color: "text.secondary", children: "Setup: 1) Create an API key in your project settings (\"API Keys\"). 2) Add the server below to your MCP client config (e.g. .mcp.json / mcp.json). 3) Call the tools. Agents without an account can self-register via the public register tool, then log in via POST /api/v1/auth/login." }),
        /* @__PURE__ */ jsx(CodeBlock, { code: [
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
        ].join("\n") }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3, mb: 1 }, children: "Available tools" }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexWrap: "wrap", gap: 1 }, children: ["list_projects", "get_project", "get_project_locales", "get_translations", "get_branch_terms", "list_branches", "list_commits", "get_term_history", "set_translation", "add_term", "create_branch", "commit_branch", "register (public)"].map((t) => /* @__PURE__ */ jsx(Chip, { key: t, label: t, size: "small", variant: "outlined", color: t.startsWith("register") ? "secondary" : "default" })) }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, color: "text.secondary", sx: { mt: 2 }, children: "Every tool accepts a branch parameter, so branches act as separate environments (e.g. main / staging / prod). get_translations reads the latest commit of a branch; get_branch_terms reads the uncommitted working terms; use commit_branch to publish changes." })
      ] }),
      /* @__PURE__ */ jsxs(Paper, { sx: { p: { xs: 2, md: 4 }, my: 4 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, mb: 2 }, children: [
          /* @__PURE__ */ jsx(TerminalIcon, {}),
          /* @__PURE__ */ jsx(Typography, { variant: "h4", component: "h2", id: "ci", children: "MCP from CI & Scripts" })
        ] }),
        /* @__PURE__ */ jsx(Divider, { sx: { mb: 2 } }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, children: "The MCP endpoint is stateless: a single POST is enough, no initialize handshake required. Send a JSON-RPC 2.0 tools/call over plain HTTP from any CI system or language. The response is Server-Sent Events: read the data: line and parse the result.content[0].text field." }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3, mb: 1 }, children: "curl" }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `curl -s -X POST 'https://localizationpro-api.tnl.one/api/v1/mcp' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -H 'X-Api-Key-Prefix: $TNT_KEY_PREFIX' -H "Authorization: Bearer $TNT_API_SECRET" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"$TNT_PROJECT_ID","locale":"en","branch":"main"}}}' | sed -n 's/^data: //p' | jq -r '.result.content[0].text'` }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3, mb: 1 }, children: "GitHub Actions" }),
        /* @__PURE__ */ jsx(CodeBlock, { code: [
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
          '          PAYLOAD=$(jq -n --arg p "$TNT_PROJECT_ID" \'{jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"get_translations",arguments:{projectId:$p,locale:"en",branch:"main"}}}\')',
          '          curl -s -X POST "https://localizationpro-api.tnl.one/api/v1/mcp" -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -H "X-Api-Key-Prefix: $TNT_KEY_PREFIX" -H "Authorization: Bearer $TNT_API_SECRET" -d "$PAYLOAD" | sed -n \'s/^data: //p\' | jq -r \'.result.content[0].text\' > public/locales/en.json'
        ].join("\n") }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3, mb: 1 }, children: "GitLab CI" }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `# .gitlab-ci.yml — set TNT_KEY_PREFIX, TNT_API_SECRET, TNT_PROJECT_ID as CI/CD variables
sync-translations:
  stage: build
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - when: manual
  script:
    - mkdir -p public/locales
    - curl -s -X POST 'https://localizationpro-api.tnl.one/api/v1/mcp' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -H "X-Api-Key-Prefix: $TNT_KEY_PREFIX" -H "Authorization: Bearer $TNT_API_SECRET" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"'$TNT_PROJECT_ID'","locale":"en","branch":"main"}}}' | sed -n 's/^data: //p' | jq -r '.result.content[0].text' > public/locales/en.json` }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3, mb: 1 }, children: "Python" }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `import json, os, urllib.request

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
            print(translations)` }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3, mb: 1 }, children: "Node.js" }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `const res = await fetch("https://localizationpro-api.tnl.one/api/v1/mcp", {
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
const translations = JSON.parse(JSON.parse(m[1]).result.content[0].text);` }),
        /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { mt: 3 }, children: "Write tools (set_translation, add_term, create_branch, commit_branch) work the same way from CI — e.g. to commit translations produced by an agent. Writes on protected branches (main) are rejected; use a feature branch and merge via the UI." })
      ] }),
      /* @__PURE__ */ jsxs(Paper, { sx: { p: { xs: 2, md: 4 }, my: 4 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, mb: 2 }, children: [
          /* @__PURE__ */ jsx(DnsIcon, {}),
          /* @__PURE__ */ jsx(Typography, { variant: "h4", component: "h2", id: "endpoints", children: "Core Endpoints" })
        ] }),
        /* @__PURE__ */ jsx(Divider, { sx: { mb: 2 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3 }, children: "Check for Updates" }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, my: 1, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ jsx(Chip, { label: "GET", color: "success", size: "small" }),
          /* @__PURE__ */ jsx(Typography, { component: "code", sx: { fontFamily: "monospace", wordBreak: "break-all" }, children: "/api/v1/check-last-edit/:projectId" })
        ] }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, color: "text.secondary", children: "A lightweight endpoint to quickly check the last modification time for a specific language in a branch. Ideal for determining if you need to fetch fresh data." }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `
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
                        ` }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 4 }, children: "Fetch All Translations" }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, my: 1, flexWrap: "wrap" }, children: [
          /* @__PURE__ */ jsx(Chip, { label: "GET", color: "success", size: "small" }),
          /* @__PURE__ */ jsx(Typography, { component: "code", sx: { fontFamily: "monospace", wordBreak: "break-all" }, children: "/api/v1/read-all/:projectId" })
        ] }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, color: "text.secondary", children: "Fetches a complete JSON object of all key-value pairs for a given language and branch." }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `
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
                        ` })
      ] }),
      /* @__PURE__ */ jsxs(Paper, { sx: { p: { xs: 2, md: 4 }, my: 4 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, mb: 2 }, children: [
          /* @__PURE__ */ jsx(CodeIcon, {}),
          /* @__PURE__ */ jsx(Typography, { variant: "h4", component: "h2", id: "workflows", children: "Example Workflows" })
        ] }),
        /* @__PURE__ */ jsx(Divider, { sx: { mb: 2 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 3 }, children: "Dynamic Loading in a Web App" }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, color: "text.secondary", children: "Use this workflow to ensure your users always have the latest translations without needing to clear their cache or reload the application." }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `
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
                        ` }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h3", sx: { mt: 4 }, children: "CI/CD Integration" }),
        /* @__PURE__ */ jsx(Typography, { paragraph: true, color: "text.secondary", children: "Integrate translation fetching directly into your build process to bundle the latest text with every deployment." }),
        /* @__PURE__ */ jsx(CodeBlock, { code: `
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
                        ` })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(Box, { component: "footer", sx: { py: 4, textAlign: "center", flexShrink: 0, bgcolor: "background.default" }, children: /* @__PURE__ */ jsxs(Container, { maxWidth: "lg", children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "center", gap: 3, flexWrap: "wrap", mb: 2 }, children: [
        /* @__PURE__ */ jsx(Button, { color: "inherit", size: "small", onClick: () => uiStore.setView("home"), children: "Home" }),
        /* @__PURE__ */ jsx(Button, { color: "inherit", size: "small", onClick: () => uiStore.setView("privacy"), children: "Privacy" }),
        /* @__PURE__ */ jsx(Button, { color: "inherit", size: "small", onClick: () => uiStore.setView("terms"), children: "Terms" })
      ] }),
      /* @__PURE__ */ jsxs(Typography, { variant: "body2", color: "text.secondary", children: [
      "\xA9 ",
      (/* @__PURE__ */ new Date()).getFullYear(),
      " TnT. All rights reserved."
    ] }) ] }) })
  ] });
};
var DocsPage_default = DocsPage;
export {
  DocsPage_default as default
};
