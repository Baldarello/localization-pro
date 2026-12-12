import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Container, Paper, Box, Typography, TextField, Button, InputAdornment, Link, Divider, Alert } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import { GoogleIcon } from "./icons";
import { useStores } from "../stores/StoreProvider";
import { observer } from "mobx-react-lite";
const LoginPage = observer(() => {
  const { authStore, uiStore } = useStores();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      uiStore.showAlert("Please enter both email and password.", "warning");
      return;
    }
    await authStore.login(email, password);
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
    /* @__PURE__ */ jsx(Typography, { component: "h2", variant: "subtitle1", color: "text.secondary", sx: { mb: 2 }, children: "Welcome Back" }),
    /* @__PURE__ */ jsxs(Alert, { severity: "info", sx: { width: "100%", mb: 2 }, children: [
      "Use ",
      /* @__PURE__ */ jsx("b", { children: "alice@example.com" }),
      " & ",
      /* @__PURE__ */ jsx("b", { children: "password" }),
      " or Google Sign-In."
    ] }),
    /* @__PURE__ */ jsxs(Box, { component: "form", onSubmit: handleSubmit, sx: { mt: 1, width: "100%" }, children: [
      /* @__PURE__ */ jsx(
        TextField,
        {
          margin: "normal",
          required: true,
          fullWidth: true,
          id: "email",
          label: "Email Address",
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
          label: "Password",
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
      /* @__PURE__ */ jsx(Link, { href: "#", variant: "body2", sx: { display: "block", textAlign: "right", mt: 1 }, onClick: () => uiStore.setView("forgotPassword"), children: "Forgot password?" }),
      /* @__PURE__ */ jsx(
        Button,
        {
          type: "submit",
          fullWidth: true,
          variant: "contained",
          sx: { mt: 3, mb: 2 },
          children: "Log In"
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
            children: "Sign in with Google"
          }
        )
      ] }),
      /* @__PURE__ */ jsxs(Typography, { variant: "body2", sx: { mt: 3, textAlign: "center" }, children: [
        "Don't have an account?",
        " ",
        /* @__PURE__ */ jsx(Link, { href: "#", onClick: () => uiStore.setView("register"), children: "Sign up" })
      ] })
    ] })
  ] }) });
});
var LoginPage_default = LoginPage;
export {
  LoginPage_default as default
};
