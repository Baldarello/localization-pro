import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Link,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  TextField,
  Typography,
  IconButton
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useStores } from "../stores/StoreProvider";
import { translate } from "../locale/index.js";
import SupportDialog from "./SupportDialog";
const stateColor = (s) => ({ New: "info", Open: "warning", Pending: "default", "On hold": "default", Solved: "success", Duplicate: "default" })[s] || "default";
const fmtDate = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleString();
};
const SupportPage = observer(() => {
  const { apiClient, uiStore } = useStores();
  const t = (key) => translate(uiStore.uiLanguage, key);
  const [tickets, setTickets] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const [comment, setComment] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  const load = () => {
    setLoadError(null);
    apiClient.getSupportTickets().then(setTickets).catch((e) => {
      setTickets([]);
      setLoadError(e.message || t("support.loadError"));
    });
  };
  useEffect(() => {
    load();
  }, []);
  const openDetail = async (ticket) => {
    setDetail({ ticket, comments: null, error: null });
    try {
      const comments = await apiClient.getSupportTicketComments(ticket.issueId);
      setDetail({ ticket, comments, error: null });
    } catch (e) {
      setDetail({ ticket, comments: [], error: e.message });
    }
  };
  const sendComment = async () => {
    if (!comment.trim() || !detail || sendingComment) return;
    setSendingComment(true);
    try {
      const c = await apiClient.createSupportTicketComment(detail.ticket.issueId, comment.trim());
      setDetail({ ...detail, comments: [...detail.comments || [], c], error: null });
      setComment("");
    } catch (e) {
      setDetail({ ...detail, error: e.message });
    }
    setSendingComment(false);
  };
  return /* @__PURE__ */ jsxs(Box, { children: [
    /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center" }, children: [
        /* @__PURE__ */ jsx(IconButton, { onClick: () => uiStore.setView("app"), sx: { mr: 1 }, children: /* @__PURE__ */ jsx(ArrowBackIcon, {}) }),
        /* @__PURE__ */ jsx(Typography, { variant: "h5", component: "h1", fontWeight: "bold", children: t("support.pageTitle") })
      ] }),
      /* @__PURE__ */ jsx(Button, { variant: "contained", startIcon: /* @__PURE__ */ jsx(AddIcon, {}), onClick: () => setNewOpen(true), children: t("support.newTicket") })
    ] }),
    loadError && /* @__PURE__ */ jsx(Alert, { severity: "error", sx: { mb: 2 }, children: loadError }),
    tickets === null ? /* @__PURE__ */ jsx(Box, { sx: { display: "flex", justifyContent: "center", py: 6 }, children: /* @__PURE__ */ jsx(CircularProgress, {}) }) : tickets.length === 0 ? /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: t("support.empty") }) : /* @__PURE__ */ jsx(Paper, { variant: "outlined", children: /* @__PURE__ */ jsx(List, { disablePadding: true, children: tickets.map((tk, i) => /* @__PURE__ */ jsxs(Box, { children: [
      i > 0 && /* @__PURE__ */ jsx(Divider, { component: "li" }),
      /* @__PURE__ */ jsx(ListItemButton, { onClick: () => openDetail(tk), children: /* @__PURE__ */ jsx(
        ListItemText,
        {
          primary: /* @__PURE__ */ jsxs(Box, { component: "span", sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ jsx(
              Link,
              {
                component: "button",
                onClick: (e) => {
                  e.stopPropagation();
                  openDetail(tk);
                },
                sx: { fontWeight: "bold" },
                children: tk.issueId
              }
            ),
            tk.state && /* @__PURE__ */ jsx(Chip, { label: tk.state, size: "small", color: stateColor(tk.state) })
          ] }),
          secondary: `${tk.summary} \u2014 ${t("support.updated")}: ${fmtDate(tk.updated || tk.created)}`
        }
      ) })
    ] }, tk.issueId)) }) }),
    /* @__PURE__ */ jsx(SupportDialog, { open: newOpen, onClose: () => setNewOpen(false), onCreated: load }),
    /* @__PURE__ */ jsx(Dialog, { open: Boolean(detail), onClose: () => setDetail(null), fullWidth: true, maxWidth: "sm", children: detail && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsxs(DialogTitle, { children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }, children: [
          detail.ticket.issueId,
          detail.ticket.state && /* @__PURE__ */ jsx(Chip, { label: detail.ticket.state, size: "small", color: stateColor(detail.ticket.state) }),
          detail.ticket.url && /* @__PURE__ */ jsxs(Link, { href: detail.ticket.url, target: "_blank", rel: "noopener noreferrer", sx: { ml: "auto", fontSize: "0.875rem" }, children: [
            t("support.openInYouTrack"),
            " ",
            /* @__PURE__ */ jsx(OpenInNewIcon, { sx: { fontSize: "0.9em", verticalAlign: "-0.1em" } })
          ] })
        ] }),
        /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mt: 0.5 }, children: detail.ticket.summary })
      ] }),
      /* @__PURE__ */ jsxs(DialogContent, { children: [
        /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", gutterBottom: true, children: t("support.comments") }),
        detail.comments === null ? /* @__PURE__ */ jsx(CircularProgress, { size: 20 }) : /* @__PURE__ */ jsxs(List, { dense: true, disablePadding: true, children: [
          (detail.comments || []).map((c) => /* @__PURE__ */ jsx(
            ListItemText,
            {
              primary: c.text,
              secondary: `${c.author || ""} \u2014 ${fmtDate(c.created)}`,
              sx: { mb: 1 }
            },
            c.id
          )),
          (detail.comments || []).length === 0 && /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: t("support.noComments") })
        ] }),
        detail.error && /* @__PURE__ */ jsx(Alert, { severity: "error", sx: { mt: 1 }, children: detail.error }),
        /* @__PURE__ */ jsx(
          TextField,
          {
            fullWidth: true,
            multiline: true,
            rows: 3,
            sx: { mt: 2 },
            placeholder: t("support.commentPlaceholder"),
            value: comment,
            onChange: (e) => setComment(e.target.value),
            disabled: sendingComment
          }
        )
      ] }),
      /* @__PURE__ */ jsxs(DialogActions, { children: [
        /* @__PURE__ */ jsx(Button, { onClick: () => setDetail(null), children: t("common.close") }),
        /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: sendComment, disabled: !comment.trim() || sendingComment, children: sendingComment ? t("support.sending") : t("support.send") })
      ] })
    ] }) })
  ] });
});
var SupportPage_src_default = SupportPage;
export {
  SupportPage_src_default as default
};
