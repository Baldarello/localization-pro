import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Container, Paper, Box, Typography, TextField, Button, InputAdornment, Link } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import EmailIcon from "@mui/icons-material/Email";
import { useStores } from "../stores/StoreProvider";
const ForgotPasswordPage = () => {
  const { uiStore, authStore } = useStores();
  const [email, setEmail] = useState("");
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      uiStore.showAlert("Please enter your email address.", "warning");
      return;
    }
    await authStore.forgotPassword(email);
    setEmail("");
  };
  return /* @__PURE__ */ jsx(Container, { component: "main", maxWidth: "xs", children: /* @__PURE__ */ jsxs(Paper, { elevation: 3, sx: { mt: 8, p: 4, display: "flex", flexDirection: "column", alignItems: "center" }, children: [
    /* @__PURE__ */ jsxs(
      Box,
      {
        onClick: () => uiStore.setView("home"),
        sx: { display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer", textDecoration: "none", color: "inherit" },
        children: [
          /* @__PURE__ */ jsx(TranslateIcon, { color: "primary", sx: { fontSize: 48, mb: 2 } }),
          /* @__PURE__ */ jsx(Typography, { component: "h1", variant: "h5", children: "Forgot Password?" })
        ]
      }
    ),
    /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { mt: 1, mb: 2, textAlign: "center" }, children: "No worries, we'll send you reset instructions." }),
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
        Button,
        {
          type: "submit",
          fullWidth: true,
          variant: "contained",
          sx: { mt: 3, mb: 2 },
          children: "Reset Password"
        }
      ),
      /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { textAlign: "center" }, children: /* @__PURE__ */ jsx(Link, { href: "#", onClick: () => uiStore.setView("login"), children: "\u2190 Back to Log in" }) })
    ] })
  ] }) });
};
var ForgotPasswordPage_default = ForgotPasswordPage;
export {
  ForgotPasswordPage_default as default
};
