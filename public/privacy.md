# TnT Privacy Policy

Last updated: 2026-12-15. Italian version available at `/privacy` (toggle IT).

## 1. Data controller
The controller of your personal data is TnT ("we", "us"), an open-source localization platform run by Mauro Adamo Mazzocchetti. Contact: mmazzocchetti@tnl.one.

## 2. Data we collect
- **Account data**: name, email address, salted hash of your password. If you sign in with Google, we receive your Google profile (name, email, avatar).
- **Content you create**: projects, terms, translations, branches, commits, team roles, API key prefixes. API key secrets are shown only once at creation and never stored in clear text.
- **Technical data**: IP address, user agent, request/response logs, WebSocket events (security and debugging).
- **Local storage**: theme and language preferences in your browser's localStorage; they never leave your device.

## 3. Purposes and legal bases (GDPR)
We process your data to provide and operate the service (Art. 6(1)(b)), to authenticate you and keep the service secure (Art. 6(1)(f)), to send service emails such as password resets (Art. 6(1)(b)/(f)), and to run AI translation features only when you explicitly trigger them (Art. 6(1)(b)). No advertising use, no selling of data.

## 4. AI features
When you run an AI action (e.g. auto-translate), the relevant source terms are sent to the configured AI provider (Google Gemini or an OpenAI-compatible gateway) solely to generate the translation. The AI provider acts as an independent controller for that processing.

## 5. Third parties (processors)
Hosting: app on our own VPS in the EU, production database in a datacenter in Strasbourg, France (EU). Authentication may use Google OAuth; transactional email via our SMTP provider. They process data only to deliver their service, under data processing agreements.

## 6. International transfers
All primary data is hosted in the EU (database in France), so the core service involves no transfer outside the EEA. Some providers (e.g. Google) may process data outside the EEA under EU Standard Contractual Clauses / adequacy decisions.

## 7. Retention
Account and project data until you delete them (removed from the production DB; backups purged on rotation). Technical logs kept for a limited period (30 days).

## 8. Your rights
Access, rectification, erasure, restriction, portability, objection, and withdrawal of consent (GDPR). Most can be exercised in-app (profile, project deletion); you can also lodge a complaint with your supervisory authority (Italy: Garante per la protezione dei dati personali).

## 9. Cookies and local storage
One httpOnly session cookie for authentication + localStorage for theme/language. No tracking or advertising cookies.

## 10. Security
TLS in transit, salted+hashed passwords, API key secrets shown once, protected branches not writable via API/MCP.

## 11. Changes
This policy may be updated; the date above is the last revision. Material changes are announced in the app.

## 12. Contact
mmazzocchetti@tnl.one
