import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { observer } from "mobx-react-lite";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  TextField,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  Divider,
  Tabs,
  Tab,
  Chip,
  Tooltip,
  Alert,
  Paper,
  useMediaQuery
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import DeleteIcon from "@mui/icons-material/Delete";
import CallMergeIcon from "@mui/icons-material/CallMerge";
import AddIcon from "@mui/icons-material/Add";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import { useStores } from "../stores/StoreProvider";
import { UserRole } from "../types";
const createWordDiff = (oldText = "", newText = "") => {
  // Cap ai testi: la DP e' O(n*m) e i testi delle traduzioni sono user-controlled (niente DoS client)
  const oldWords = oldText.slice(0, 4000).split(/(\s+)/).filter(Boolean);
  const newWords = newText.slice(0, 4000).split(/(\s+)/).filter(Boolean);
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
const BranchManagerDialog = observer(() => {
  const { uiStore, projectStore } = useStores();
  const { isBranchManagerOpen, closeBranchManager } = uiStore;
  const { selectedProject: project, currentUserRole } = projectStore;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [tabIndex, setTabIndex] = useState(0);
  const [newBranchName, setNewBranchName] = useState("");
  const [sourceBranch, setSourceBranch] = useState("main");
  const [baseBranch, setBaseBranch] = useState("main");
  const [compareBranch, setCompareBranch] = useState(project?.branches.find((b) => b.name !== "main")?.name || "");
  const handleCreateBranch = () => {
    if (!project || !newBranchName.trim()) return;
    projectStore.createBranch(newBranchName.trim(), sourceBranch);
    setNewBranchName("");
  };
  const handleMerge = () => {
    if (!project || !compareBranch) return;
    projectStore.mergeBranches(compareBranch, baseBranch);
  };
  const comparison = useMemo(() => {
    if (!project || !baseBranch || !compareBranch || baseBranch === compareBranch) return null;
    const base = project.branches.find((b) => b.name === baseBranch);
    const compare = project.branches.find((b) => b.name === compareBranch);
    if (!base || !compare || !base.commits || base.commits.length === 0 || !compare.commits || compare.commits.length === 0) return null;
    const baseTerms = new Map(base.commits[0].terms.map((t) => [t.text, t]));
    const compareTerms = new Map(compare.commits[0].terms.map((t) => [t.text, t]));
    const added = [];
    const modified = [];
    const unchanged = [];
    for (const [key, compareTerm] of compareTerms.entries()) {
      if (!baseTerms.has(key)) {
        const defaultLangCode = project.defaultLanguageCode;
        const translation = compareTerm.translations[defaultLangCode] || "";
        added.push({ termKey: key, translation });
      } else {
        const baseTerm = baseTerms.get(key);
        const termChanges = [];
        project.languages.forEach((lang) => {
          const oldValue = baseTerm.translations[lang.code] || "";
          const newValue = compareTerm.translations[lang.code] || "";
          if (oldValue !== newValue) {
            termChanges.push({
              langCode: lang.code,
              langName: lang.name,
              oldValue,
              newValue
            });
          }
        });
        if (termChanges.length > 0) {
          modified.push({ termKey: key, changes: termChanges });
        } else {
          unchanged.push(key);
        }
      }
    }
    const removed = Array.from(baseTerms.keys()).filter((key) => !compareTerms.has(key));
    return { added, modified, unchanged, removed };
  }, [project, baseBranch, compareBranch]);
  const allChanges = useMemo(() => {
    if (!comparison) return [];
    const added = comparison.added.map((item) => ({ type: "added", ...item }));
    const removed = comparison.removed.map((termKey) => ({ type: "removed", termKey }));
    const modified = comparison.modified.map((item) => ({ type: "modified", ...item }));
    return [...modified, ...added, ...removed];
  }, [comparison]);
  if (!project) return null;
  const targetBranchForMerge = project.branches.find((b) => b.name === baseBranch);
  const isMergeDisabled = !comparison || comparison.added.length === 0 && comparison.modified.length === 0 || targetBranchForMerge?.isProtected && currentUserRole !== UserRole.Admin;
  return /* @__PURE__ */ jsxs(Dialog, { open: isBranchManagerOpen, onClose: closeBranchManager, fullWidth: true, maxWidth: "md", fullScreen: isMobile, children: [
    /* @__PURE__ */ jsxs(DialogTitle, { sx: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
        /* @__PURE__ */ jsx(AccountTreeIcon, {}),
        /* @__PURE__ */ jsxs(Typography, { variant: "h6", children: [
          'Manage Branches for "',
          project.name,
          '"'
        ] })
      ] }),
      /* @__PURE__ */ jsx(IconButton, { onClick: closeBranchManager, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
    ] }),
    /* @__PURE__ */ jsxs(DialogContent, { dividers: true, sx: { p: 0, display: "flex", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsx(Box, { sx: { borderBottom: 1, borderColor: "divider" }, children: /* @__PURE__ */ jsxs(Tabs, { value: tabIndex, onChange: (e, newValue) => setTabIndex(newValue), children: [
        /* @__PURE__ */ jsx(Tab, { label: "Branches" }),
        /* @__PURE__ */ jsx(Tab, { label: "Compare & Merge" })
      ] }) }),
      tabIndex === 0 && /* @__PURE__ */ jsxs(Box, { children: [
        /* @__PURE__ */ jsxs(Box, { sx: { p: 2, bgcolor: "action.hover" }, children: [
          /* @__PURE__ */ jsx(Typography, { variant: "subtitle1", gutterBottom: true, children: "Create New Branch" }),
          /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }, children: [
            /* @__PURE__ */ jsx(
              TextField,
              {
                label: "New branch name",
                variant: "outlined",
                size: "small",
                value: newBranchName,
                onChange: (e) => setNewBranchName(e.target.value),
                sx: { flexGrow: 1, minWidth: "150px" }
              }
            ),
            /* @__PURE__ */ jsx(Typography, { children: "from" }),
            /* @__PURE__ */ jsx(Select, { value: sourceBranch, onChange: (e) => setSourceBranch(e.target.value), size: "small", children: project.branches.map((b) => /* @__PURE__ */ jsx(MenuItem, { value: b.name, children: b.name }, b.name)) }),
            /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: handleCreateBranch, startIcon: /* @__PURE__ */ jsx(AddIcon, {}), disabled: !newBranchName.trim(), children: "Create" })
          ] })
        ] }),
        /* @__PURE__ */ jsx(List, { children: project.branches.map((branch) => {
          const isLockedForUser = branch.isProtected && currentUserRole !== UserRole.Admin;
          return /* @__PURE__ */ jsx(
            ListItem,
            {
              secondaryAction: /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center" }, children: [
                currentUserRole === UserRole.Admin && /* @__PURE__ */ jsx(Tooltip, { title: branch.isProtected ? "Unprotect branch" : "Protect branch", children: /* @__PURE__ */ jsx(IconButton, { onClick: () => projectStore.updateBranchProtection(branch.name, !branch.isProtected), children: branch.isProtected ? /* @__PURE__ */ jsx(LockIcon, { color: "primary" }) : /* @__PURE__ */ jsx(LockOpenIcon, {}) }) }),
                branch.name !== "main" && /* @__PURE__ */ jsx(Tooltip, { title: isLockedForUser ? "Branch is protected" : "Delete branch", children: /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx(IconButton, { edge: "end", disabled: isLockedForUser, onClick: () => projectStore.deleteBranch(branch.name), children: /* @__PURE__ */ jsx(DeleteIcon, {}) }) }) })
              ] }),
              children: /* @__PURE__ */ jsx(
                ListItemText,
                {
                  primary: /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
                    branch.isProtected && /* @__PURE__ */ jsx(LockIcon, { fontSize: "small", color: "action" }),
                    branch.name,
                    branch.name === "main" && /* @__PURE__ */ jsx(Chip, { label: "default", size: "small", color: "primary", variant: "outlined" }),
                    branch.name === project.currentBranchName && /* @__PURE__ */ jsx(Chip, { label: "current", size: "small", color: "secondary" })
                  ] }),
                  secondary: `${branch.commits?.[0]?.terms.length || 0} terms, ${branch.commits?.length || 0} commit(s)`
                }
              )
            },
            branch.name
          );
        }) })
      ] }),
      tabIndex === 1 && /* @__PURE__ */ jsxs(Box, { sx: { p: 3, display: "flex", flexDirection: "column", gap: 2 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }, children: [
          /* @__PURE__ */ jsx(Select, { value: baseBranch, onChange: (e) => setBaseBranch(e.target.value), size: "small", sx: { minWidth: 150 }, children: project.branches.map((b) => /* @__PURE__ */ jsx(MenuItem, { value: b.name, children: b.name }, b.name)) }),
          /* @__PURE__ */ jsx(Typography, { children: " \u2190 merge from " }),
          /* @__PURE__ */ jsxs(Select, { value: compareBranch, onChange: (e) => setCompareBranch(e.target.value), size: "small", sx: { minWidth: 150 }, displayEmpty: true, children: [
            /* @__PURE__ */ jsx(MenuItem, { value: "", disabled: true, children: /* @__PURE__ */ jsx("em", { children: "Select branch" }) }),
            project.branches.filter((b) => b.name !== baseBranch).map((b) => /* @__PURE__ */ jsx(MenuItem, { value: b.name, children: b.name }, b.name))
          ] }),
          /* @__PURE__ */ jsx(Tooltip, { title: targetBranchForMerge?.isProtected && currentUserRole !== UserRole.Admin ? "Target branch is protected" : "", children: /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx(
            Button,
            {
              variant: "contained",
              startIcon: /* @__PURE__ */ jsx(CallMergeIcon, {}),
              onClick: handleMerge,
              disabled: isMergeDisabled,
              children: "Merge"
            }
          ) }) })
        ] }),
        /* @__PURE__ */ jsx(Divider, { sx: { my: 1 } }),
        comparison ? /* @__PURE__ */ jsxs(Box, { children: [
          /* @__PURE__ */ jsx(Typography, { variant: "h6", gutterBottom: true, children: "Comparison Summary" }),
          /* @__PURE__ */ jsxs(Alert, { severity: "info", sx: { mb: 2 }, children: [
            "This will create a new commit in ",
            /* @__PURE__ */ jsx("strong", { children: baseBranch }),
            " with changes from the latest state of ",
            /* @__PURE__ */ jsx("strong", { children: compareBranch }),
            "."
          ] }),
          /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 1, flexWrap: "wrap", my: 2 }, children: [
            /* @__PURE__ */ jsx(Chip, { label: `${comparison.modified.length} Modified`, color: "warning", variant: "outlined" }),
            /* @__PURE__ */ jsx(Chip, { label: `${comparison.added.length} New`, color: "success", variant: "outlined" }),
            /* @__PURE__ */ jsx(Chip, { label: `${comparison.removed.length} Removed (in ${compareBranch})`, color: "error", variant: "outlined" })
          ] }),
          /* @__PURE__ */ jsx(
            Paper,
            {
              variant: "outlined",
              sx: {
                maxHeight: 400,
                overflowY: "auto",
                p: 2,
                ...allChanges.length === 0 && {
                  height: 150,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center"
                }
              },
              children: allChanges.length > 0 ? /* @__PURE__ */ jsx(Box, { sx: { display: "flex", flexDirection: "column", gap: 3 }, children: allChanges.map((item) => /* @__PURE__ */ jsxs(Box, { children: [
                /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, mb: item.type === "modified" || item.type === "added" ? 1.5 : 0 }, children: [
                  item.type === "added" && /* @__PURE__ */ jsx(Chip, { label: "NEW", color: "success", size: "small" }),
                  item.type === "modified" && /* @__PURE__ */ jsx(Chip, { label: "MODIFIED", color: "warning", size: "small" }),
                  item.type === "removed" && /* @__PURE__ */ jsx(Chip, { label: "REMOVED", color: "error", size: "small" }),
                  /* @__PURE__ */ jsx(Typography, { sx: { fontWeight: "bold", fontFamily: "monospace" }, children: item.termKey })
                ] }),
                item.type === "added" && /* @__PURE__ */ jsx(Box, { sx: { pl: 2, display: "flex", flexDirection: "column", gap: 2, borderLeft: 2, borderColor: "divider" }, children: /* @__PURE__ */ jsxs(Box, { children: [
                  /* @__PURE__ */ jsx(Chip, { label: project.defaultLanguageCode.toUpperCase(), size: "small", variant: "outlined" }),
                  /* @__PURE__ */ jsx(Box, { sx: { p: 1.5, mt: 0.5, whiteSpace: "pre-wrap", wordBreak: "break-word", bgcolor: "rgba(46, 125, 50, 0.1)", borderRadius: 1 }, children: /* @__PURE__ */ jsx(Typography, { component: "span", sx: { color: "success.dark" }, children: item.translation }) })
                ] }) }),
                item.type === "modified" && /* @__PURE__ */ jsx(Box, { sx: { pl: 2, display: "flex", flexDirection: "column", gap: 2, borderLeft: 2, borderColor: "divider" }, children: item.changes.map((change) => {
                  const diffParts = createWordDiff(change.oldValue, change.newValue);
                  return /* @__PURE__ */ jsxs(Box, { children: [
                    /* @__PURE__ */ jsx(Chip, { label: change.langName, size: "small", variant: "outlined" }),
                    /* @__PURE__ */ jsx(Box, { sx: { p: 1.5, mt: 0.5, whiteSpace: "pre-wrap", wordBreak: "break-word", bgcolor: "action.hover", borderRadius: 1 }, children: diffParts.map((part, index) => /* @__PURE__ */ jsx(
                      Box,
                      {
                        component: "span",
                        sx: {
                          color: part.type === "added" ? "success.dark" : part.type === "removed" ? "error.dark" : "text.primary",
                          textDecoration: part.type === "removed" ? "line-through" : "none",
                          bgcolor: part.type === "added" ? "rgba(46, 125, 50, 0.1)" : part.type === "removed" ? "rgba(211, 47, 47, 0.1)" : "transparent"
                        },
                        children: part.value
                      },
                      index
                    )) })
                  ] }, change.langCode);
                }) })
              ] }, `${item.type}-${item.termKey}`)) }) : /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No differences found between these branches." })
            }
          ),
          /* @__PURE__ */ jsxs(Typography, { sx: { mt: 2 }, color: "text.secondary", children: [
            /* @__PURE__ */ jsx("strong", { children: comparison.unchanged.length }),
            " term(s) are unchanged."
          ] })
        ] }) : /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { pt: 2 }, children: "Select two different branches to see a comparison." })
      ] })
    ] }),
    /* @__PURE__ */ jsx(DialogActions, { children: /* @__PURE__ */ jsx(Button, { onClick: closeBranchManager, children: "Done" }) })
  ] });
});
var BranchManagerDialog_default = BranchManagerDialog;
export {
  BranchManagerDialog_default as default
};
