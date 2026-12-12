import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { Container, Paper, Box, Typography, TextField, Button, InputAdornment, Link } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import LockIcon from "@mui/icons-material/Lock";
import { useStores } from "../stores/StoreProvider";
import { observer } from "mobx-react-lite";
const ResetPasswordPage = observer(() => {
  const { uiStore, authStore } = useStores();
  const [token, setToken] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tokenFromUrl = urlParams.get("token");
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    } else {
      uiStore.showAlert("Password reset token not found. Please request a new one.", "error");
      uiStore.setView("forgotPassword");
    }
  }, [uiStore]);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password || !confirmPassword) {
      uiStore.showAlert("Please fill in both password fields.", "warning");
      return;
    }
    if (password !== confirmPassword) {
      uiStore.showAlert("Passwords do not match.", "error");
      return;
    }
    if (token) {
      await authStore.resetPassword(token, password);
    }
  };
  return /* @__PURE__ */ jsx(Container, { component: "main", maxWidth: "xs", children: /* @__PURE__ */ jsxs(Paper, { elevation: 3, sx: { mt: 8, p: 4, display: "flex", flexDirection: "column", alignItems: "center" }, children: [
    /* @__PURE__ */ jsxs(
      Box,
      {
        onClick: () => uiStore.setView("home"),
        sx: { display: "flex", flexDirection: "column", alignItems: "center", cursor: "pointer", textDecoration: "none", color: "inherit" },
        children: [
          /* @__PURE__ */ jsx(TranslateIcon, { color: "primary", sx: { fontSize: 48, mb: 2 } }),
          /* @__PURE__ */ jsx(Typography, { component: "h1", variant: "h5", children: "Set New Password" })
        ]
      }
    ),
    /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { mt: 1, mb: 2, textAlign: "center" }, children: "Please enter your new password below." }),
    /* @__PURE__ */ jsxs(Box, { component: "form", onSubmit: handleSubmit, sx: { mt: 1, width: "100%" }, children: [
      /* @__PURE__ */ jsx(
        TextField,
        {
          margin: "normal",
          required: true,
          fullWidth: true,
          name: "password",
          label: "New Password",
          type: "password",
          id: "password",
          autoComplete: "new-password",
          autoFocus: true,
          value: password,
          onChange: (e) => setPassword(e.target.value),
          InputProps: {
            startAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx(LockIcon, {}) })
          }
        }
      ),
      /* @__PURE__ */ jsx(
        TextField,
        {
          margin: "normal",
          required: true,
          fullWidth: true,
          name: "confirmPassword",
          label: "Confirm New Password",
          type: "password",
          id: "confirmPassword",
          autoComplete: "new-password",
          value: confirmPassword,
          onChange: (e) => setConfirmPassword(e.target.value),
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
          children: "Reset Password"
        }
      ),
      /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { textAlign: "center" }, children: /* @__PURE__ */ jsx(Link, { href: "#", onClick: () => uiStore.setView("login"), children: "\u2190 Back to Log in" }) })
    ] })
  ] }) });
});
var ResetPasswordPage_default = ResetPasswordPage;
export {
  ResetPasswordPage_default as default
};
