# AGENTS.md — LocalizationPro (TnT)

Guida rapida per agenti e sviluppatori: canoni di sviluppo e harness del progetto.
`backend/guidelines.md` è legacy e parzialmente stale: non usarlo, non aggiornarlo.

## Stack

- **Frontend**: React 18 + MobX + MUI v7 + Vite, **JavaScript puro** (`.js`/`.jsx`, niente TypeScript, niente tsconfig). Stile di riferimento: `E:\Project\TND\Prodotti\quix-loader-server`.
- **Backend**: Node **CommonJS** (`require`/`module.exports`), Express 4 + Sequelize 6, Passport (sessione + Google OAuth), WebSocket (`ws`), Swagger (`swagger-jsdoc` + `swagger-ui-express`).
- Node **22.23.5** (`.nvmrc` in root e backend), npm.

## Harness (comandi)

```bash
# frontend (root)
npm install
npm run dev        # Vite su http://localhost:5173
npm run build      # build in dist/

# backend
cd backend && npm install
npm run dev        # db:migrate + nodemon bin/www.js su http://localhost:3001
npm start          # idem senza nodemon
npm run db:migrate / db:migrate:status / db:seed:all   # sequelize-cli
```

- Env: root `.env` (`API_BASE_URL`, `REACT_APP_IS_PROD`, `NOINDEX`, `SITE_URL`) — vedi `.env.example`; backend `.env` — vedi `backend/.env.example` (include le chiavi AI: `AI_BASE_URL`/`AI_API_KEY`/`AI_MODEL` oppure `GEMINI_API_KEY`/`GEMINI_MODEL`).
- **AI actions**: le chiavi AI vivono SOLO nel backend. Il frontend chiama `POST /api/v1/ai/generate` (`backend/src/routes/ai.js`, auth + rate-limit, max 20k char) che usa il gateway OpenAI-compatible (`AI_BASE_URL` + `/chat/completions`, bearer `AI_API_KEY`, modello `AI_MODEL`) oppure Google GenAI (`GEMINI_API_KEY`, modello `GEMINI_MODEL` default `gemini-2.5-flash`). Helper unico `aiGenerateText` in `stores/ProjectStore.js` (fetch al backend, cookie di sessione). Mai `define` di chiavi in `vite.config.js`.
- API: prefisso `/api/v1`, Swagger UI su `/api-docs`, spec versionato in `openapi.json` (root). La spec si **rigenera** con `cd backend && npm run gen:openapi` (lo script legge lo stack del router Express: i path nuovi entrano come stub `TODO`, quelli gia' documentati restano intatti). **Ogni modifica sensata alle route API va seguita da `npm run gen:openapi` + commit di `openapi.json`**, cosi' la spec non va in drift. Non editare `openapi.json` a mano per aggiungere path: falli generare, poi completa a mano solo summary/schema degli stub.
- **MCP endpoint**: `POST /api/v1/mcp` (Streamable HTTP stateless, solo POST; GET/DELETE → 405) in `backend/src/routes/mcp.js`, auth via `authenticateOptional` (sessione Passport **oppure** API key via header `X-Api-Key-Prefix` + `Authorization: Bearer <secret>`). **Anonimi: solo il tool pubblico `register`** (signup via agente, pass min 8); tutti gli altri tool sono raggiungibili solo autenticati e verificano la membership sul progetto (`project.team[user.id]`). Client: `Accept: application/json, text/event-stream` + `Content-Type: application/json`, body JSON-RPC 2.0. Dopo il register l'agente fa login via REST `/api/v1/auth/login` (cookie di sessione riutilizzabile sull'MCP) oppure crea una API key di progetto.
  - Tool lettura: `list_projects`, `get_project`, `get_project_locales`, `get_translations` (stato **committato** dell'ultimo commit del branch), `get_branch_terms` (working terms non committati), `list_branches`, `list_commits`, `get_term_history` (valore del termine a ogni commit + working value).
  - Tool scrittura: `set_translation` (upsert su branch, param `branch` opzionale), `add_term`, `create_branch` (copia terms+commits da un source branch), `commit_branch` (snapshot working terms in un commit). Permessi: admin/editor scrivono tutto; translator solo le lingue assegnate. I branch funzionano come ambienti separati (es. `main`/`staging`/`prod`): ogni tool accetta `branch`. I branch `isProtected` sono bloccati in scrittura/commit anche via MCP; API key invalida -> 401 (non anonimo).
- Auth: `X-User-ID` header accettato solo se `NODE_ENV !== "production"` **e** `DEV_USER_ID_HEADER=true` (backdoor dev esplicita, mai di default); in prod valgono sessione cookie (SameSite=lax, httpOnly) e API key. Il frontend non salva ningún token in localStorage: solo cookie di sessione (`credentials: "include"`). `.dockerignore` in root esclude `.git`/`.env*`/`node_modules`/`dist` dall'immagine frontend.
  - Nota: `get_translations` legge l'ultimo commit del branch, `get_branch_terms` i working terms non committati. DAO: `upsertTranslation`/`addTerm`/`bulkUpdateTerms` hanno un parametro opzionale `branchName` in coda (retrocompatibile).
- **Routing SPA**: route vere `/` (home), `/docs` (docs), `/explore` (marketplace progetti pubblici, `ExplorePage`), `/contribute/:projectId` (pagina pubblica di contribuzione, `ContributePage` + `uiStore.contributeProjectId`), `/privacy` e `/terms` (pagine legali, componente `LegalPage` EN/IT) — `UiStore.setView` fa `pushState` sul path per queste view, `App.jsx` legge il path all'avvio (il vecchio `?view=docs` redireziona a `/docs`) e sincronizza con `popstate`. Le altre view (login, register, app...) restano interne via `uiStore.view`.
- **Lingua UI dell'app**: `uiStore.uiLanguage` (default `en`, persistita in `localStorage`); le 5 lingue UI sono le stesse del progetto self (en/it/es/de/fr, `UI_LANGUAGES` in `locale/index.js`). Header pubblico comune `PublicHeader` (props `active`, `children`) usato da tutte le pagine pubbliche (HomePage, ExplorePage, ContributePage, DocsPage, LegalPage): logo, selettore lingua compatto `UiLanguageSelect` (bandierina), nav Explore/Docs e Login/Sign Up oppure Dashboard; nel menu account dell'app c'e' la voce con sottomenu `UiLanguageMenuItem` (Header). Dizionari in `locale/{en,it,es,de,fr}.json`, helper `translate(lang, key)` (fallback en poi chiave). I contenuti lunghi di landing/docs/legal esistono solo in en/it: lí si usa `lang` con fallback en mentre il selettore legge `uiStore.uiLanguage`. Le chiavi sono le stesse dei termini del progetto self "LocalizationPro".
- **Header dell'app loggata** (`components/Header.jsx`): a sinistra il contesto (back + nome progetto + id copiabile + BranchSelector), a destra solo azioni globali (Commit se ci sono modifiche, Explore, campanella notifiche) e il **menu utente** (avatar + nome) che raccoglie in sezioni: profilo, impostazioni di progetto (API Spec, Import/Export, Manage Branches/API Keys/AI Actions/Manage Team per admin), app (Docs, Explore pubblici, lingua UI, tema) e logout. Niente chip Free/Upgrade o menu "..." separati.
- **Gotcha componenti precompilati**: in `jsxs(type, props, key)` il terzo argomento e' la key, NON i children — gli children vanno dentro props (`jsxs(Select, { ...props, children: [...] })`). Un `jsxs(Select, {...}, [...])` renderizza un Select senza figli (menu vuoto). Quando si edita a mano un componente compilato, gli children vanno dentro le props.
- **Progetti pubblici / community**: `Project.visibility` = `private` (default) | `unlisted` | `public` e `Project.description` (testo pubblico, max 2000 char); solo admin li cambia (`PUT /api/v1/projects/:projectId/visibility` accetta `visibility` e/o `description`, UI in TeamManager "Share & visibility"). Endpoint pubblici no-login rate-limited in `backend/src/routes/public.js`: `GET /api/v1/public/projects`, `GET /api/v1/public/projects/:id`, `GET /api/v1/public/projects/:id/translations`, `POST /api/v1/public/projects/:id/contribute` (aggiunge l'utente come translator con le lingue scelte e crea il branch `contrib-<nome>-<id>` copiato dal branch corrente). **Guard**: translator scrive solo sul proprio branch `contrib-<nome>-<id>` e solo le lingue assegnate — enforced sia REST (`requireWriteAccess` in `middleware/auth.js`) sia MCP (`canWriteBranch`/`canWriteLocale` in `mcp.js`). Il merge lo fa l'owner (`POST /:projectId/branches/merge`). Marketplace MCP anonimo: tool `list_public_projects`. **Progetto self pubblico**: all'avvio del backend `backend/src/database/ensureSelfProject.js` crea idempotente il progetto pubblico "LocalizationPro" (owner: account di servizio `bot+localizationpro@tnl.one`, password random) con le stringhe reali dell'UI su `main` — appare nel marketplace e la community puo' tradurre l'app stessa.
- **Referral**: ogni utente ha `referralCode` (generato a registrazione); `POST /auth/register` e il tool MCP `register` accettano `ref` opzionale (link `/register?ref=<code>`, `/contribute/<id>?ref=<code>`); su `User` ci sono `referredBy`/`referredAt`; stats in `GET /api/v1/users/me/referrals` (email mascherate) e UI in ProfilePage. Solo tracciamento, nessun pagamento.
- **Markdown for Agents** (https://keep.md/tools/markdown-for-agents): il frontend in prod non usa `serve` ma `server.cjs` (root, CJS), che serve `dist/` con fallback SPA e content negotiation: `Accept: text/markdown` → versione `.md` della pagina (`/`, `/docs`), header `Link: <...>; rel="alternate"; type="text/markdown"` + `Vary: Accept` sulle risposte HTML, URL diretti `/.md`, `/index.md`, `/docs.md`, `/privacy.md`, `/terms.md`. Contenuti agent in `public/index.md`, `public/docs.md`, `public/privacy.md`, `public/terms.md`; `llms.txt`, `sitemap.xml` e `robots.txt` generati a build dal plugin `seo-markdown-agents` in `vite.config.js` (usa `SITE_URL`, default `https://localizationpro.tnl.one`). SEO: meta description/OG/Twitter/canonical/JSON-LD iniettati in `index.html` dallo stesso plugin; `NOINDEX=true` aggiunge meta robots noindex e `robots.txt` Disallow.

## Canoni di codice

- **JS puro dappertutto**: no tipi TS, no decoratori MobX (`makeAutoObservable` rende i getter computed da soli).
- Codice minimo: niente astrazioni, guardie o complessità senza una necessità concreta.
- No `ref`/`useRef` salvo necessità reale: per stato UI e salvataggi usa lo stato React/MobX esistente, senza flag paralleli che lo duplicano.
- Commit convenzionali: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`.
- Backend: modelli in `backend/src/database/models`, DAO in `backend/src/database/dao`, route in `backend/src/routes`, middleware in `backend/src/middleware`, config in `backend/src/database/config/config.js`.
- Nessuna suite di test: verifica = `npm run build` (frontend), boot backend, smoke test su staging.

## Canoni di sicurezza

- **Mai secret nel repo**: `.env` (root e backend) ignorati e mai tracciati; niente `ENV <SECRET>=...` con valori di default nei Dockerfile (`SESSION_SECRET`/`DB_PASS` vanno solo a runtime — in prod senza `SESSION_SECRET` il backend esce con errore). Login page e seeder senza credenziali demo hard-coded.
- **CORS allowlist** in `backend/app.js` (`isAllowedOrigin`): FRONTEND_URL + localhost + `*.tnl.one`, mai reflect di origini arbitrarie con `credentials: true`.
- **Authz**: ogni route `/api/v1/projects/:projectId*` passa `requireProjectMember` (middleware in `backend/src/middleware/auth.js`): sessione → membro del team; API key → `apiKey.projectId === projectId`. Le route admin/team usano `isProjectAdmin`; anche `PUT /:projectId/languages` e `PUT /:projectId/defaultLanguage` sono admin-only. `PUT /users/:userId/*` verifica `req.user.id === userId`; le settings utente sono allowlist (`commitNotifications`, `mentionNotifications`). `GET /api/v1/users` ritorna solo self + co-membri (senza googleId/referralCode). Branch `isProtected`: bloccati in scrittura/commit/delete/merge sia REST (`requireBranchNotProtected` in middleware/auth.js, dopo `requireWriteAccess`) sia MCP. `createBranchFromCommit` cerca il commit solo dentro i branch del progetto (no IDOR cross-project). Rimuovere un membro revoca anche le sue API key del progetto. L'MCP fa il check in `getAccessibleProject`. X-User-ID solo fuori produzione con `DEV_USER_ID_HEADER=true`.
- **Rate limit** in-memory (`rateLimit` in middleware/auth.js) su login/register/forgot-password/reset-password e sull'endpoint MCP.
- **Email**: interpolare solo valori escapati con `escapeHtml` (helpers/mailer.js) negli HTML delle email.
- **OAuth**: linking account per email solo se `profile._json.email_verified === true` (UserDao.findOrCreateGoogleUser).
- **Frontend statico** (`server.cjs`): path normalizzati e `startsWith(DIST)` SIA per i file statici SIA per la variante `.md` (content negotiation); header di sicurezza + CSP su tutte le risposte (niente script inline: lo skip-link usa `:focus` in CSS).
- **Licenza**: MIT — `LICENSE.md` con `SPDX-License-Identifier: MIT` e anno corrente, campo `license: "MIT"` in entrambi i package.json.

## Database e dati — regole d'oro

- Migrazioni **sequelize-cli** in `backend/src/database/migrations/`, eseguite automaticamente da `npm start`/`npm run dev`, tracciate in `SequelizeMeta`.
- **Mai** eseguire migrazioni a mano su produzione; **mai** modificare migrazioni esistenti — solo nuove migrazioni additive.
- Ambienti DB separati: dev = SQLite locale (`database.sqlite`, gitignored); staging = SQLite isolato (volume Coolify `tnt-staging-db`); prod = MySQL `tnlone_tnt`. Lo staging non deve mai puntare al DB di prod.
- Prima di toccare il layer DB: dump dello schema su staging prima/dopo e diff (dev/staging esistono apposta per le prove).

## Ambienti e deploy (Coolify)

- Progetto Coolify **LocalizationPro** (uuid `f0g8kgkgo0w8w0s4okk4404s`), server `193.42.60.186`.
- **Prod = branch `main`**: frontend `localizationpro.tnl.one`, backend `localizationpro-api.tnl.one` (MySQL `92.42.104.18/tnlone_tnt`).
- **Staging = branch `dev`, auto-deploy via webhook** (GitHub App `nic1-github`) a ogni push su `dev`:
  - frontend `staging-localizationpro.tnl.one` (uuid `mkxfktpcvddg49u9q91oanp0`, build con `NOINDEX=true` buildtime)
  - backend `staging-localizationpro-api.tnl.one` (uuid `k6sqd9ioschsoroolozqce40`, `NOINDEX=true` runtime, SQLite su volume, email disabilitate)
- DNS: `tnl.one` è su **Google Cloud DNS**, record A manuali verso `193.42.60.186` (Coolify non gestisce la zona). TLS: validare i domini staging in Coolify UI per Let's Encrypt.
- **Rilascio in prod = merge `dev` → `main`**: webhook redeploya prod e `db:migrate` è no-op (SequelizeMeta già popolato).
- Staging non indicizzabile: `NOINDEX=true` produce meta robots `noindex, nofollow` + `robots.txt` `Disallow: /` (frontend) e header `X-Robots-Tag: noindex, nofollow` (backend). Mai su prod.
- Dettagli completi (UUID, env, gotcha webhook) nel documento Hindsight `localizationpro-staging-coolify-auto-deploy-su-dev`.

## Git

- `main` = produzione (non pushare direttamente), `dev` = staging. Si lavora su `dev` (o feature branch da `dev`); il push su `dev` rideploya lo staging automaticamente.
