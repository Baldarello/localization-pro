# TnT - Terms and Translations

## The Smart Way to Localize Your Projects

A powerful platform inspired by POEditor, designed for developers and translation teams. Streamline your workflow with branching, AI assistance, and robust team management.

## Everything You Need, All in One Place

- **Git-like Branching** — Work on features in isolation. Create branches from the main line or any commit, then merge when ready.
- **Compare & Merge** — Visually compare branches with a word-level diff and merge changes back into your main branch with confidence.
- **Team Management** — Assign roles (Admin, Editor, Translator) and specific languages to team members for controlled access.
- **AI Translations** — Get instant, high-quality translation suggestions to speed up your workflow.
- **Commit History** — Track every change with a detailed commit log. View historical states and restore versions by creating a new branch.
- **Real-time Collaboration** — Discuss translations directly on a term using comments, with @mentions to notify specific team members.
- **Import & Export** — Easily move your data in and out. Supports JSON for single-language files and CSV for bulk translations.
- **Secure Authentication** — Secure your projects with both traditional email/password login and seamless Google OAuth 2.0 sign-in.
- **MCP Server for AI Agents** — Connect any MCP client (Claude, Cursor, ...) to read and write translations straight from your agent. Branches work as separate environments.

## Built for AI Agents (MCP)

TnT exposes a [Model Context Protocol](https://modelcontextprotocol.io) endpoint at `POST /api/v1/mcp` (Streamable HTTP). Agents can list projects, read and write translations, browse branches and commit history — authenticated with the same project API key as the REST API. Agents without an account can self-register via the public `register` tool.

Configure your MCP client (e.g. `.mcp.json` / `mcp.json`):

```json
{
  "mcpServers": {
    "tnt": {
      "url": "https://localizationpro-api.tnl.one/api/v1/mcp",
      "headers": {
        "X-Api-Key-Prefix": "tnt_key_...",
        "Authorization": "Bearer tnt_sec_..."
      }
    }
  }
}
```

See `/docs` (Markdown version: `/docs.md`) for the full tool list, CI/language examples and setup steps.

## Choose Your Plan

Start for free and scale as you grow. Powerful localization for every team size.

### Open Source — Forever Free
Self-host on your own infrastructure for complete control and unlimited access.
- Unlimited Projects
- Unlimited Terms
- Unlimited Team Members
- Full Feature Access

### Cloud - Free — Free
Perfect for personal projects and small teams to get started. Generous limits, no credit card required.
- 3 Projects
- 5,000 Terms per Project
- 5 Team Members per Project
- Community Support

### Cloud - Pro & Enterprise — Coming Soon
The ultimate solution for professional teams, businesses, and enterprises that need to scale.
- Unlimited Projects, Terms and Team Members
- Priority Support & SLA

## Links

- API & MCP documentation: `/docs` (Markdown version: `/docs.md`)
- Privacy Policy: `/privacy` (Markdown version: `/privacy.md`)
- Terms of Service: `/terms` (Markdown version: `/terms.md`)
- OpenAPI specification: `/api-docs` on the API host (`openapi.json`)
- Source code: https://github.com/Baldarello/localization-pro
