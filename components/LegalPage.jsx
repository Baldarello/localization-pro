import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { AppBar, Toolbar, Typography, Button, Container, Box, Divider } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import { useStores } from "../stores/StoreProvider";
const legal = {
  en: {
    privacy: {
      title: "Privacy Policy",
      updated: "2026-12-15",
      sections: [
        { h: "1. Data controller", p: ["The controller of your personal data is TnT (\"we\", \"us\"), an open-source localization platform run by Mauro Adamo Mazzocchetti. Contact: mmazzocchetti@tnl.one."] },
        { h: "2. Data we collect", p: ["Account data: name, email address and a salted hash of your password. If you sign in with Google, we receive your Google profile (name, email, avatar).", "Content you create: projects, terms, translations, branches, commits, team roles and API key prefixes. API key secrets are shown only once at creation and are never stored in clear text.", "Technical data: IP address, user agent, request/response logs and WebSocket events, kept for security and debugging.", "Local storage: your theme and language preferences are stored in your browser's localStorage and never leave your device."] },
        { h: "3. Purposes and legal bases (GDPR)", p: ["We process your data to provide and operate the service (Art. 6(1)(b) GDPR), to authenticate you and keep the service secure (Art. 6(1)(f)), to send service emails such as password resets (Art. 6(1)(b)/(f)), and to run AI translation features only when you explicitly trigger them (Art. 6(1)(b)). We do not use your data for advertising and we do not sell it."] },
        { h: "4. AI features", p: ["When you run an AI action (e.g. auto-translate), the relevant source terms are sent to the configured AI provider (Google Gemini or an OpenAI-compatible gateway) solely to generate the translation. The AI provider acts as an independent controller for that processing."] },
        { h: "5. Third parties (processors)", p: ["Hosting: the app runs on our own VPS in the EU and the production database is hosted in a datacenter in Strasbourg, France (EU). Authentication may use Google OAuth. Transactional email is sent through our SMTP provider. These providers process data only to deliver their service to us, under data processing agreements."] },
        { h: "6. International transfers", p: ["All primary data is hosted in the EU (the database in France), so the core service involves no transfer outside the EEA. Some providers (e.g. Google) may process data outside the EEA; in that case transfers rely on EU Standard Contractual Clauses and adequacy decisions."] },
        { h: "7. Retention", p: ["Account and project data are kept until you delete your account or project. Deleted data is removed from the production database; backups are purged on rotation. Technical logs are kept for a limited period (30 days) for security and troubleshooting."] },
        { h: "8. Your rights", p: ["Under the GDPR you have the right to access, rectify, erase, restrict, port and object to processing of your personal data, and to withdraw consent at any time. You can exercise most rights directly in the app (profile page, project deletion); for anything else contact us. You also have the right to lodge a complaint with your supervisory authority (in Italy: Garante per la protezione dei dati personali)."] },
        { h: "9. Cookies and local storage", p: ["We use a single session cookie (httpOnly) for authentication, plus localStorage for theme/language preferences. We do not use tracking or advertising cookies."] },
        { h: "10. Security", p: ["Traffic is encrypted with TLS, passwords are salted and hashed, API key secrets are shown once, and protected branches cannot be modified through the API/MCP. No system is 100% secure, but we apply industry-standard measures."] },
        { h: "11. Changes to this policy", p: ["We may update this policy from time to time; the date above shows the last revision. Material changes will be announced in the app."] },
        { h: "12. Contact", p: ["For any privacy question or request: mmazzocchetti@tnl.one."] }
      ]
    },
    terms: {
      title: "Terms of Service",
      updated: "2026-12-14",
      sections: [
        { h: "1. Acceptance", p: ["By creating an account or using TnT (the \"Service\") you accept these Terms of Service and the Privacy Policy. If you use the Service on behalf of an organization, you confirm you are authorized to bind it."] },
        { h: "2. Account and credentials", p: ["You are responsible for keeping your password and API keys confidential. API key secrets are shown only once; anyone with a valid key can access the project data within the key's scope. Notify us immediately if you suspect misuse."] },
        { h: "3. Acceptable use", p: ["You may not use the Service for unlawful content or activities, to attack or abuse the infrastructure (scraping, brute force, spam), to resell access without written agreement, or to harm other users. The REST and MCP endpoints are rate-limited and monitored; abuse may lead to suspension."] },
        { h: "4. Your content", p: ["You keep ownership of the terms and translations you upload (\"Content\"). You grant us the license needed to store, process and display it to run the Service (including sending it to the AI provider when you trigger an AI action). You confirm you have the rights to the source text you submit."] },
        { h: "5. AI-generated output", p: ["AI translations are machine-generated and may be inaccurate. Review them before publishing; we are not responsible for decisions based on AI output."] },
        { h: "6. Availability", p: ["The Service is provided best-effort, without a formal SLA on the free tier. TnT is open source: you can self-host the full platform at any time, which is the recommended option if you need guaranteed availability."] },
        { h: "7. Fees and limits", p: ["The free cloud plan includes a limited number of projects (currently 3). Paid plans, if introduced, will be announced in advance with clear pricing; existing free features will not be removed without notice."] },
        { h: "8. Termination", p: ["You can delete your account and projects at any time from the app. We may suspend or terminate access for serious or repeated violations of these Terms, with notice where possible."] },
        { h: "9. Disclaimers and liability", p: ["The Service is provided \"as is\" without warranties of any kind, to the maximum extent permitted by law. To the same extent, our liability is limited to direct damages and capped at the amount you paid us in the 12 months before the event (zero for free use). Nothing in these Terms excludes liability that cannot be excluded by law (e.g. gross negligence, wilful misconduct)."] },
        { h: "10. Changes to these Terms", p: ["We may update these Terms; the date above shows the last revision. Continued use after a change means acceptance of the new version."] },
        { h: "11. Governing law", p: ["These Terms are governed by Italian law. Any dispute falls under the exclusive jurisdiction of the courts of Italy, without prejudice to mandatory consumer protection rules of your country of residence."] },
        { h: "12. Contact", p: ["Questions about these Terms: mmazzocchetti@tnl.one."] }
      ]
    }
  },
  it: {
    privacy: {
      title: "Privacy Policy",
      updated: "2026-12-15",
      sections: [
        { h: "1. Titolare del trattamento", p: ["Il titolare del trattamento dei tuoi dati personali e' TnT (\"noi\"), piattaforma open source di localizzazione gestita da Mauro Adamo Mazzocchetti. Contatto: mmazzocchetti@tnl.one."] },
        { h: "2. Dati che raccogliamo", p: ["Dati dell'account: nome, email e hash con salt della password. Se accedi con Google, riceviamo il tuo profilo Google (nome, email, avatar).", "Contenuti che crei: progetti, termini, traduzioni, branch, commit, ruoli del team e prefissi delle API key. I secret delle API key sono mostrati una sola volta alla creazione e non sono mai salvati in chiaro.", "Dati tecnici: indirizzo IP, user agent, log di richiesta/risposta ed eventi WebSocket, conservati per sicurezza e debug.", "Archiviazione locale: preferenze di tema e lingua in localStorage del browser, non lasciano mai il tuo dispositivo."] },
        { h: "3. Finalita' e basi giuridiche (GDPR)", p: ["Trattiamo i tuoi dati per fornire ed erogare il servizio (art. 6(1)(b) GDPR), per autenticarti e mantenere il servizio sicuro (art. 6(1)(f)), per inviarti email di servizio come il reset password (art. 6(1)(b)/(f)), e per eseguire le funzionalita' AI solo quando le attivi esplicitamente (art. 6(1)(b)). Non usiamo i tuoi dati per pubblicita' e non li vendiamo."] },
        { h: "4. Funzionalita' AI", p: ["Quando esegui un'azione AI (es. traduzione automatica), i termini sorgente pertinenti vengono inviati al provider AI configurato (Google Gemini o un gateway OpenAI-compatibile) esclusivamente per generare la traduzione. Il provider AI agisce come titolare autonomo per quel trattamento."] },
        { h: "5. Terzi (responsabili del trattamento)", p: ["Hosting: l'app gira su un VPS proprio nell'UE e il database di produzione e' ospitato in un datacenter a Strasburgo, Francia (UE). L'autenticazione puo' usare Google OAuth. Le email transazionali sono inviate tramite il nostro provider SMTP. Questi soggetti trattano i dati solo per erogare il loro servizio, in base ad accordi di nomina a responsabile del trattamento."] },
        { h: "6. Trasferimenti extra-UE", p: ["Tutti i dati principali sono ospitati nell'UE (il database in Francia), quindi il servizio principale non comporta trasferimenti fuori dallo SEE. Alcuni provider (es. Google) possono trattare dati fuori dallo SEE; in tal caso i trasferimenti si basano su Clausole Contrattuali Tipo UE e decisioni di adequatezza."] },
        { h: "7. Conservazione", p: ["I dati di account e progetto sono conservati finche' non elimini account o progetto. I dati eliminati vengono rimossi dal database di produzione; i backup sono purgati alla rotazione. I log tecnici sono conservati per un periodo limitato (30 giorni)."] },
        { h: "8. I tuoi diritti", p: ["Ai sensi del GDPR hai diritto di accesso, rettifica, cancellazione, limitazione, portabilita' e opposizione al trattamento, nonche' di revocare il consenso in qualsiasi momento. Puoi esercitare la maggior parte dei diritti direttamente dall'app (pagina profilo, eliminazione progetti); per il resto contattaci. Hai altresi' diritto di reclamo all'autorita' di controllo (in Italia: Garante per la protezione dei dati personali)."] },
        { h: "9. Cookie e archiviazione locale", p: ["Usiamo un singolo cookie di sessione (httpOnly) per l'autenticazione, oltre a localStorage per tema/lingua. Non usiamo cookie di tracciamento o pubblicitari."] },
        { h: "10. Sicurezza", p: ["Il traffico e' cifrato con TLS, le password sono salate e hashate, i secret delle API key sono mostrati una volta sola e i branch protetti non sono modificabili via API/MCP. Nessun sistema e' sicuro al 100%, ma applichiamo misure standard del settore."] },
        { h: "11. Modifiche a questa informativa", p: ["Potremmo aggiornare questa informativa; la data in cima indica l'ultima revisione. Le modifiche rilevanti saranno segnalate nell'app."] },
        { h: "12. Contatti", p: ["Per qualsiasi domanda o richiesta privacy: mmazzocchetti@tnl.one."] }
      ]
    },
    terms: {
      title: "Termini di Servizio",
      updated: "2026-12-14",
      sections: [
        { h: "1. Accettazione", p: ["Creando un account o usando TnT (il \"Servizio\") accetti questi Termini di Servizio e la Privacy Policy. Se usi il Servizio per conto di un'organizzazione, dichiari di essere autorizzato a vincolare l'organizzazione."] },
        { h: "2. Account e credenziali", p: ["Sei responsabile della riservatezza di password e API key. I secret delle API key sono mostrati una sola volta; chiunque abbia una chiave valida puo' accedere ai dati del progetto entro l'ambito della chiave. Segnalaci subito eventuali abusi sospetti."] },
        { h: "3. Uso consentito", p: ["Non puoi usare il Servizio per contenuti o attivita' illeciti, per attaccare o abusare l'infrastruttura (scraping, brute force, spam), per rivendere l'accesso senza accordo scritto, o per danneggiare altri utenti. Gli endpoint REST e MCP sono limitati e monitorati; gli abusi possono portare alla sospensione."] },
        { h: "4. I tuoi contenuti", p: ["Mantieni la proprieta' di termini e traduzioni che carichi (\"Contenuti\"). Ci concedi la licenza necessaria per salvarli, trattarli e mostrarli per erogare il Servizio (incluso l'invio al provider AI quando attivi un'azione AI). Dichiari di avere i diritti sul testo sorgente che invii."] },
        { h: "5. Output generato dall'AI", p: ["Le traduzioni AI sono generate automaticamente e possono essere imprecise. Verificale prima di pubblicarle; non siamo responsabili per decisioni prese in base all'output dell'AI."] },
        { h: "6. Disponibilita'", p: ["Il Servizio e' fornito best-effort, senza SLA formale sul piano gratuito. TnT e' open source: puoi self-hostare l'intera piattaforma in qualsiasi momento, opzione consigliata se ti serve disponibilita' garantita."] },
        { h: "7. Costi e limiti", p: ["Il piano cloud gratuito include un numero limitato di progetti (attualmente 3). Eventuali piani a pagamento saranno annunciati in anticipo con prezzi chiari; le funzionalita' gratuite esistenti non saranno rimosse senza preavviso."] },
        { h: "8. Risoluzione", p: ["Puoi eliminare account e progetti in qualsiasi momento dall'app. Possiamo sospendere o terminare l'accesso in caso di violazioni gravi o reiterate di questi Termini, con preavviso quando possibile."] },
        { h: "9. Esclusione di garanzie e limitazione di responsabilita'", p: ["Il Servizio e' fornito \"cosi' com'e'\" senza garanzie di alcun tipo, nella misura massima consentita dalla legge. Allo stesso modo la nostra responsabilita' e' limitata ai danni diretti e al massimale pari a quanto ci hai pagato nei 12 mesi precedenti l'evento (zero per uso gratuito). Questi Termini non escludono responsabilita' che non possono essere escluse per legge (es. dolo o colpa grave)."] },
        { h: "10. Modifiche ai Termini", p: ["Potremmo aggiornare questi Termini; la data in cima indica l'ultima revisione. L'uso continuato dopo una modifica comporta accettazione della nuova versione."] },
        { h: "11. Legge applicabile", p: ["Questi Termini sono regolati dalla legge italiana. Ogni controversia e' devoluta in via esclusiva ai fori italiani, fatti salvi i diritti imperativi di tutela del consumatore del tuo Paese di residenza."] },
        { h: "12. Contatti", p: ["Domande su questi Termini: mmazzocchetti@tnl.one."] }
      ]
    }
  }
};
const LegalPage = ({ page }) => {
  const { uiStore } = useStores();
  const [lang, setLang] = useState("en");
  const content = legal[lang][page];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = content.title + " - TnT";
  }, [lang, content.title]);
  const navLink = (view, label) => /* @__PURE__ */ jsx(Button, { color: "inherit", size: "small", onClick: () => uiStore.setView(view), sx: { textTransform: "none" }, children: label });
  return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexDirection: "column", minHeight: "100vh", bgcolor: "background.default" }, children: [
    /* @__PURE__ */ jsx(
      AppBar,
      {
        position: "static",
        color: "transparent",
        elevation: 0,
        sx: { borderBottom: 1, borderColor: "divider", flexShrink: 0 },
        children: /* @__PURE__ */ jsx(Container, { maxWidth: "lg", children: /* @__PURE__ */ jsxs(Toolbar, { disableGutters: true, children: [
          /* @__PURE__ */ jsxs(Box, { component: "a", href: "/", onClick: (e) => { e.preventDefault(); uiStore.setView("home"); }, sx: { display: "flex", alignItems: "center", cursor: "pointer", textDecoration: "none", color: "inherit" }, children: [
            /* @__PURE__ */ jsx(TranslateIcon, { sx: { mr: 2, color: "primary.main" } }),
            /* @__PURE__ */ jsx(Typography, { variant: "h6", sx: { fontWeight: "bold" }, children: "TnT" })
          ] }),
          /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1 } }),
          /* @__PURE__ */ jsx(Button, { color: uiStore.view === "docs" ? "primary" : "inherit", onClick: () => uiStore.setView("docs"), sx: { mr: 1 }, children: "Docs" }),
          /* @__PURE__ */ jsx(Button, { color: uiStore.view === "privacy" ? "primary" : "inherit", onClick: () => uiStore.setView("privacy"), sx: { mr: 1 }, children: "Privacy" }),
          /* @__PURE__ */ jsx(Button, { color: uiStore.view === "terms" ? "primary" : "inherit", onClick: () => uiStore.setView("terms"), sx: { mr: 1 }, children: "Terms" }),
          /* @__PURE__ */ jsxs(Button, { variant: lang === "en" ? "contained" : "text", color: "inherit", size: "small", onClick: () => setLang("en"), sx: { minWidth: 0, px: 1 }, children: ["EN"] }),
          /* @__PURE__ */ jsxs(Button, { variant: lang === "it" ? "contained" : "text", color: "inherit", size: "small", onClick: () => setLang("it"), sx: { minWidth: 0, px: 1, mr: 1 }, children: ["IT"] }),
          /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("login"), sx: { mr: 1, display: { xs: "none", sm: "inline-flex" } }, children: "Login" }),
          /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: () => uiStore.setView("register"), sx: { display: { xs: "none", sm: "inline-flex" } }, children: "Sign Up" })
        ] }) })
      }
    ),
    /* @__PURE__ */ jsx(Box, { component: "main", id: "main", sx: { flexGrow: 1 }, children: /* @__PURE__ */ jsx(Container, { maxWidth: "md", sx: { py: { xs: 3, md: 5 } }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h3", component: "h1", sx: { fontWeight: "bold", mb: 1 }, children: content.title }),
      /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mb: 3 }, children: (lang === "it" ? "Ultimo aggiornamento: " : "Last updated: ") + content.updated }),
      /* @__PURE__ */ jsx(Divider, { sx: { mb: 3 } }),
      content.sections.map((s, i) => /* @__PURE__ */ jsxs(Box, { key: i, sx: { mb: 3 }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h2", sx: { fontWeight: 600, mb: 1 }, children: s.h }),
        s.p.map((p, j) => /* @__PURE__ */ jsx(Typography, { key: j, paragraph: true, color: "text.secondary", children: p })),
        s.list ? /* @__PURE__ */ jsxs("ul", { sx: { pl: 3, color: "text.secondary" }, children: s.list.map((li, k) => /* @__PURE__ */ jsx("li", { key: k, children: /* @__PURE__ */ jsx(Typography, { component: "span", color: "text.secondary", children: li }) })) }) : null
      ] }))
    ] }) }),
    /* @__PURE__ */ jsx(Box, { component: "footer", sx: { py: 4, textAlign: "center", flexShrink: 0, borderTop: 1, borderColor: "divider" }, children: /* @__PURE__ */ jsxs(Container, { maxWidth: "lg", children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "center", gap: 3, flexWrap: "wrap", mb: 2 }, children: [
        navLink("home", "Home"),
        navLink("docs", "Docs"),
        navLink("privacy", "Privacy"),
        navLink("terms", "Terms"),
        /* @__PURE__ */ jsx(Button, { color: "inherit", size: "small", href: "https://github.com/Baldarello/localization-pro", target: "_blank", rel: "noopener noreferrer", children: "GitHub" })
      ] }),
      /* @__PURE__ */ jsxs(Typography, { variant: "body2", color: "text.secondary", children: [
        "\xA9 ",
        (/* @__PURE__ */ new Date()).getFullYear(),
        " TnT. All rights reserved."
      ] })
    ] }) })
  ] });
};
var LegalPage_default = LegalPage;
export {
  LegalPage_default as default
};
