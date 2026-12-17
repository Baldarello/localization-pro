# TnT API Documentation & Workflows

> An Italian version of this page is available in the web app at `/docs` (language switcher EN/IT in the top bar).



Integrate your translations anywhere with our simple and powerful API. Base path: `/api/v1` on the API host (e.g. `https://localizationpro-api.tnl.one/api/v1`). Interactive OpenAPI/Swagger UI: `/api-docs`, raw spec: `/openapi.json`.

## Authentication

All API requests must be authenticated using an API key. Generate keys within a project's settings under "API Keys". Each request must include two headers:

- `X-Api-Key-Prefix`: the public, non-secret prefix of your key (e.g. `tnt_key_...`)
- `Authorization`: the secret part of your key, prefixed with `Bearer ` (e.g. `Bearer tnt_sec_...`)

```bash
curl -H "X-Api-Key-Prefix: tnt_key_..." \
     -H "Authorization: Bearer tnt_sec_..." \
     "https://localizationpro-api.tnl.one/api/v1/read-all/PROJECT_ID?locale=en&branch=main"
```

## Read endpoints

### Check for Updates
`GET /api/v1/check-last-edit/:projectId?locale=<locale>&branch=<branch>`
A lightweight endpoint to quickly check the last modification time for a specific language in a branch. Ideal for determining if you need to fetch fresh data.

### Fetch All Translations
`GET /api/v1/read-all/:projectId?locale=<locale>&branch=<branch>`
Fetches a complete JSON object of all key-value pairs for a given language and branch. Returns `{ "<locale>": { "<term>": "<translation>", ... } }`.

### List Locales
`GET /api/v1/locale/read`
Returns the list of available locales.

## MCP endpoint (for AI agents)

