import { jsx, jsxs } from "react/jsx-runtime";
import { observer } from "mobx-react-lite";
import { Box, Container, Paper, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import PublicHeader from "./PublicHeader";
import { useStores } from "../stores/StoreProvider";
import { translate } from "../locale/index.js";
const ROWS = [
  ["Open source (MIT) + self-host (Docker)", true, false, false, false],
  ["MCP server for AI agents (read/write translations, branches, commits)", true, false, false, false],
  ["Git-like branching for translations (main/staging/prod + commits/diffs)", true, false, true, false],
  ["REST API + OpenAPI spec + Swagger UI", true, true, true, true],
  ["AI translation suggestions (server-side keys)", true, true, true, true],
  ["Public project marketplace with contributor branches", true, false, false, false],
  ["Per-project API keys for CI/agents", true, true, true, true],
  ["Machine-readable docs for agents (llms.txt, .md pages, MCP server-card)", true, false, false, false],
  ["Free cloud tier", true, true, true, true]
];
const ComparePage = observer(() => {
  const { uiStore } = useStores();
  const t = (key) => translate(uiStore.uiLanguage, key);
  const lang = ["en", "it"].includes(uiStore.uiLanguage) ? uiStore.uiLanguage : "en";
  const content = {
    en: {
      title: "TnT vs Lokalise vs POEditor vs Crowdin",
      subtitle: "How LocalizationPro (TnT) compares on the things that matter for agent-driven workflows: open source, MCP, branching, API.",
      feature: "Feature",
      note: "Comparison based on public features of each product as of Dec 2026. TnT is free and open source; the cloud tier is free for small teams."
    },
    it: {
      title: "TnT vs Lokalise vs POEditor vs Crowdin",
      subtitle: "Come si confronta LocalizationPro (TnT) sulle cose che contano per workflow agent-driven: open source, MCP, branching, API.",
      feature: "Funzionalit\xE0",
      note: "Confronto basato sulle funzionalit\xE0 pubbliche dei prodotti a dicembre 2026. TnT \xE8 gratis e open source; il piano cloud \xE8 gratuito per i team piccoli."
    }
  }[lang];
  const cols = ["TnT (LocalizationPro)", "Lokalise", "POEditor", "Crowdin"];
  return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexDirection: "column", minHeight: "100vh", bgcolor: "background.default" }, children: [
    /* @__PURE__ */ jsx(PublicHeader, { active: "compare" }),
    /* @__PURE__ */ jsx(Box, { component: "main", sx: { flexGrow: 1 }, children: /* @__PURE__ */ jsxs(Container, { maxWidth: "lg", sx: { py: { xs: 3, md: 5 } }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h3", component: "h1", fontWeight: "bold", gutterBottom: true, children: content.title }),
      /* @__PURE__ */ jsx(Typography, { variant: "h6", color: "text.secondary", sx: { mb: 4 }, children: content.subtitle }),
      /* @__PURE__ */ jsx(Paper, { variant: "outlined", sx: { overflowX: "auto" }, children: /* @__PURE__ */ jsxs(Table, { size: "small", children: [
        /* @__PURE__ */ jsx(TableHead, { children: /* @__PURE__ */ jsxs(TableRow, { children: [
          /* @__PURE__ */ jsx(TableCell, { children: content.feature }),
          cols.map((c) => /* @__PURE__ */ jsx(TableCell, { sx: { fontWeight: "bold" }, children: c }, c))
        ] }) }),
        /* @__PURE__ */ jsx(TableBody, { children: ROWS.map((r) => /* @__PURE__ */ jsxs(TableRow, { children: [
          /* @__PURE__ */ jsx(TableCell, { children: r[0] }),
          r.slice(1).map((v, i) => /* @__PURE__ */ jsx(TableCell, { children: v ? "\u2705" : "\u2014" }, i))
        ] }, r[0])) })
      ] }) }),
      /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mt: 2 }, children: content.note })
    ] }) })
  ] });
});
var ComparePage_src_default = ComparePage;
export {
  ComparePage_src_default as default
};
