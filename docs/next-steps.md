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
