import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { Container, Paper, Box, Typography, Button, CircularProgress, Alert } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import { useStores } from "../stores/StoreProvider";
import { translate } from "../locale/index.js";
const VerifyEmailPage = observer(() => {
  const { authStore, uiStore } = useStores();
  const t = (key) => translate(uiStore.uiLanguage, key);
  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("token");
    if (!token) {
      setStatus("error");
      setMessage(t("verify.invalid"));
      return;
    }
    authStore.verifyEmail(token).then((result) => {
      setStatus(result.success ? "success" : "error");
      setMessage(result.message);
    });
  }, []);
  const goToLogin = () => {
    window.history.replaceState({}, document.title, "/");
    uiStore.setView("login");
  };
  return /* @__PURE__ */ jsx(Container, { component: "main", maxWidth: "xs", children: /* @__PURE__ */ jsxs(Paper, { elevation: 3, sx: { mt: 8, p: 4, display: "flex", flexDirection: "column", alignItems: "center" }, children: [
    /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexDirection: "column", alignItems: "center" }, children: [
      /* @__PURE__ */ jsx(TranslateIcon, { color: "primary", sx: { fontSize: 48, mb: 2 } }),
      /* @__PURE__ */ jsx(Typography, { component: "h1", variant: "h5", sx: { mb: 2 }, children: t("verify.title") })
    ] }),
    status === "verifying" && /* @__PURE__ */ jsx(CircularProgress, {}),
    status !== "verifying" && /* @__PURE__ */ jsx(Alert, { severity: status === "success" ? "success" : "error", sx: { width: "100%", mb: 2 }, children: message }),
    /* @__PURE__ */ jsx(Button, { fullWidth: true, variant: "contained", onClick: goToLogin, children: t("verify.goToLogin") })
  ] }) });
});
var VerifyEmailPage_src_default = VerifyEmailPage;
export {
  VerifyEmailPage_src_default as default
};
