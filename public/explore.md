# Explore public projects — TnT

Marketplace of public localization projects open to community contributions.

- Web page: [Explore](/explore) (live list, search and language filter)
- API: `GET /api/v1/public/projects?q=<query>&lang=<code>` — public projects only (id, name, description, languages, term count, contributor count)
- Project detail: `GET /api/v1/public/projects/<projectId>` — visible for `public` and `unlisted` projects; `private` projects return 404
- Public translation preview: `GET /api/v1/public/projects/<projectId>/translations?branch=<branch>&locale=<code>` (committed state; defaults: current branch, default language)

## How contribution works

1. Open a project's contribution link: `/contribute/<projectId>` (append `?ref=<referralCode>` to credit the inviter).
2. Sign up or log in, then pick the languages you want to translate.
3. You are added as a **translator** and get a personal branch `contrib-<nome>-<id>` copied from the project's current branch.
4. Your translations are written **only to your branch** — never to `main`/protected branches. The project owner reviews the diff and merges it (`POST /api/v1/projects/<projectId>/branches/merge`).
5. Translators can only write locales assigned to them and only their own `contrib-<nome>-<id>` branch; both REST and MCP enforce this.

## Visibility

Project admins set the visibility from the team dialog ("Share & visibility"):

- `private` (default): team members only
- `unlisted`: reachable only via the `/contribute/<projectId>` link
- `public`: listed in this marketplace and via the MCP tool `list_public_projects`

## Referral program

Every account has a personal referral code. Registration links (`/register?ref=<code>` or `/contribute/<projectId>?ref=<code>`, also accepted by the MCP `register` tool) record who invited whom. Your stats: `GET /api/v1/users/me/referrals` (masked emails + count).
