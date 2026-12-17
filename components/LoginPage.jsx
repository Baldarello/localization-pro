import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Container, Paper, Box, Typography, TextField, Button, InputAdornment, Link, Divider, Alert } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import { GoogleIcon } from "./icons";
import { useStores } from "../stores/StoreProvider";
import { observer } from "mobx-react-lite";
import { translate } from "../locale/index.js";
const LoginPage = observer(() => {
  const { authStore, uiStore } = useStores();
  const t = (key) => translate(uiStore.uiLanguage, key);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      uiStore.showAlert("Please enter both email and password.", "warning");
      return;
    }
    await authStore.login(email, password, otp || undefined);
  };
  const handleGoogleLogin = () => {
    authStore.loginWithGoogle();
  };
  return /* @__PURE__ */ jsx(Container, { component: "main", maxWidth: "xs", children: /* @__PURE__ */ jsxs(Paper, { elevation: 3, sx: { mt: 8, p: 4, display: "flex", flexDirection: "column", alignItems: "center" }, children: [
    /* @__PURE__ */ jsxs(
      Box,
      {
        onClick: () => uiStore.setView("home"),
        sx: { display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer", textDecoration: "none", color: "inherit" },
        children: [
          /* @__PURE__ */ jsx(TranslateIcon, { color: "primary", sx: { fontSize: 48, mb: 2 } }),
          /* @__PURE__ */ jsx(Typography, { component: "h1", variant: "h5", children: "TnT" })
        ]
      }
    ),
    /* @__PURE__ */ jsx(Typography, { component: "h2", variant: "subtitle1", color: "text.secondary", sx: { mb: 2 }, children: t("auth.welcomeBack") }),
    authStore.pendingVerificationEmail && /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { mb: 2, width: "100%" }, onClose: () => {
      authStore.pendingVerificationEmail = null;
    }, action: /* @__PURE__ */ jsx(Button, { color: "inherit", size: "small", onClick: () => authStore.resendVerificationEmail(authStore.pendingVerificationEmail), children: t("auth.resendVerification") }), children: t("auth.emailNotVerified") }),
    authStore.otpRequired && /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { mb: 2, width: "100%" }, onClose: () => {
      authStore.otpRequired = false;
    }, children: t("auth.otpRequired") }),
    /* @__PURE__ */ jsxs(Box, { component: "form", onSubmit: handleSubmit, sx: { mt: 1, width: "100%" }, children: [
      /* @__PURE__ */ jsx(
        TextField,
        {
          margin: "normal",
          required: true,
          fullWidth: true,
          id: "email",
          label: t("auth.email"),
          name: "email",
          autoComplete: "email",
          autoFocus: true,
          value: email,
          onChange: (e) => setEmail(e.target.value),
          InputProps: {
            startAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx(EmailIcon, {}) })
          }
        }
      ),
      /* @__PURE__ */ jsx(
        TextField,
        {
          margin: "normal",
          required: true,
          fullWidth: true,
          name: "password",
          label: t("auth.password"),
          type: "password",
          id: "password",
          autoComplete: "current-password",
          value: password,
          onChange: (e) => setPassword(e.target.value),
          InputProps: {
            startAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx(LockIcon, {}) })
          }
        }
      ),
      authStore.otpRequired && /* @__PURE__ */ jsx(
        TextField,
        {
          margin: "normal",
          required: true,
          fullWidth: true,
          id: "otp",
          label: t("auth.otpCode"),
          name: "otp",
          autoComplete: "one-time-code",
          autoFocus: true,
          inputProps: { maxLength: 8, inputMode: "numeric", pattern: "[0-9A-Fa-f ]*" },
          helperText: t("auth.otpHint"),
          value: otp,
          onChange: (e) => setOtp(e.target.value)
        }
      ),
      /* @__PURE__ */ jsx(Link, { href: "#", variant: "body2", sx: { display: "block", textAlign: "right", mt: 1 }, onClick: () => uiStore.setView("forgotPassword"), children: t("auth.forgotPassword") }),
      /* @__PURE__ */ jsx(
        Button,
        {
          type: "submit",
          fullWidth: true,
          variant: "contained",
          sx: { mt: 3, mb: 2 },
          children: t("auth.logIn")
        }
      ),
      authStore.isGoogleAuthEnabled && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Divider, { sx: { my: 2 }, children: /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", children: "OR" }) }),
        /* @__PURE__ */ jsx(
          Button,
          {
            fullWidth: true,
            variant: "outlined",
            startIcon: /* @__PURE__ */ jsx(GoogleIcon, {}),
            onClick: handleGoogleLogin,
            children: t("auth.signInGoogle")
          }
        )
      ] }),
      /* @__PURE__ */ jsxs(Typography, { variant: "body2", sx: { mt: 3, textAlign: "center" }, children: [
        "Don't have an account?",
        " ",
        /* @__PURE__ */ jsx(Link, { href: "#", onClick: () => uiStore.setView("register"), children: t("auth.signUp") })
      ] })
    ] })
  ] }) });
});
var LoginPage_default = LoginPage;
export {
  LoginPage_default as default
};
