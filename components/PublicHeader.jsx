import { jsx, jsxs } from "react/jsx-runtime";
import { Fragment } from "react";
import { observer } from "mobx-react-lite";
import { AppBar, Toolbar, Typography, Button, Container, Box } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import { useStores } from "../stores/StoreProvider";
import { translate } from "../locale/index.js";
import UiLanguageSelect from "./UiLanguageSelect";
const PublicHeader = observer(({ active, children }) => {
  const { uiStore, authStore } = useStores();
  const t = (key) => translate(uiStore.uiLanguage, key);
  return /* @__PURE__ */ jsx(AppBar, { position: "static", color: "transparent", elevation: 0, sx: { borderBottom: 1, borderColor: "divider", bgcolor: "background.paper", flexShrink: 0 }, children: /* @__PURE__ */ jsx(Container, { maxWidth: "lg", children: /* @__PURE__ */ jsxs(Toolbar, { disableGutters: true, children: [
    /* @__PURE__ */ jsxs(Box, { component: "a", href: "/", onClick: (e) => {
      e.preventDefault();
      uiStore.setView("home");
    }, sx: { display: "flex", alignItems: "center", cursor: "pointer", textDecoration: "none", color: "inherit" }, children: [
      /* @__PURE__ */ jsx(TranslateIcon, { sx: { mr: 1, color: "primary.main" } }),
      /* @__PURE__ */ jsx(Typography, { variant: "h6", sx: { fontWeight: "bold" }, children: "TnT" })
    ] }),
    /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1 } }),
    /* @__PURE__ */ jsx(UiLanguageSelect, {}),
    children,
    /* @__PURE__ */ jsx(Button, { color: active === "explore" ? "primary" : "inherit", onClick: () => uiStore.setView("explore"), sx: { mr: 1 }, children: t("nav.explore") }),
    /* @__PURE__ */ jsx(Button, { color: active === "docs" ? "primary" : "inherit", onClick: () => uiStore.setView("docs"), sx: { mr: 1 }, children: t("nav.docs") }),
    /* @__PURE__ */ jsx(Button, { color: active === "compare" ? "primary" : "inherit", onClick: () => uiStore.setView("compare"), sx: { mr: 1 }, children: t("nav.compare") }),
    authStore.currentUser ? /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: () => uiStore.setView("app"), children: t("nav.dashboard") }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("login"), sx: { mr: 1, display: { xs: "none", sm: "inline-flex" } }, children: t("auth.logIn") }),
      /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: () => uiStore.setView("register"), children: t("auth.signUp") })
    ] })
  ] }) }) });
});
var PublicHeader_src_default = PublicHeader;
export {
  PublicHeader_src_default as default
};