`POST /api/v1/mcp` — [Model Context Protocol](https://modelcontextprotocol.io) over Streamable HTTP (stateless, POST only), same authentication as the REST API (API key headers or session cookie). Protocol: JSON-RPC 2.0 with `Accept: application/json, text/event-stream`.

### Setup

1. Create an API key in your project settings ("API Keys") — the response shows `keyPrefix` and `secret` once.
2. Add the server to your MCP client config (e.g. `.mcp.json` / `mcp.json`):

```json
{
  "mcpServers": {
    "tnt": {
      "url": "https://localizationpro-api.tnl.one/api/v1/mcp",
      "headers": {
        "X-Api-Key-Prefix": "tnt_key_...",
        "Authorization": "Bearer tnt_sec_..."
      }
    }
  }
}
```

3. Call the tools. Agents without an account can self-register via the public `register` tool, then log in via `POST /api/v1/auth/login` (session cookie, reusable on the MCP endpoint).

### Tools

Every tool accepts a `branch` parameter — branches act as separate environments (e.g. `main` / `staging` / `prod`). `get_translations` reads the latest commit of a branch; `get_branch_terms` reads uncommitted working terms; use `commit_branch` to publish changes.

Public (no auth):

- `register` — `{ name, email, pass }` create a new account

Authenticated tools:

- `list_projects` — list all projects the authenticated user is a member of
- `get_project` — `{ projectId }` full project details (languages, branches, commits, team roles)
- `get_project_locales` — `{ projectId }` configured language locales
- `get_translations` — `{ projectId, locale, branch? }` key→translation map for a locale (latest commit of the branch)
- `get_branch_terms` — `{ projectId, branch }` uncommitted working terms of a branch
- `list_branches` — `{ projectId }` branches with protection flag and commit count
- `list_commits` — `{ projectId, branch }` commit history (newest first)
- `get_term_history` — `{ projectId, termKey, branch, locale? }` value of a term at each commit + current working value
- `set_translation` — `{ projectId, termKey, locale, value, branch? }` create/update a translation (write)
- `add_term` — `{ projectId, text, branch? }` add a new term key (write)
- `create_branch` — `{ projectId, name, from? }` new branch copied from a source (write)
- `commit_branch` — `{ projectId, branch, message }` snapshot working terms into a commit (write)

Example:

```bash
curl -X POST "https://localizationpro-api.tnl.one/api/v1/mcp" \
     -H "X-Api-Key-Prefix: tnt_key_..." \
     -H "Authorization: Bearer tnt_sec_..." \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"proj-...","locale":"en"}}}'
```

### MCP from CI & scripts

The endpoint is stateless: a single POST is enough, no `initialize` handshake required. Send a JSON-RPC 2.0 `tools/call` over plain HTTP from any CI system or language. The response is Server-Sent Events: read the `data:` line and parse `result.content[0].text`.

curl:

```bash
curl -s -X POST 'https://localizationpro-api.tnl.one/api/v1/mcp' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -H 'X-Api-Key-Prefix: $TNT_KEY_PREFIX' -H "Authorization: Bearer $TNT_API_SECRET" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"$TNT_PROJECT_ID","locale":"en","branch":"main"}}}' | sed -n 's/^data: //p' | jq -r '.result.content[0].text'
```

GitHub Actions (`.github/workflows/sync-translations.yml`, secrets `TNT_KEY_PREFIX` / `TNT_API_SECRET`, variable `TNT_PROJECT_ID`):

```yaml
name: Sync translations
on:
  workflow_dispatch:
  schedule:
    - cron: '0 6 * * *'
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - run: curl -s -X POST 'https://localizationpro-api.tnl.one/api/v1/mcp' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -H "X-Api-Key-Prefix: $TNT_KEY_PREFIX" -H "Authorization: Bearer $TNT_API_SECRET" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"'$TNT_PROJECT_ID'","locale":"en","branch":"main"}}}' | sed -n 's/^data: //p' | jq -r '.result.content[0].text' > public/locales/en.json
        env:
          TNT_KEY_PREFIX: ${{ secrets.TNT_KEY_PREFIX }}
          TNT_API_SECRET: ${{ secrets.TNT_API_SECRET }}
          TNT_PROJECT_ID: ${{ vars.TNT_PROJECT_ID }}
```

GitLab CI (`.gitlab-ci.yml`, CI/CD variables `TNT_KEY_PREFIX` / `TNT_API_SECRET` / `TNT_PROJECT_ID`):

```yaml
sync-translations:
  stage: build
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
    - when: manual
  script:
    - mkdir -p public/locales
    - curl -s -X POST 'https://localizationpro-api.tnl.one/api/v1/mcp' -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -H "X-Api-Key-Prefix: $TNT_KEY_PREFIX" -H "Authorization: Bearer $TNT_API_SECRET" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"'$TNT_PROJECT_ID'","locale":"en","branch":"main"}}}' | sed -n 's/^data: //p' | jq -r '.result.content[0].text' > public/locales/en.json
```

Python (stdlib only):

```python
import json, os, urllib.request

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
            print(translations)
```

Node.js (18+, global fetch):

```js
const res = await fetch("https://localizationpro-api.tnl.one/api/v1/mcp", {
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
const translations = JSON.parse(JSON.parse(m[1]).result.content[0].text);
```

Write tools (`set_translation`, `add_term`, `create_branch`, `commit_branch`) work the same way from CI — e.g. to commit translations produced by an agent. Writes on protected branches (`main`) are rejected; use a feature branch.

## Example Workflows

### Dynamic Loading in a Web App
Use `check-last-edit` to ensure your users always have the latest translations without needing to clear their cache or reload the application, then fetch with `read-all` only when the timestamp changed.

### CI/CD Integration
Integrate translation fetching (`read-all`) directly into your build process to bundle the latest text with every deployment.

## Use TnT from an AI agent

TnT can be managed directly by AI agents (ChatGPT, Claude, Cursor, Codex, ...): it exposes an MCP (Model Context Protocol) endpoint and machine-readable docs.

- MCP endpoint: `POST /api/v1/mcp` (Streamable HTTP, stateless JSON-RPC 2.0). Auth via project API key (`X-Api-Key-Prefix` + `Authorization: Bearer`), or session cookie from `POST /api/v1/auth/login`. Anonymous agents can use the public `register` and `list_public_projects` tools.
- MCP server card for discovery: `/.well-known/mcp/server-card.json`.
- OpenAPI spec: `/openapi.json` (Swagger UI at `/api-docs`); machine docs: `/llms.txt`, `/index.md`.
- Tools: `list_projects`, `get_project`, `get_project_locales`, `get_translations`, `get_branch_terms`, `list_branches`, `list_commits`, `get_term_history`, `set_translation`, `add_term`, `create_branch`, `commit_branch` (all accept a `branch` parameter).

**Ready-to-paste agent prompt** (same as the "Copy agent prompt" button on the docs page): paste it into your AI assistant and it will drive TnT via MCP:

```
You are an AI agent managing localization projects on TnT (LocalizationPro), an open-source translation manager with a git-like branching model.

CAPABILITIES VIA MCP (Model Context Protocol):
- MCP endpoint: POST <API_BASE>/api/v1/mcp (Streamable HTTP, stateless — a single JSON-RPC 2.0 POST is enough; send headers "Accept: application/json, text/event-stream" + "Content-Type: application/json"; the SSE response carries the JSON-RPC result in the "data:" line).
- Auth: project API key as "X-Api-Key-Prefix: <prefix>" + "Authorization: Bearer <secret>" (create keys in the project dashboard under "API Keys"). Anonymous agents can use the public tools "register" and "list_public_projects", then log in via POST /api/v1/auth/login.
- Tools: list_projects, get_project, get_project_locales, get_translations (last commit of a branch), get_branch_terms (uncommitted working terms), list_branches, list_commits, get_term_history, set_translation, add_term, create_branch, commit_branch. Every tool accepts a "branch" parameter (main / staging / prod).
- Public marketplace (no auth): GET /api/v1/public/projects, POST /api/v1/public/projects/:id/contribute.

DOCS FOR AGENTS: /docs.md (or Accept: text/markdown), /llms.txt, /index.md, /openapi.json, /.well-known/mcp/server-card.json.

TASK: help the user manage their translations on TnT — list projects, read/write terms per locale and branch, commit changes, or contribute to public projects. Ask for an API key (or use register) if you don't have credentials.
```
