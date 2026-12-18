# ChatGPT App Directory (plugin ufficiale) — submission checklist

Il server MCP remoto è già pronto: `https://localizationpro-api.tnl.one/api/v1/mcp` (Streamable HTTP).
La verifica dominio serve un challenge token su `/.well-known/openai-apps-challenge` — route già nel backend, basta la env `OPENAI_APPS_CHALLENGE` (Coolify prod BE + staging BE) con il token che dà la dashboard OpenAI.

## Requisiti (dic 2026)
- Organizzazione OpenAI Platform verificata (dashboard developers.openai.com)
- MCP server pubblico su HTTPS stabile + domain ownership via challenge token
- Manifest/metadata: nome, descrizione, icona, privacy URL, terms URL, support contact
- Demo account con dati di esempio per i reviewer
- 5 test case (3 che devono funzionare, 2 che devono fallire bene)
- UI widget opzionale (MIME MCP Apps + CSP); tools-only è accettato
- Review manuale ~2 settimane

## Metadata pronti
- Nome: TnT - LocalizationPro
- Endpoint MCP: https://localizationpro-api.tnl.one/api/v1/mcp
- Privacy: https://localizationpro.tnl.one/privacy — Terms: https://localizationpro.tnl.one/terms
- Support: ticket via sezione Support in app (YouTrack LOC) / repo GitHub
- Repo: https://github.com/Baldarello/localization-pro
- Registry ufficiale: io.github.drakonkat/tnt-localizationpro@1.0.0
- Glama: glama.ai/mcp/connectors/io.github.drakonkat/tnt-localizationpro

## Demo account per reviewer
- email: mcpsmoke-prod@tnl.one / pass: ProdSmoke-2026-x7 (progetto "MCP Prod Smoke")
- oppure progetto pubblico self "LocalizationPro" (proj-ce95a96314288d65) nel marketplace

## Test case (5)
1. ✅ list_public_projects (anon) → ritorna LocalizationPro
2. ✅ register (anon, nuova email di test) → crea account
3. ✅ login + list_projects + get_translations sul progetto demo (con API key o sessione demo)
4. ❌ set_translation senza auth → errore auth (non deve scrivere)
5. ❌ set_translation su branch protected (main) come translator → rifiutato

## Passi humana (Mauro/drakonkat)
1. developers.openai.com → verifica organizzazione
2. Ottieni challenge token → mettilo in env `OPENAI_APPS_CHALLENGE` su Coolify (prod BE + staging BE) → verifica GET https://localizationpro-api.tnl.one/.well-known/openai-apps-challenge
3. Dashboard → "Upload and submit your plugin": endpoint MCP, manifest, metadata, privacy/terms, demo account, 5 test case, screenshot da Developer Mode
4. Aspetta review (~2 settimane), poi l'app è nel directory ChatGPT (@mention o tools menu)
