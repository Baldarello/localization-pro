# TnT — prossimi passi (Dec 2026)

Stato verifica prod: MCP live su https://localizationpro-api.tnl.one/api/v1/mcp
- `initialize` OK (serverInfo tnt-localization-pro/1.0.0)
- anon `tools/list` espone solo i tool pubblici: `register`, `list_public_projects`
- `list_public_projects` anon OK (ritorna il progetto self "LocalizationPro")
- tool auth-gated anon → nascosto ("not found"), nessuna fuite di nomi tool

## Cose che posso fare io (agent)
1. Screenshot demo per Product Hunt / social (Playwright su prod: home, /docs, /explore, /compare, editor traduzioni)
2. Video storyboard già in docs/launch-copy.md → posso generare gli shot frame-by-frame
3. Scrivere/raffinare altri testi di launch (email cold outreach a maintainer di altri MCP, changelog, README badge)
4. Aggiungere test smoke automatici (script curl su initialize/tools/list/login fllows) in CI GitHub Actions
5. Aggiornare openapi.json + rigenerare client demo (autogen client.js da swagger) se vuoi
6. SEO technical: check sitemap/robots/OG su prod, performance pass (Lighthouse) su home/docs/compare
7. Preparare la PR per awesome-mcp-servers se riapre, o entry per altre awesome-list aperte
8. Monitoraggio: script che controlla healthcheck Coolify + endpoint MCP ogni X min e apre ticket YouTrack LOC se down

## Cose che può fare ChatGPT (o tu) — account personali
1. Pubblicare i testi di docs/launch-copy.md (Product Hunt, Show HN, dev.to, Reddit, newsletter)
2. Creare il Custom GPT "TnT Translator" (docs/chatgpt-custom-gpt.md) e condividerlo
3. Form free su mcp.so / mcpmarket.com (coda gratis ~2 settimane)
4. Pubblicare l'estensione VS Code (publisher drakonkat + PAT, `npx vsce publish` in vscode-extension/)
5. Triage ticket YouTrack LOC (LOC-2, LOC-3 → account di test)
6. Post su community: Discord/Slack di MCP, newsletter AI, podcast pitch
7. Video demo reale (lo storyboard c'è; registra lo screen)

## 🤖 Lista per GPT (ha browser + account personali) — Dic 2026

Contesto: TnT LocalizationPro è live in prod (main=1411ff0), MCP su registry ufficiale `io.github.drakonkat/tnt-localizationpro@1.0.0`, Glama verificato, Smithery via release v1.0.0, PR awesome-mcp-servers#23503 aperta. Account da usare: **drakonkat** (GitHub/YouTrack) dove serve identità tecnica.

1. **Product Hunt launch** — pubblica con i testi di `docs/launch-copy.md`, usa gli screenshot in `docs/launch-assets/` (home.png, docs.png, editor.png...). Account Product Hunt di Mauro/drakonkat.
2. **Show HN + dev.to + Reddit** (r/Localization, r/ClaudeAI, r/webdev) — post pronti in `docs/launch-copy.md`.
3. **Form free mcp.so e mcpmarket.com** — coda gratis ~2 settimane, dati in `docs/mcp-registry-submissions.md` §2.
4. **VS Code extension** — crea publisher `drakonkat` su https://marketplace.visualstudio.com + PAT Azure DevOps, poi `cd vscode-extension && npx vsce publish`. (Scaffold pronto, publisher già `drakonkat`.)
5. **Custom GPT "TnT Translator"** — crea su ChatGPT seguendo `docs/chatgpt-custom-gpt.md`, poi condividi il link pubblico.
6. **YouTrack LOC** — triage ticket: LOC-2 e LOC-3 da collegare retroattivamente all'account di test; rispondi ai ticket aperti. MCP YouTrack già configurato come Drakonkat.
7. **GitHub secret per uptime** — aggiungi `YOUTRACK_TOKEN` in repo Settings → Secrets (token dal profilo YouTrack di drakonkat): sblocca la creazione automatica del ticket LOC quando l'MCP va down (workflow `.github/workflows/uptime.yml` già attivo ogni 15 min).
8. **Video demo** — storyboard in `docs/launch-copy.md`, frame statici in `docs/launch-assets/`.
9. **Newsletter / community** — pitch a newsletter AI (testo in launch-copy.md), post su Discord/Slack MCP.
10. **Cold email** a maintainer di directory MCP — template in `docs/launch-extra.md`.
