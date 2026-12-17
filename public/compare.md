# TnT (LocalizationPro) vs Lokalise vs POEditor vs Crowdin

Feature comparison on the things that matter for agent-driven workflows (as of Dec 2026):

| Feature | TnT (LocalizationPro) | Lokalise | POEditor | Crowdin |
|---|---|---|---|---|
| Open source (MIT) + self-host (Docker) | ✅ | — | — | — |
| MCP server for AI agents (read/write translations, branches, commits) | ✅ | — | — | — |
| Git-like branching for translations (main/staging/prod + commits/diffs) | ✅ | — | ✅ | — |
| REST API + OpenAPI spec + Swagger UI | ✅ | ✅ | ✅ | ✅ |
| AI translation suggestions (server-side keys) | ✅ | ✅ | ✅ | ✅ |
| Public project marketplace with contributor branches | ✅ | — | — | — |
| Per-project API keys for CI/agents | ✅ | ✅ | ✅ | ✅ |
| Machine-readable docs for agents (llms.txt, .md pages, MCP server-card) | ✅ | — | — | — |
| Free cloud tier | ✅ | ✅ | ✅ | ✅ |

TnT is free and open source; the cloud tier (https://localizationpro.tnl.one) is free for small teams. MCP endpoint: `POST https://localizationpro-api.tnl.one/api/v1/mcp`. Repo: https://github.com/Baldarello/localization-pro
