# MCP registry submissions — ready-to-paste

Everything below is prepared; only the account-bound clicks remain (see bottom).

## 1. Official MCP Registry (registry.modelcontextprotocol.io — also surfaced at github.com/mcp) — HIGHEST PRIORITY

Manifest already in repo root: `server.json` (name `io.github.baldarello/tnt-localizationpro`, remote `streamable-http` → `https://localizationpro-api.tnl.one/api/v1/mcp`).

The publisher is a **standalone binary** (NOT an npm package — `npx @modelcontextprotocol/publisher` 404s). Windows/PowerShell:

```powershell
# 1) download the binary once
Invoke-WebRequest -Uri "https://github.com/modelcontextprotocol/registry/releases/latest/download/mcp-publisher_windows_amd64.tar.gz" -OutFile "$env:TEMP\mcp-publisher.tar.gz"
tar xf "$env:TEMP\mcp-publisher.tar.gz" -C "$env:TEMP" mcp-publisher.exe
# 2) login with GitHub OAuth (opens browser; use the Baldarello account to verify the io.github.baldarello namespace)
& "$env:TEMP\mcp-publisher.exe" login
# 3) publish from the repo root (reads ./server.json)
cd E:\Project\TND\localization-pro
& "$env:TEMP\mcp-publisher.exe" publish
# 4) verify
Invoke-RestMethod "https://registry.modelcontextprotocol.io/v0.1/servers?search=io.github.baldarello/tnt-localizationpro"
```

(Linux/macOS equivalent: `curl -L .../mcp-publisher_linux_amd64.tar.gz | tar xz mcp-publisher && ./mcp-publisher login && ./mcp-publisher publish`.)

## 2. mcpservers.org (form — replaces awesome-mcp-servers PRs, which are closed)

Submit at https://mcpservers.org/submit — fields:

- **Name**: TnT - LocalizationPro
- **Repository**: https://github.com/Baldarello/localization-pro
- **Homepage / URL**: https://localizationpro.tnl.one
- **Transport**: Streamable HTTP
- **Endpoint URL**: https://localizationpro-api.tnl.one/api/v1/mcp
- **Description**: Translation management for AI agents: list projects, read/write translations per locale and git-like branch, browse commit history, contribute to the public project marketplace. Auth via project API key; agents can self-register via the public `register` tool. Docs for agents: /llms.txt, /docs.md, /.well-known/mcp/server-card.json, /openapi.json.
- **Tools**: register (public), list_public_projects (public), list_projects, get_project, get_project_locales, get_translations, get_branch_terms, list_branches, list_commits, get_term_history, set_translation, add_term, create_branch, commit_branch
- **Auth**: API key headers `X-Api-Key-Prefix` + `Authorization: Bearer <secret>` (per-project, created in the dashboard), or session cookie from `POST /api/v1/auth/login`
- **Category**: Developer Tools / Localization

## 3. Smithery (smithery.ai)

Manifest already in repo root: `smithery.yaml` (`target: remote`, `startCommand.type: streamable-http`).

**UPDATE Dec 2026: Smithery shut down its CLI/API/proxy on 2026-10-31** — `smithery login` now fails with "Failed to create authentication session: Not Found". smithery.ai is now a pure directory (powered by Arcade.dev). No CLI needed:

- Tag a GitHub release on the repo (`gh release create v1.0.0 ...` — done, tag `v1.0.0` on dev) and Smithery's crawler auto-discovers `smithery.yaml` within ~24h.
- Smithery's crawler sends a real MCP `initialize` to the endpoint — verified locally that our endpoint answers `initialize` and `tools/list` correctly.

## 4. Other marketplaces (web forms / CLI, same metadata as #2)

- Glama.ai → https://glama.ai/mcp/servers (add server, remote URL)
- PulseMCP → https://www.pulsemcp.com/submit
- mcp.so → https://mcp.so (submit server)
- MCP Market (mcpmarket.com) → submit
- VS Code MCP gallery / Cursor directory: covered automatically once the official registry entry is live; otherwise submit via the client's directory form with the same metadata.

## 5. GitHub awesome lists (PR only where still accepted)

- `punkpeye/awesome-mcp-servers`: entry to add under "Developer Tools":
  `- **[TnT - LocalizationPro](https://github.com/Baldarello/localization-pro)** - Translation management MCP for AI agents (projects, locales, git-like branches, commits, public marketplace). Remote: https://localizationpro-api.tnl.one/api/v1/mcp`
  (wong2/awesome-mcp-servers no longer accepts PRs — use mcpservers.org instead.)

## What I (the agent) already did

- `server.json` + `smithery.yaml` in repo root, README MCP section with config snippet and badge (commit 041fba4 on dev).
- Verified the endpoint passes registry health checks: `initialize` → serverInfo `tnt-localization-pro/1.0.0`, `tools/list` → tools.
- Site-side agent discovery on staging/prod: `/.well-known/mcp/server-card.json`, `/llms.txt`, `/docs.md`, "Copy agent prompt" button on /docs.

## Remaining (human accounts): run the commands/forms above, then announce (Product Hunt / Show HN / dev.to / Reddit) with the drafts I'll prepare next.

## UPDATE Dec 2026 — paywall reality check

- **PulseMCP**: submission form closed (paused); will auto-ingest from the official MCP Registry when it reopens. Nothing to do.
- **mcp.so / mcpmarket.com**: $39 one-time only for instant publish + verified badge; the FREE review queue still exists (up to ~2 weeks). Use the free queue.
- **Smithery**: CLI/API shut down 2026-10-31; listing happens via `smithery.yaml` + GitHub release tag (v1.0.0 created).
- **Official registry + Glama + Smithery auto-discovery** are the high-value free channels — already covered.
