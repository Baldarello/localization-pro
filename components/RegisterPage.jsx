import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { Container, Paper, Box, Typography, TextField, Button, InputAdornment, Link } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import PersonIcon from "@mui/icons-material/Person";
import { useStores } from "../stores/StoreProvider";
const RegisterPage = () => {
  const { uiStore, authStore } = useStores();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // ref di invito (link /register?ref=<code> o /contribute/<id>?ref=<code>)
  const refCode = new URLSearchParams(window.location.search).get("ref");
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      uiStore.showAlert("Please fill in all fields.", "warning");
      return;
    }
    await authStore.register(name, email, password, refCode);
  };
  return /* @__PURE__ */ jsx(Container, { component: "main", maxWidth: "xs", children: /* @__PURE__ */ jsxs(Paper, { elevation: 3, sx: { mt: 8, p: 4, display: "flex", flexDirection: "column", alignItems: "center" }, children: [
    /* @__PURE__ */ jsxs(
      Box,
      {
        onClick: () => uiStore.setView("home"),
        sx: { display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer", textDecoration: "none", color: "inherit" },
        children: [
          /* @__PURE__ */ jsx(TranslateIcon, { color: "primary", sx: { fontSize: 48, mb: 2 } }),
          /* @__PURE__ */ jsx(Typography, { component: "h1", variant: "h5", children: "Create an Account" })
        ]
      }
    ),
    /* @__PURE__ */ jsxs(Box, { component: "form", onSubmit: handleSubmit, sx: { mt: 3, width: "100%" }, children: [
      refCode && /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", sx: { textAlign: "center" }, children: "You were invited via a referral link." }),
      /* @__PURE__ */ jsx(
        TextField,
        {
          margin: "normal",
          required: true,
          fullWidth: true,
          id: "name",
          label: "Full Name",
          name: "name",
          autoComplete: "name",
          autoFocus: true,
          value: name,
          onChange: (e) => setName(e.target.value),
          InputProps: {
            startAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx(PersonIcon, {}) })
          }
        }
      ),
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
          autoComplete: "new-password",
          value: password,
          onChange: (e) => setPassword(e.target.value),
          InputProps: {
            startAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx(LockIcon, {}) })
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
          children: "Sign Up"
        }
      ),
      /* @__PURE__ */ jsxs(Typography, { variant: "body2", sx: { textAlign: "center" }, children: [
        "Already have an account?",
        " ",
        /* @__PURE__ */ jsx(Link, { href: "#", onClick: () => uiStore.setView("login"), children: "Log in" })
      ] })
    ] })
  ] }) });
};
var RegisterPage_default = RegisterPage;
export {
  RegisterPage_default as default
};
