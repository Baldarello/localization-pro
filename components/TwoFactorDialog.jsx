import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography
} from "@mui/material";
import { QRCodeSVG } from "qrcode.react";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { useStores } from "../stores/StoreProvider";
import { translate } from "../locale/index.js";
const TwoFactorDialog = observer(({ open, onClose, onChanged }) => {
  const { apiClient, uiStore } = useStores();
  const t = (key) => translate(uiStore.uiLanguage, key);
  const [status, setStatus] = useState(null);
  const [setup, setSetup] = useState(null);
  const [recovery, setRecovery] = useState(null);
  const [code, setCode] = useState("");
  const [disabling, setDisabling] = useState(false);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const reset = () => {
    setStatus(null);
    setSetup(null);
    setRecovery(null);
    setCode("");
    setDisabling(false);
    setError(null);
    setBusy(false);
    setCopied(false);
  };
  const handleClose = () => {
    reset();
    onClose();
  };
  useEffect(() => {
    if (!open) return;
    reset();
    apiClient.get2faStatus().then(setStatus).catch(() => setStatus({ enabled: false }));
  }, [open]);
  const startSetup = async () => {
    setBusy(true);
    setError(null);
    try {
      setSetup(await apiClient.setup2fa());
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };
  const confirmEnable = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await apiClient.enable2fa(code.trim());
      setStatus({ enabled: true });
      setRecovery(res.recoveryCodes || []);
      setSetup(null);
      setCode("");
      onChanged && onChanged();
    } catch (e) {
      setError(e.message || t("2fa.invalidCode"));
    }
    setBusy(false);
  };
  const confirmDisable = async () => {
    setBusy(true);
    setError(null);
    try {
      await apiClient.disable2fa(code.trim());
      setStatus({ enabled: false });
      setDisabling(false);
      setCode("");
      onChanged && onChanged();
    } catch (e) {
      setError(e.message || t("2fa.invalidCode"));
    }
    setBusy(false);
  };
  const copyRecovery = () => {
    if (recovery) navigator.clipboard.writeText(recovery.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  return /* @__PURE__ */ jsxs(Dialog, { open, onClose: handleClose, fullWidth: true, maxWidth: "xs", children: [
    /* @__PURE__ */ jsx(DialogTitle, { children: t("2fa.title") }),
    /* @__PURE__ */ jsxs(DialogContent, { children: [
      error && /* @__PURE__ */ jsx(Alert, { severity: "error", sx: { mb: 2 }, children: error }),
      status && status.enabled && !disabling && !recovery && /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
        /* @__PURE__ */ jsx(Chip, { label: t("2fa.enabled"), color: "success", size: "small" }),
        /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", children: t("2fa.enabledHint") })
      ] }),
      status && !status.enabled && !setup && /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", children: t("2fa.disabledHint") }),
      setup && !recovery && /* @__PURE__ */ jsxs(Box, { children: [
        /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { mb: 2 }, children: t("2fa.scanQr") }),
        /* @__PURE__ */ jsx(Box, { sx: { display: "flex", justifyContent: "center", mb: 2 }, children: /* @__PURE__ */ jsx(QRCodeSVG, { value: setup.otpauthUrl, size: 180 }) }),
        /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", sx: { display: "block", mb: 1 }, children: t("2fa.secret") }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, mb: 2 }, children: [
          /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { fontFamily: "monospace", wordBreak: "break-all" }, children: setup.secret }),
          /* @__PURE__ */ jsx(Tooltip, { title: "Copy", children: /* @__PURE__ */ jsx(
            IconButton,
            {
              size: "small",
              onClick: () => navigator.clipboard.writeText(setup.secret),
              children: /* @__PURE__ */ jsx(ContentCopyIcon, { fontSize: "small" })
            }
          ) })
        ] }),
        /* @__PURE__ */ jsx(
          TextField,
          {
            fullWidth: true,
            label: t("2fa.enterCode"),
            value: code,
            onChange: (e) => setCode(e.target.value),
            inputProps: { maxLength: 6, inputMode: "numeric" },
            autoFocus: true
          }
        )
      ] }),
      recovery && /* @__PURE__ */ jsxs(Box, { children: [
        /* @__PURE__ */ jsx(Alert, { severity: "warning", sx: { mb: 2 }, children: t("2fa.recoveryHint") }),
        /* @__PURE__ */ jsx(Box, { sx: { fontFamily: "monospace", fontSize: "0.85rem", wordBreak: "break-all", bgcolor: "action.hover", p: 1.5, borderRadius: 1 }, children: recovery.map((c) => /* @__PURE__ */ jsx("div", { children: c }, c)) })
      ] }),
      status && status.enabled && disabling && /* @__PURE__ */ jsxs(Box, { children: [
        /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { mb: 2 }, children: t("2fa.disableHint") }),
        /* @__PURE__ */ jsx(
          TextField,
          {
            fullWidth: true,
            label: t("2fa.enterCode"),
            value: code,
            onChange: (e) => setCode(e.target.value),
            inputProps: { maxLength: 8, inputMode: "text" },
            autoFocus: true
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsx(DialogActions, { children: recovery ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: copyRecovery, startIcon: /* @__PURE__ */ jsx(ContentCopyIcon, {}), children: copied ? t("2fa.copied") : t("2fa.copyAll") }),
      /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: handleClose, children: t("common.close") })
    ] }) : status && status.enabled ? disabling ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: () => setDisabling(false), disabled: busy, children: t("common.cancel") }),
      /* @__PURE__ */ jsx(Button, { variant: "contained", color: "error", onClick: confirmDisable, disabled: !code.trim() || busy, children: t("2fa.disable") })
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: handleClose, children: t("common.close") }),
      /* @__PURE__ */ jsx(Button, { variant: "outlined", color: "error", onClick: () => setDisabling(true), children: t("2fa.disable") })
    ] }) : setup ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: handleClose, disabled: busy, children: t("common.cancel") }),
      /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: confirmEnable, disabled: code.trim().length !== 6 || busy, children: t("2fa.confirmEnable") })
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: handleClose, children: t("common.close") }),
      /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: startSetup, disabled: busy, children: t("2fa.enable") })
    ] }) })
  ] });
});
var TwoFactorDialog_src_default = TwoFactorDialog;
export {
  TwoFactorDialog_src_default as default
};
