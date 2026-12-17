import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Link,
  TextField
} from "@mui/material";
import { useStores } from "../stores/StoreProvider";
import { translate } from "../locale/index.js";
const SupportDialog = observer(({ open, onClose, onCreated }) => {
  const { apiClient, uiStore, projectStore } = useStores();
  const t = (key) => translate(uiStore.uiLanguage, key);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [ticket, setTicket] = useState(null);
  const handleClose = () => {
    if (sending) return;
    setSubject("");
    setMessage("");
    setError(null);
    setTicket(null);
    onClose();
  };
  const handleSubmit = async () => {
    setSending(true);
    setError(null);
    const p = projectStore.selectedProject;
    const context = p ? `project: ${p.name} (${p.id}), branch: ${projectStore.currentBranch?.name || "main"}` : "";
    try {
      const res = await apiClient.createSupportTicket(subject.trim(), message.trim(), context);
      setTicket(res);
      if (onCreated) onCreated();
    } catch (e) {
      setError(e.code === "support_not_configured" ? t("support.notConfigured") : e.message || t("support.error"));
    } finally {
      setSending(false);
    }
  };
  const valid = subject.trim().length >= 3 && message.trim().length >= 10;
  return /* @__PURE__ */ jsxs(Dialog, { open, onClose: handleClose, fullWidth: true, maxWidth: "sm", children: [
    /* @__PURE__ */ jsx(DialogTitle, { children: t("support.title") }),
    /* @__PURE__ */ jsxs(DialogContent, { children: [
      /* @__PURE__ */ jsx(DialogContentText, { sx: { mb: 2 }, children: t("support.intro") }),
      error && /* @__PURE__ */ jsx(Alert, { severity: "error", sx: { mb: 2 }, children: error }),
      ticket && /* @__PURE__ */ jsxs(Alert, { severity: "success", sx: { mb: 2 }, children: [
        t("support.success"),
        " ",
        ticket.url ? /* @__PURE__ */ jsx(Link, { href: ticket.url, target: "_blank", rel: "noopener noreferrer", children: ticket.idReadable }) : ticket.idReadable
      ] }),
      /* @__PURE__ */ jsx(
        TextField,
        {
          autoFocus: true,
          margin: "dense",
          label: t("support.subject"),
          fullWidth: true,
          value: subject,
          onChange: (e) => setSubject(e.target.value),
          disabled: sending || !!ticket,
          sx: { mb: 2 }
        }
      ),
      /* @__PURE__ */ jsx(
        TextField,
        {
          margin: "dense",
          label: t("support.message"),
          fullWidth: true,
          multiline: true,
          rows: 6,
          value: message,
          onChange: (e) => setMessage(e.target.value),
          disabled: sending || !!ticket,
          helperText: t("support.messageHelper")
        }
      )
    ] }),
    /* @__PURE__ */ jsx(DialogActions, { children: ticket ? /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: handleClose, children: t("common.close") }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: handleClose, disabled: sending, children: t("common.cancel") }),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "contained",
          onClick: handleSubmit,
          disabled: !valid || sending,
          startIcon: sending ? /* @__PURE__ */ jsx(CircularProgress, { size: 16 }) : null,
          children: sending ? t("support.sending") : t("support.submit")
        }
      )
    ] }) })
  ] });
});
var SupportDialog_src_default = SupportDialog;
export {
  SupportDialog_src_default as default
};
