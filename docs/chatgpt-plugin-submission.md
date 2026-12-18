# ChatGPT plugin submission

[OpenAI Platform draft](https://platform.openai.com/plugins/manage/plugin_asdk_app_6b24f9d48b208191b08c528c7bf63673) · [Submission guide](https://developers.openai.com/plugins/deploy/submission)

Package the two JSON files in `plugin/` and `public/icon-512.png` renamed to `icon.png` at the ZIP root.
The manifest contains the metadata, five positive cases and three negative cases.
Enter the walkthrough URL, release notes and dedicated MCP Prod Smoke credentials in the private review panel. Never commit credentials or include them in the ZIP.

The registered public client `chatgpt` uses authorization code with S256 PKCE and the exact callback assigned in the MCP panel.
The OAuth-only resource is `https://localizationpro-api.tnl.one/api/v1/mcp/chatgpt`.
The original `/api/v1/mcp` keeps its existing authentication options.
Tokens use the existing session store, with 90-second codes, one-hour access tokens and rotating refresh tokens limited to 30 days.
Run `node backend/scripts/test-chatgpt.cjs` to check the flow against an in-memory session store.

Set `OPENAI_APPS_CHALLENGE` at runtime in Coolify, redeploy and verify the API domain from the MCP panel.
Connect the dedicated demo account, inspect tool discovery and run all cases before requesting review.
