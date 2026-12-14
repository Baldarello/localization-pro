import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { observer } from "mobx-react-lite";
import { Box, Typography, TextField, IconButton, InputAdornment, CircularProgress, Button, useMediaQuery, Divider, Alert } from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";
import CheckIcon from "@mui/icons-material/Check";
import StarIcon from "@mui/icons-material/Star";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useStores } from "../stores/StoreProvider";
import { UserRole } from "../types";
import { getFlagCode } from "../constants";
import CommentSection from "./CommentSection";
const TranslationPanel = observer(() => {
  const { projectStore } = useStores();
  const {
    selectedTerm: term,
    selectedProject: project,
    currentUserRole,
    getAssignedLanguagesForCurrentUser,
    updateTranslation,
    updateTermText,
    updateTermContext,
    generateTranslation,
    translatingState,
    deselectTerm,
    isCurrentBranchLocked
  } = projectStore;
  const [editedKeyText, setEditedKeyText] = useState("");
  const [editedContext, setEditedContext] = useState("");
  const [localTranslations, setLocalTranslations] = useState({});
  const [savingLangs, setSavingLangs] = useState({});
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  useEffect(() => {
    if (term) {
      setEditedKeyText(term.text);
      setEditedContext(term.context || "");
      setLocalTranslations(term.translations || {});
      projectStore.fetchComments(project.id, term.id);
    }
  }, [term, project, projectStore]);
  if (!term || !project) {
    return /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1, display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsxs(Box, { sx: { textAlign: "center" }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h5", color: "text.secondary", children: "Select a Term" }),
      /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { mt: 1 }, children: "Choose a term from the list to start translating." })
    ] }) });
  }
  const userPermissions = getAssignedLanguagesForCurrentUser();
  const canEditKey = (currentUserRole === UserRole.Admin || currentUserRole === UserRole.Editor) && !isCurrentBranchLocked;
  const languagesToDisplay = currentUserRole === UserRole.Admin || currentUserRole === UserRole.Editor ? project.languages : project.languages.filter((lang) => userPermissions.includes(lang.code));
  const handleKeyBlur = () => {
    const trimmedText = editedKeyText.trim();
    if (trimmedText && trimmedText !== term.text) {
      updateTermText(term.id, trimmedText);
    } else {
      setEditedKeyText(term.text);
    }
  };
  const handleContextBlur = () => {
    if (editedContext.trim() !== (term.context || "")) {
      updateTermContext(term.id, editedContext.trim());
    }
  };
  const handleTranslationChange = (langCode, value) => {
    setLocalTranslations((prev) => ({ ...prev, [langCode]: value }));
  };
  const handleTranslationBlur = (langCode) => {
    const localValue = localTranslations[langCode] || "";
    const originalValue = term.translations[langCode] || "";
    if (localValue !== originalValue) {
      setSavingLangs((prev) => ({ ...prev, [langCode]: "saving" }));
      Promise.resolve(updateTranslation(project.id, term.id, langCode, localValue)).finally(() => {
        setSavingLangs((prev) => ({ ...prev, [langCode]: "saved" }));
        setTimeout(() => setSavingLangs((prev) => { const next = { ...prev }; delete next[langCode]; return next; }), 2000);
      });
    }
  };
  return /* @__PURE__ */ jsxs(Box, { sx: { flexGrow: 1, overflowY: "auto", p: { xs: 2, sm: 3 }, height: "100%" }, children: [
    isMobile && /* @__PURE__ */ jsx(
      Button,
      {
        startIcon: /* @__PURE__ */ jsx(ArrowBackIcon, {}),
        onClick: deselectTerm,
        sx: { mb: 2 },
        children: "Back to Terms"
      }
    ),
    isCurrentBranchLocked && /* @__PURE__ */ jsx(Alert, { severity: "info", icon: /* @__PURE__ */ jsx(LockIcon, { fontSize: "inherit" }), sx: { mb: 2 }, children: "This branch is protected. Only admins can make changes." }),
    /* @__PURE__ */ jsx(Box, { sx: { mb: 3, pb: 2, borderBottom: 1, borderColor: "divider" }, children: /* @__PURE__ */ jsx(
      TextField,
      {
        fullWidth: true,
        value: editedKeyText,
        onChange: (e) => setEditedKeyText(e.target.value),
        onBlur: handleKeyBlur,
        onKeyDown: (e) => {
          if (e.key === "Enter") e.target.blur();
        },
        variant: "standard",
        disabled: !canEditKey,
        sx: {
          ".MuiInput-input": {
            fontSize: "1.75rem",
            fontWeight: "bold",
            wordBreak: "break-word"
          },
          // Show dotted underline to indicate editability, or none if disabled
          ".MuiInput-root:before": {
            borderBottomStyle: canEditKey ? "dotted" : "none"
          }
        }
      }
    ) }),
    /* @__PURE__ */ jsxs(Box, { sx: { mb: 3, pb: 3, borderBottom: 1, borderColor: "divider" }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h4", sx: { mb: 1.5 }, children: "Context" }),
      /* @__PURE__ */ jsx(
        TextField,
        {
          fullWidth: true,
          multiline: true,
          rows: 3,
          value: editedContext,
          onChange: (e) => setEditedContext(e.target.value),
          onBlur: handleContextBlur,
          placeholder: "Provide context for translators (e.g., where this key is used, character limits).",
          disabled: !canEditKey
        }
      )
    ] }),
    /* @__PURE__ */ jsx(Box, { sx: { display: "flex", flexDirection: "column", gap: 3 }, children: languagesToDisplay.map((lang) => {
      const isDefault = lang.code === project.defaultLanguageCode;
      const canEdit = userPermissions.includes(lang.code) && !isCurrentBranchLocked;
      const isLoading = translatingState?.termId === term.id && translatingState?.langCode === lang.code;
      return /* @__PURE__ */ jsxs(Box, { children: [
        /* @__PURE__ */ jsxs(Typography, { component: "label", sx: { display: "flex", alignItems: "center", fontWeight: "bold", mb: 1 }, children: [
          /* @__PURE__ */ jsx(Box, { component: "span", className: `flag-icon flag-icon-${getFlagCode(lang.code)}`, sx: { mr: 1 } }),
          lang.name,
          isDefault && /* @__PURE__ */ jsx(StarIcon, { sx: { ml: 1, color: "warning.main", fontSize: 16 } }),
          (!canEdit || isCurrentBranchLocked) && /* @__PURE__ */ jsx(LockIcon, { sx: { ml: 1, color: "text.disabled", fontSize: 16 } }),
          savingLangs[lang.code] === "saving" && /* @__PURE__ */ jsx(CircularProgress, { size: 14, sx: { ml: 1 } }),
          savingLangs[lang.code] === "saved" && /* @__PURE__ */ jsx(CheckIcon, { sx: { ml: 1, color: "success.main", fontSize: 16 } })
        ] }),
        /* @__PURE__ */ jsx(
          TextField,
          {
            fullWidth: true,
            multiline: true,
            rows: 3,
            value: localTranslations[lang.code] || "",
            onChange: (e) => handleTranslationChange(lang.code, e.target.value),
            onBlur: () => handleTranslationBlur(lang.code),
            placeholder: `Translation in ${lang.name}...`,
            disabled: !canEdit,
            InputProps: {
              endAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "end", children: !isDefault && canEdit && /* @__PURE__ */ jsx(
                IconButton,
                {
                  onClick: () => generateTranslation(term.id, lang.code),
                  disabled: isLoading,
                  title: `Auto-translate to ${lang.name}`,
                  children: isLoading ? /* @__PURE__ */ jsx(CircularProgress, { size: 24 }) : /* @__PURE__ */ jsx(AutoFixHighIcon, {})
                }
              ) })
            }
          }
        )
      ] }, lang.code);
    }) }),
    /* @__PURE__ */ jsx(Divider, { sx: { my: 4 } }),
    /* @__PURE__ */ jsx(CommentSection, {})
  ] });
});
var TranslationPanel_default = TranslationPanel;
export {
  TranslationPanel_default as default
};
