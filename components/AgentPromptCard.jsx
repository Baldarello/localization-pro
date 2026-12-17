import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { Box, Button, Paper, Typography } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { useStores } from "../stores/StoreProvider";
import { translate } from "../locale/index.js";
import { API_BASE_URL } from "../ApiClient";
import { buildAgentPrompt } from "../agentPrompt.js";
const AgentPromptCard = observer(() => {
  const { uiStore } = useStores();
  const t = (key) => translate(uiStore.uiLanguage, key);
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(buildAgentPrompt(API_BASE_URL));
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  return /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { p: 3, mb: 3, borderColor: "primary.main", bgcolor: "action.hover" }, children: [
    /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, mb: 1 }, children: [
      /* @__PURE__ */ jsx(SmartToyIcon, { color: "primary" }),
      /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h3", fontWeight: "bold", children: t("docs.agentCardTitle") })
    ] }),
    /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", paragraph: true, children: t("docs.agentCardText") }),
    /* @__PURE__ */ jsx(Button, { variant: "contained", size: "small", startIcon: copied ? /* @__PURE__ */ jsx(CheckIcon, {}) : /* @__PURE__ */ jsx(ContentCopyIcon, {}), onClick: copy, children: copied ? t("docs.copied") : t("docs.copyAgentPrompt") })
  ] });
});
var AgentPromptCard_src_default = AgentPromptCard;
export {
  AgentPromptCard_src_default as default
};
