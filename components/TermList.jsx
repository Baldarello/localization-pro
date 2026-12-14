import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { Box, TextField, FormControlLabel, Switch, List, ListItemButton, ListItemText, LinearProgress, Typography, IconButton, InputAdornment, useMediaQuery, Alert } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import { useStores } from "../stores/StoreProvider";
import { UserRole } from "../types";
const TermList = observer(() => {
  const { projectStore, authStore } = useStores();
  const {
    selectedProject,
    selectedTermId,
    currentUserRole,
    currentBranchTerms,
    selectTerm,
    addTerm,
    deleteTerm,
    getAssignedLanguagesForCurrentUser,
    isCurrentBranchLocked
  } = projectStore;
  const [newTerm, setNewTerm] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUntranslatedOnly, setShowUntranslatedOnly] = useState(false);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const handleAddTerm = (e) => {
    e.preventDefault();
    if (newTerm.trim()) {
      addTerm(newTerm.trim());
      setNewTerm("");
    }
  };
  const getCompletionPercentage = (term) => {
    if (!selectedProject) return 0;
    const translatedCount = selectedProject.languages.filter((lang) => term.translations[lang.code]?.trim()).length;
    return selectedProject.languages.length > 0 ? translatedCount / selectedProject.languages.length * 100 : 0;
  };
  const userAssignedLangs = getAssignedLanguagesForCurrentUser();
  const filteredTerms = currentBranchTerms.filter((term) => {
    const lowerQuery = searchQuery.toLowerCase();
    const matchesKey = (term.text || "").toLowerCase().includes(lowerQuery);
    const matchesTranslations = Object.values(term.translations || {}).some(
      (t) => (t || "").toLowerCase().includes(lowerQuery)
    );
    if (!matchesKey && !matchesTranslations) return false;
    if (showUntranslatedOnly) {
      if (userAssignedLangs.length === 0 && currentUserRole === UserRole.Translator) return false;
      if (userAssignedLangs.length > 0) {
        return userAssignedLangs.some((langCode) => !term.translations[langCode]?.trim());
      }
    }
    return true;
  }) || [];
  const canManageTerms = currentUserRole === UserRole.Admin || currentUserRole === UserRole.Editor;
  const isTermLimitReached = authStore.isUsageLimitsEnforced && currentBranchTerms.length >= authStore.termLimit;
  if (!selectedProject) return null;
  return /* @__PURE__ */ jsxs(
    Box,
    {
      sx: {
        width: isMobile ? "100%" : 360,
        height: "100%",
        flexShrink: 0,
        borderRight: isMobile ? "none" : 1,
        borderColor: "divider",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper"
      },
      children: [
        /* @__PURE__ */ jsxs(Box, { sx: { p: 2, borderBottom: 1, borderColor: "divider" }, children: [
          /* @__PURE__ */ jsx(
            TextField,
            {
              fullWidth: true,
              variant: "outlined",
              size: "small",
              placeholder: "Search terms...",
              value: searchQuery,
              onChange: (e) => setSearchQuery(e.target.value),
              InputProps: {
                startAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx(SearchIcon, {}) })
              }
            }
          ),
          /* @__PURE__ */ jsx(
            FormControlLabel,
            {
              control: /* @__PURE__ */ jsx(
                Switch,
                {
                  checked: showUntranslatedOnly,
                  onChange: () => setShowUntranslatedOnly(!showUntranslatedOnly),
                  color: "secondary"
                }
              ),
              label: "Show untranslated (for you)",
              sx: { mt: 1, width: "100%", justifyContent: "flex-end", mr: 0 }
            }
          ),
          canManageTerms && /* @__PURE__ */ jsxs(Fragment, { children: [
            isTermLimitReached && /* @__PURE__ */ jsxs(Alert, { severity: "warning", sx: { mt: 1 }, children: [
              "You have reached the ",
              authStore.termLimit,
              " term limit for this project."
            ] }),
            isCurrentBranchLocked && /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { mt: 1 }, children: "This branch is protected. Only admins can add or remove terms." }),
            /* @__PURE__ */ jsxs(Box, { component: "form", onSubmit: handleAddTerm, sx: { display: "flex", gap: 1, mt: 1 }, children: [
              /* @__PURE__ */ jsx(
                TextField,
                {
                  fullWidth: true,
                  label: "Add new term key",
                  variant: "outlined",
                  size: "small",
                  value: newTerm,
                  onChange: (e) => setNewTerm(e.target.value),
                  disabled: isTermLimitReached || isCurrentBranchLocked
                }
              ),
              /* @__PURE__ */ jsx(IconButton, { type: "submit", color: "primary", sx: { flexShrink: 0 }, disabled: isTermLimitReached || isCurrentBranchLocked, children: /* @__PURE__ */ jsx(AddIcon, {}) })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx(List, { sx: { flexGrow: 1, overflowY: "auto", p: 1 }, children: filteredTerms.length === 0 ? /* @__PURE__ */ jsxs(Box, { sx: { p: 3, textAlign: "center" }, children: [
          /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No terms found. Adjust the search or filter, or add a new term." })
        ] }) : filteredTerms.map((term) => {
          const completion = getCompletionPercentage(term);
          return /* @__PURE__ */ jsxs(
            ListItemButton,
            {
              selected: selectedTermId === term.id,
              onClick: () => selectTerm(term.id),
              sx: {
                flexDirection: "column",
                alignItems: "flex-start",
                mb: 1,
                borderRadius: 1,
                "&.Mui-selected": {
                  bgcolor: "action.selected"
                }
              },
              children: [
                /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center" }, children: [
                  /* @__PURE__ */ jsx(
                    ListItemText,
                    {
                      primary: term.text,
                      primaryTypographyProps: {
                        fontWeight: selectedTermId === term.id ? "bold" : "normal",
                        color: selectedTermId === term.id ? "primary.main" : "text.primary",
                        noWrap: true
                      }
                    }
                  ),
                  canManageTerms && /* @__PURE__ */ jsx(
                    IconButton,
                    {
                      size: "small",
                      onClick: (e) => {
                        e.stopPropagation();
                        if (window.confirm("Delete this term and all its translations?")) deleteTerm(term.id);
                      },
                      "aria-label": "Delete term",
                      disabled: isCurrentBranchLocked,
                      sx: { opacity: isCurrentBranchLocked ? 0 : 0.4, ".MuiListItemButton-root:hover &": { opacity: 1 } },
                      children: /* @__PURE__ */ jsx(DeleteIcon, { fontSize: "small" })
                    }
                  )
                ] }),
                /* @__PURE__ */ jsxs(Box, { sx: { width: "100%", mt: 1 }, children: [
                  /* @__PURE__ */ jsx(LinearProgress, { variant: "determinate", value: completion, color: "secondary", sx: { height: 6, borderRadius: 3 } }),
                  /* @__PURE__ */ jsxs(Typography, { variant: "caption", color: "text.secondary", sx: { mt: 0.5 }, children: [
                    Math.round(completion),
                    "% complete"
                  ] })
                ] })
              ]
            },
            term.id
          );
        }) })
      ]
    }
  );
});
var TermList_default = TermList;
export {
  TermList_default as default
};
