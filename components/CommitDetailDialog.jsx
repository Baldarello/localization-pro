import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import React, { useState, useMemo } from "react";
import { observer } from "mobx-react-lite";
import {
  Box,
  Typography,
  Paper,
  Divider,
  Chip,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  TextField,
  Alert,
  useMediaQuery,
  Tooltip
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import RestoreIcon from "@mui/icons-material/Restore";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import { useStores } from "../stores/StoreProvider";
const createWordDiff = (oldText = "", newText = "") => {
  // Cap per evitare O(n*m) ingestibile su stringhe enormi (DoS client-side)
  if (oldText.length > 20000 || newText.length > 20000) {
    return [{ value: oldText, type: "removed" }, { value: newText, type: "added" }];
  }
  const oldWords = oldText.split(/(\s+)/).filter(Boolean);
  const newWords = newText.split(/(\s+)/).filter(Boolean);
  const n = oldWords.length;
  const m = newWords.length;
  const dp = Array(n + 1).fill(null).map(() => Array(m + 1).fill(0));
  for (let i2 = 1; i2 <= n; i2++) {
    for (let j2 = 1; j2 <= m; j2++) {
      if (oldWords[i2 - 1] === newWords[j2 - 1]) {
        dp[i2][j2] = dp[i2 - 1][j2 - 1] + 1;
      } else {
        dp[i2][j2] = Math.max(dp[i2 - 1][j2], dp[i2][j2 - 1]);
      }
    }
  }
  const diff = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && oldWords[i - 1] === newWords[j - 1]) {
      diff.unshift({ value: oldWords[i - 1], type: "common" });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      diff.unshift({ value: newWords[j - 1], type: "added" });
      j--;
    } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
      diff.unshift({ value: oldWords[i - 1], type: "removed" });
      i--;
    } else {
      break;
    }
  }
  return diff;
};
const CommitDetailDialog = observer(({ commit, parentCommit, isLatest, isBranchLocked, open, onClose }) => {
  const { projectStore } = useStores();
  const { selectedProject: project, allUsers, createBranchFromCommit, deleteLatestCommit } = projectStore;
  const [isRestoreDialogOpen, setRestoreDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [newBranchName, setNewBranchName] = useState(`restore-${commit.id.slice(0, 7)}`);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const author = useMemo(() => allUsers.find((u) => u.id === commit.authorId), [commit, allUsers]);
  const commitDate = useMemo(() => new Date(commit.timestamp), [commit]);
  const getLangName = (code) => {
    return project?.languages.find((l) => l.code === code)?.name || code.toUpperCase();
  };
  const changes = useMemo(() => {
    const parentTerms = parentCommit?.terms || [];
    const currentTerms = commit.terms;
    const parentTermsMap = new Map(parentTerms.map((t) => [t.id, t]));
    const currentTermsMap = new Map(currentTerms.map((t) => [t.id, t]));
    const allTermIds = /* @__PURE__ */ new Set([...parentTerms.map((t) => t.id), ...currentTerms.map((t) => t.id)]);
    const added = [];
    const removed = [];
    const modified = [];
    for (const termId of allTermIds) {
      const parentTerm = parentTermsMap.get(termId);
      const currentTerm = currentTermsMap.get(termId);
      if (currentTerm && !parentTerm) {
        added.push(currentTerm);
      } else if (!currentTerm && parentTerm) {
        removed.push(parentTerm);
      } else if (currentTerm && parentTerm) {
        const termChanges = [];
        if (currentTerm.text !== parentTerm.text) {
          termChanges.push({ type: "key", oldValue: parentTerm.text, newValue: currentTerm.text });
        }
        if ((currentTerm.context || "") !== (parentTerm.context || "")) {
          termChanges.push({ type: "context", oldValue: parentTerm.context || "", newValue: currentTerm.context || "" });
        }
        const allLangCodes = /* @__PURE__ */ new Set([...Object.keys(currentTerm.translations), ...Object.keys(parentTerm.translations)]);
        for (const langCode of allLangCodes) {
          const oldValue = parentTerm.translations[langCode] || "";
          const newValue = currentTerm.translations[langCode] || "";
          if (oldValue !== newValue) {
            termChanges.push({ type: "translation", langCode, oldValue, newValue });
          }
        }
        if (termChanges.length > 0) {
          modified.push({ term: currentTerm, changes: termChanges });
        }
      }
    }
    return { added, modified, removed };
  }, [commit, parentCommit]);
  const allChangesCount = changes.added.length + changes.modified.length + changes.removed.length;
  const handleRestore = async () => {
    if (newBranchName.trim()) {
      await createBranchFromCommit(commit.id, newBranchName.trim());
      setRestoreDialogOpen(false);
      onClose();
    }
  };
  const handleDelete = async () => {
    await deleteLatestCommit();
    setDeleteDialogOpen(false);
    onClose();
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(Dialog, { open, onClose, fullWidth: true, maxWidth: "md", scroll: "paper", fullScreen: isMobile, children: [
      /* @__PURE__ */ jsxs(DialogTitle, { sx: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
        "Commit Details",
        /* @__PURE__ */ jsx(IconButton, { onClick: onClose, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
      ] }),
      /* @__PURE__ */ jsxs(DialogContent, { dividers: true, children: [
        /* @__PURE__ */ jsxs(Paper, { sx: { p: 2, mb: 2, borderLeft: 4, borderColor: "primary.main" }, variant: "outlined", children: [
          /* @__PURE__ */ jsx(Typography, { variant: "h6", children: (commit.message || "").split("\n")[0] }),
          /* @__PURE__ */ jsxs(Typography, { variant: "body2", color: "text.secondary", sx: { mt: 1 }, children: [
            /* @__PURE__ */ jsx("strong", { children: author?.name || "Unknown" }),
            " committed on ",
            commitDate.toLocaleString()
          ] })
        ] }),
        allChangesCount === 0 ? /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { p: 2 }, children: "No changes to terms in this commit." }) : /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexDirection: "column", gap: 3, width: "100%" }, children: [
          changes.modified.map(({ term, changes: termChanges }) => /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { p: 1.5 }, children: [
            /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, mb: 1.5 }, children: [
              /* @__PURE__ */ jsx(Chip, { label: "MODIFIED", color: "warning", size: "small" }),
              /* @__PURE__ */ jsx(Typography, { sx: { fontWeight: "bold", fontFamily: "monospace" }, children: term.text })
            ] }),
            /* @__PURE__ */ jsx(Box, { sx: { pl: 2, display: "flex", flexDirection: "column", gap: 2, borderLeft: 2, borderColor: "divider" }, children: termChanges.map((change, index) => {
              const diffParts = createWordDiff(change.oldValue, change.newValue);
              let changeLabel = change.type === "key" ? "Term Key" : change.type === "context" ? "Context" : getLangName(change.langCode);
              return /* @__PURE__ */ jsxs(Box, { children: [
                /* @__PURE__ */ jsx(Chip, { label: changeLabel, size: "small", variant: "outlined" }),
                /* @__PURE__ */ jsx(Box, { sx: { p: 1.5, mt: 0.5, whiteSpace: "pre-wrap", wordBreak: "break-word", bgcolor: "action.hover", borderRadius: 1 }, children: diffParts.map((part, partIndex) => /* @__PURE__ */ jsx(Box, { component: "span", sx: { color: part.type === "added" ? "success.dark" : part.type === "removed" ? "error.dark" : "text.primary", textDecoration: part.type === "removed" ? "line-through" : "none", bgcolor: part.type === "added" ? "rgba(46, 125, 50, 0.1)" : part.type === "removed" ? "rgba(211, 47, 47, 0.1)" : "transparent" }, children: part.value }, partIndex)) })
              ] }, index);
            }) })
          ] }, term.id)),
          changes.added.length > 0 && /* @__PURE__ */ jsxs(Box, { children: [
            /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", sx: { textTransform: "uppercase", color: "text.secondary", mb: 1 }, children: "New Terms" }),
            /* @__PURE__ */ jsx(List, { dense: true, disablePadding: true, component: Paper, variant: "outlined", children: changes.added.map((term, index) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
              /* @__PURE__ */ jsxs(ListItem, { children: [
                /* @__PURE__ */ jsx(Chip, { label: "NEW", color: "success", size: "small", sx: { mr: 1.5 } }),
                /* @__PURE__ */ jsx(ListItemText, { primaryTypographyProps: { sx: { fontFamily: "monospace" } }, primary: term.text })
              ] }),
              index < changes.added.length - 1 && /* @__PURE__ */ jsx(Divider, { component: "li" })
            ] }, term.id)) })
          ] }),
          changes.removed.length > 0 && /* @__PURE__ */ jsxs(Box, { children: [
            /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", sx: { textTransform: "uppercase", color: "text.secondary", mb: 1 }, children: "Removed Terms" }),
            /* @__PURE__ */ jsx(List, { dense: true, disablePadding: true, component: Paper, variant: "outlined", children: changes.removed.map((term, index) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
              /* @__PURE__ */ jsxs(ListItem, { children: [
                /* @__PURE__ */ jsx(Chip, { label: "REMOVED", color: "error", size: "small", sx: { mr: 1.5 } }),
                /* @__PURE__ */ jsx(ListItemText, { primaryTypographyProps: { sx: { fontFamily: "monospace", textDecoration: "line-through" } }, primary: term.text })
              ] }),
              index < changes.removed.length - 1 && /* @__PURE__ */ jsx(Divider, { component: "li" })
            ] }, term.id)) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(DialogActions, { children: [
        isLatest ? /* @__PURE__ */ jsx(Tooltip, { title: isBranchLocked ? "Cannot delete commit on a protected branch" : "", children: /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx(Button, { color: "error", startIcon: /* @__PURE__ */ jsx(DeleteForeverIcon, {}), onClick: () => setDeleteDialogOpen(true), disabled: !parentCommit || isBranchLocked, children: "Delete Commit" }) }) }) : /* @__PURE__ */ jsx(Button, { color: "primary", startIcon: /* @__PURE__ */ jsx(RestoreIcon, {}), onClick: () => setRestoreDialogOpen(true), children: "Restore from this commit" }),
        /* @__PURE__ */ jsx(Button, { onClick: onClose, children: "Close" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Dialog, { open: isRestoreDialogOpen, onClose: () => setRestoreDialogOpen(false), fullScreen: isMobile, children: [
      /* @__PURE__ */ jsx(DialogTitle, { children: "Create Branch from Commit" }),
      /* @__PURE__ */ jsxs(DialogContent, { children: [
        /* @__PURE__ */ jsx(Typography, { gutterBottom: true, children: "Create a new branch based on the state of this commit. This is a safe way to restore old work without losing history." }),
        /* @__PURE__ */ jsx(TextField, { autoFocus: true, margin: "dense", label: "New branch name", type: "text", fullWidth: true, variant: "standard", value: newBranchName, onChange: (e) => setNewBranchName(e.target.value) })
      ] }),
      /* @__PURE__ */ jsxs(DialogActions, { children: [
        /* @__PURE__ */ jsx(Button, { onClick: () => setRestoreDialogOpen(false), children: "Cancel" }),
        /* @__PURE__ */ jsx(Button, { onClick: handleRestore, disabled: !newBranchName.trim(), children: "Create Branch" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Dialog, { open: isDeleteDialogOpen, onClose: () => setDeleteDialogOpen(false), fullScreen: isMobile, children: [
      /* @__PURE__ */ jsx(DialogTitle, { children: "Confirm Delete Commit" }),
      /* @__PURE__ */ jsx(DialogContent, { children: /* @__PURE__ */ jsx(Alert, { severity: "warning", children: "Are you sure you want to delete this commit? This will revert all working changes to the previous state. This action cannot be undone." }) }),
      /* @__PURE__ */ jsxs(DialogActions, { children: [
        /* @__PURE__ */ jsx(Button, { onClick: () => setDeleteDialogOpen(false), children: "Cancel" }),
        /* @__PURE__ */ jsx(Button, { onClick: handleDelete, color: "error", children: "Confirm Delete" })
      ] })
    ] })
  ] });
});
var CommitDetailDialog_default = CommitDetailDialog;
export {
  CommitDetailDialog_default as default
};
