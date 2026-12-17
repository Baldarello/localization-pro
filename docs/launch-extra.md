# Launch extra — testi pronti

## Cold email a maintainer di altri MCP / directory
Oggetto: TnT LocalizationPro — MCP server per traduzioni, ora nel registry ufficiale
Ciao [nome],
abbiamo appena pubblicato su MCP Registry ufficiale `io.github.drakonkat/tnt-localizationpro`: un server MCP open source (MIT) per gestire traduzioni con branching git-like (main/staging/prod), commit e diff, marketplace di progetti pubblici e API key per agente. Cloud free su https://localizationpro.tnl.one, self-host via Docker. Se hai una lista/directory dove aggiungerlo, il manifest è `server.json` nel repo (github.com/Baldarello/localization-pro). Grazie!

## Changelog v1.0.0
- MCP server (Streamable HTTP) con 14 tool: register/list_public_projects pubblici, CRUD traduzioni, branch, commit, history
- REST API + OpenAPI autogenerato + client JS autogenerato (scripts/gen-client.mjs)
- Branching git-like per traduzioni (main/staging/prod, commit, merge, history)
- Marketplace progetti pubblici con branch di contribuzione
- Email verification + 2FA TOTP + recovery codes
- Agent experience: llms.txt, .md pages, /.well-known/mcp/server-card.json, copy-prompt su /docs
- Pagina /compare vs Lokalise/POEditor/Crowdin
- CI: smoke test MCP + uptime check 15min

## Badge README (scegli uno)
[![MCP Registry](https://img.shields.io/badge/MCP_Registry-io.github.drakonkat%2Ftnt--localizationpro-blue)](https://registry.modelcontextprotocol.io)
[![Glama](https://img.shields.io/badge/Glama-verified-green)](https://glama.ai)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE.md)
