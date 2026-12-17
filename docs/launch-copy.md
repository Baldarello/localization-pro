# Launch copy — LocalizationPro (TnT) — ready to paste

Product: **LocalizationPro (TnT)** — open-source localization manager, agent-native via MCP.
Site: https://localizationpro.tnl.one · Docs: https://localizationpro.tnl.one/docs · MCP: `POST https://localizationpro-api.tnl.one/api/v1/mcp` · Repo: https://github.com/Baldarello/localization-pro (MIT)

---

## Product Hunt

**Name**: LocalizationPro (TnT)
**Tagline**: The open-source translation manager your AI agents can drive via MCP
**Topics**: Developer Tools, Open Source, Artificial Intelligence, SaaS

**Short description (≤60 chars)**: Agent-native i18n: MCP server + git-like branches, free & self-hostable.

**Full description**:

LocalizationPro (TnT) is an open-source localization manager (MIT) inspired by POEditor — projects, terms, translations, teams — with two things most i18n tools don't have:

1. **An MCP server built in.** `POST /api/v1/mcp` lets any agent (Claude, Cursor, Codex, your own scripts) list your projects, read and write translations per locale and branch, browse commit history — authenticated with a project API key. Agents without an account can self-register via the public `register` tool. There's even a "Copy agent prompt" button on the docs page to paste straight into your assistant.
2. **Git-like branching for translations.** Branches are isolated environments (main / staging / prod); every read/write accepts a `branch` param, changes are published with commits and diffs.

Plus: AI translation suggestions server-side (keys never reach the frontend), role-based team management, public project marketplace where the community can contribute on their own branch, import/export, REST + OpenAPI, and machine-readable docs for agents (`/llms.txt`, `.md` page variants, `/.well-known/mcp/server-card.json`).

Free cloud tier + fully self-hostable with Docker. If you ship software in multiple languages, this is the missing piece between your repo and your translators — and now between your agents and your strings.

**First comment (maker)**: What we're most excited about: the MCP endpoint. Paste the agent prompt from /docs into Claude and ask it to "translate the new onboarding strings to German on branch staging" — it just works. Self-hosting is one `docker compose up` away.

---

## Hacker News — Show HN

**Title**: Show HN: LocalizationPro – open-source translation manager with a built-in MCP server for AI agents

**Body**:

We built LocalizationPro (TnT), an open-source (MIT) localization manager, and made it agent-native: it exposes an MCP endpoint (`POST /api/v1/mcp`, streamable HTTP) so agents like Claude/Cursor/Codex can read and write translations, work on git-like branches (main/staging/prod) and commit changes — with per-project API keys, or self-registration via a public `register` tool for agents.

Highlights:
- MCP tools: list_projects, get_translations, get_branch_terms, set_translation, add_term, create_branch, commit_branch, get_term_history, list_public_projects, register…
- REST + OpenAPI, Swagger UI, import/export, team roles, AI translation suggestions (server-side keys), public project marketplace with contributor branches.
- Agent-friendly site: /llms.txt, .md variants of every page, /.well-known/mcp/server-card.json, and a "copy agent prompt" button on /docs.
- Cloud: https://localizationpro.tnl.one (free tier) · Self-host: https://github.com/Baldarello/localization-pro (Docker)

Happy to answer questions about the MCP design (stateless POST-only, SSE responses) and the branching model.

---

## dev.to / Hashnode article (outline + intro)

**Title**: Build an agent-native i18n pipeline: translations managed by AI agents over MCP

**Outline**:
1. The problem: strings live in code, translators in another tool, CI pulls stale JSON.
2. TnT model: projects/terms/locales + git-like branches + commits; REST for apps, MCP for agents.
3. The MCP server: stateless `POST /api/v1/mcp`, API-key auth, public `register` for agents, tool list; example: agent translates new keys on branch `staging` and commits.
4. CI integration: one curl in your pipeline fetches committed translations per locale (`get_translations` / REST) into your bundle.
5. Agent UX of the site itself: llms.txt, markdown variants, server-card, copy-prompt button.
6. Self-hosting with Docker; roadmap (2FA already in, marketplace, more).

**Intro paragraph** (paste-ready):
> Most teams manage translations in a SaaS silo and ship them via a JSON export in CI. We open-sourced LocalizationPro (TnT) to flip that: translations live in a git-like branching model with commits, exposed both as a REST API and as an MCP server — so your AI agents can read and write strings directly, and your CI just fetches the latest commit per locale.

---

## Reddit posts (short)

**r/Localization**: "We open-sourced our translation manager (MIT) with a built-in MCP server — your agents can read/write translations on branches. Self-host or free cloud: localizationpro.tnl.one. Feedback welcome!"

**r/ClaudeAI / r/LocalLLaMA**: "Claude can now manage your app's translations directly: LocalizationPro exposes POST /api/v1/mcp (list_projects, set_translation, commit_branch…). There's a copy-paste agent prompt on the docs page."

**r/webdev / r/SaaS**: "Show HN-style: open-source POEditor alternative with git-like branches for translations + REST/OpenAPI + MCP for agents. Docker self-host."

---

## Newsletter pitch (TLDR / Pointer style, ≤80 words)

> LocalizationPro (TnT) is an open-source (MIT) translation manager with a built-in MCP server: AI agents can list projects, read/write translations per locale and branch, and commit — via API keys or self-registration. Git-like branching for strings, REST+OpenAPI, free cloud tier, Docker self-host. localizationpro.tnl.one — repo: github.com/Baldarello/localization-pro

---

## Demo video storyboard (30–45s)

1. 0–5s: landing page, tagline.
2. 5–15s: open /docs → "Copy agent prompt" → paste into Claude Desktop/Cursor chat: "list my projects and translate the 5 new keys to Italian on branch staging".
3. 15–25s: agent calls MCP tools (show tool calls), commit_branch; show the diff/commit in the TnT UI.
4. 25–35s: CI snippet fetching translations; /explore public marketplace.
5. 35–45s: self-host Docker one-liner + links (repo, docs, MCP endpoint).
