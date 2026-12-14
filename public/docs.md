# TnT API Documentation & Workflows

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

Unauthenticated clients get a single public tool:

- `register` — `{ name, email, pass }` create a new account (then log in via `POST /api/v1/auth/login` to get a session cookie, or create a project API key)

Authenticated tools:

- `list_projects` — list all projects the authenticated user is a member of
- `get_project` — `{ projectId }` full project details (languages, branches, commits, team roles)
- `get_project_locales` — `{ projectId }` configured language locales
- `get_translations` — `{ projectId, locale, branch? }` key→translation map for a locale (latest commit of the branch)

Example:

```bash
curl -X POST "https://localizationpro-api.tnl.one/api/v1/mcp" \
     -H "X-Api-Key-Prefix: tnt_key_..." \
     -H "Authorization: Bearer tnt_sec_..." \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_translations","arguments":{"projectId":"proj-...","locale":"en"}}}'
```

## Example Workflows

### Dynamic Loading in a Web App
Use `check-last-edit` to ensure your users always have the latest translations without needing to clear their cache or reload the application, then fetch with `read-all` only when the timestamp changed.

### CI/CD Integration
Integrate translation fetching (`read-all`) directly into your build process to bundle the latest text with every deployment.
