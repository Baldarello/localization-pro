import { Fragment, jsx, jsxs } from "react/jsx-runtime";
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
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  LinearProgress,
  useMediaQuery
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import { useStores } from "../stores/StoreProvider";
import { AVAILABLE_LANGUAGES, TONES } from "../constants";
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "tabpanel",
      hidden: value !== index,
      id: `ai-actions-tabpanel-${index}`,
      "aria-labelledby": `ai-actions-tab-${index}`,
      ...other,
      children: value === index && /* @__PURE__ */ jsx(Box, { sx: { p: { xs: 2, sm: 3 }, minHeight: 200 }, children })
    }
  );
}
const AiActionsDialog = observer(() => {
  const { uiStore, projectStore } = useStores();
  const { isAiActionsDialogOpen, closeAiActionsDialog, aiActionState } = uiStore;
  const project = projectStore.selectedProject;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [tabIndex, setTabIndex] = useState(0);
  const [translateLang, setTranslateLang] = useState("");
  const [reviewLang, setReviewLang] = useState("");
  const [toneLang, setToneLang] = useState("");
  const [selectedTone, setSelectedTone] = useState(TONES[0]);
  const handleClose = () => {
    if (aiActionState.running) return;
    setTabIndex(0);
    setTranslateLang("");
    setReviewLang("");
    setToneLang("");
    setSelectedTone(TONES[0]);
    closeAiActionsDialog();
  };
  const availableForTranslation = useMemo(() => {
    if (!project) return [];
    const existingLangCodes = new Set(project.languages.map((l) => l.code));
    return AVAILABLE_LANGUAGES.filter((l) => !existingLangCodes.has(l.code));
  }, [project]);
  const availableForReviewAndTone = useMemo(() => {
    if (!project) return [];
    return project.languages.filter((l) => l.code !== project.defaultLanguageCode);
  }, [project]);
  const handleTranslate = () => {
    if (translateLang) {
      projectStore.translateToNewLanguage(translateLang);
    }
  };
  const handleReview = () => {
    if (reviewLang) {
      projectStore.reviewLanguage(reviewLang);
    }
  };
  const handleChangeTone = () => {
    if (toneLang) {
      projectStore.changeLanguageTone(toneLang, selectedTone);
    }
  };
  return /* @__PURE__ */ jsxs(Dialog, { open: isAiActionsDialogOpen, onClose: handleClose, fullWidth: true, maxWidth: "sm", fullScreen: isMobile, children: [
    /* @__PURE__ */ jsxs(DialogTitle, { sx: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
        /* @__PURE__ */ jsx(AutoFixHighIcon, {}),
        /* @__PURE__ */ jsxs(Typography, { variant: "h6", children: [
          'AI Actions for "',
          project?.name,
          '"'
        ] })
      ] }),
      /* @__PURE__ */ jsx(IconButton, { onClick: handleClose, disabled: aiActionState.running, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
    ] }),
    /* @__PURE__ */ jsx(DialogContent, { dividers: true, sx: { p: 0 }, children: aiActionState.running ? /* @__PURE__ */ jsxs(Box, { sx: { p: 3, display: "flex", flexDirection: "column", gap: 2, alignItems: "center", justifyContent: "center", minHeight: 250 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h6", children: aiActionState.message }),
      /* @__PURE__ */ jsx(Box, { sx: { width: "100%", maxWidth: 400 }, children: /* @__PURE__ */ jsx(LinearProgress, { variant: "determinate", value: aiActionState.progress }) }),
      /* @__PURE__ */ jsxs(Typography, { variant: "body2", color: "text.secondary", children: [
        aiActionState.progress,
        "% complete"
      ] })
    ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Box, { sx: { borderBottom: 1, borderColor: "divider" }, children: /* @__PURE__ */ jsxs(Tabs, { value: tabIndex, onChange: (e, v) => setTabIndex(v), variant: "fullWidth", children: [
        /* @__PURE__ */ jsx(Tab, { label: "Translate New" }),
        /* @__PURE__ */ jsx(Tab, { label: "Review Existing" }),
        /* @__PURE__ */ jsx(Tab, { label: "Change Tone" })
      ] }) }),
      /* @__PURE__ */ jsxs(TabPanel, { value: tabIndex, index: 0, children: [
        /* @__PURE__ */ jsxs(Typography, { gutterBottom: true, children: [
          "Translate all terms from your default language (",
          project?.languages.find((l) => l.code === project.defaultLanguageCode)?.name,
          ") to a new language."
        ] }),
        /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { my: 2 }, children: "This will add the new language to your project and create uncommitted changes for all new translations." }),
        /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", disabled: availableForTranslation.length === 0, children: [
          /* @__PURE__ */ jsx(InputLabel, { children: "New Language" }),
          /* @__PURE__ */ jsx(Select, { value: translateLang, label: "New Language", onChange: (e) => setTranslateLang(e.target.value), children: availableForTranslation.map((lang) => /* @__PURE__ */ jsx(MenuItem, { value: lang.code, children: lang.name }, lang.code)) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(TabPanel, { value: tabIndex, index: 1, children: [
        /* @__PURE__ */ jsx(Typography, { gutterBottom: true, children: "Have the AI proofread and correct all existing translations for a specific language against your default language." }),
        /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { my: 2 }, children: "This will create uncommitted changes for any translations that the AI improves." }),
        /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", disabled: availableForReviewAndTone.length === 0, children: [
          /* @__PURE__ */ jsx(InputLabel, { children: "Language to Review" }),
          /* @__PURE__ */ jsx(Select, { value: reviewLang, label: "Language to Review", onChange: (e) => setReviewLang(e.target.value), children: availableForReviewAndTone.map((lang) => /* @__PURE__ */ jsx(MenuItem, { value: lang.code, children: lang.name }, lang.code)) })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(TabPanel, { value: tabIndex, index: 2, children: [
        /* @__PURE__ */ jsx(Typography, { gutterBottom: true, children: "Rewrite all translations for a selected language to match a specific tone, ensuring consistency." }),
        /* @__PURE__ */ jsx(Alert, { severity: "info", sx: { my: 2 }, children: "This is useful for adapting content for different audiences. It will create uncommitted changes." }),
        /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", disabled: availableForReviewAndTone.length === 0, children: [
          /* @__PURE__ */ jsx(InputLabel, { children: "Language to Change" }),
          /* @__PURE__ */ jsx(Select, { value: toneLang, label: "Language to Change", onChange: (e) => setToneLang(e.target.value), children: availableForReviewAndTone.map((lang) => /* @__PURE__ */ jsx(MenuItem, { value: lang.code, children: lang.name }, lang.code)) })
        ] }),
        /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", disabled: !toneLang, children: [
          /* @__PURE__ */ jsx(InputLabel, { children: "New Tone" }),
          /* @__PURE__ */ jsx(Select, { value: selectedTone, label: "New Tone", onChange: (e) => setSelectedTone(e.target.value), children: TONES.map((tone) => /* @__PURE__ */ jsx(MenuItem, { value: tone, children: tone }, tone)) })
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs(DialogActions, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: handleClose, disabled: aiActionState.running, children: "Cancel" }),
      tabIndex === 0 && /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: handleTranslate, disabled: !translateLang || aiActionState.running, children: "Translate Project" }),
      tabIndex === 1 && /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: handleReview, disabled: !reviewLang || aiActionState.running, children: "Review Translations" }),
      tabIndex === 2 && /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: handleChangeTone, disabled: !toneLang || aiActionState.running, children: "Change Tone" })
    ] })
  ] });
});
var AiActionsDialog_default = AiActionsDialog;
export {
  AiActionsDialog_default as default
};
