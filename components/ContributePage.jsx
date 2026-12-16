import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { runInAction } from "mobx";
import { AppBar, Toolbar, Typography, Button, Container, Box, Card, CardContent, Chip, CircularProgress, Checkbox, FormControlLabel, FormGroup, Alert, Paper, Table, TableBody, TableCell, TableRow } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import { useStores } from "../stores/StoreProvider";
import UiLanguageSelect from "./UiLanguageSelect";
const ContributePage = observer(() => {
  const { uiStore, authStore, projectStore, apiClient } = useStores();
  const projectId = uiStore.contributeProjectId;
  const [project, setProject] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);
  const [selectedLangs, setSelectedLangs] = useState(null);
  const [busy, setBusy] = useState(false);
  const refCode = new URLSearchParams(window.location.search).get("ref");
  const myMembership = authStore.currentUser ? (projectStore.projects.find((p) => p.id === projectId)?.team || {})[authStore.currentUser.id] : null;
  useEffect(() => {
    let alive = true;
    setProject(null);
    setPreview(null);
    setError(null);
    if (!projectId) return void 0;
    apiClient.getPublicProject(projectId).then((p) => {
      if (!alive) return;
      setProject(p);
      setSelectedLangs((p.languages || []).map((l) => l.code));
    }).catch(() => {
      if (alive) setError("This project is not available (not found or private).");
    });
    apiClient.getPublicTranslations(projectId).then((t) => {
      if (alive) setPreview(t);
    }).catch(() => {
    });
    return () => {
      alive = false;
    };
  }, [projectId, apiClient]);
  const toggleLang = (code) => {
    setSelectedLangs((prev) => (prev || []).includes(code) ? prev.filter((c) => c !== code) : [...prev || [], code]);
  };
  const openProject = async (branch) => {
    if (branch) await apiClient.switchBranch(projectId, branch);
    const projects = await apiClient.getProjects();
    runInAction(() => {
      projectStore.projects = projects;
    });
    projectStore.selectProject(projectId);
    uiStore.setView("app");
  };
  const handleContribute = async () => {
    if (!selectedLangs || selectedLangs.length === 0) {
      uiStore.showAlert("Select at least one language.", "warning");
      return;
    }
    setBusy(true);
    try {
      const res = await apiClient.contributeToProject(projectId, selectedLangs);
      await openProject(res.branch);
      uiStore.showAlert(`You are now contributing on branch "${res.branch}". The owner will review and merge your translations.`, "success");
    } catch (e) {
      uiStore.showAlert(e.message || "Could not join the project.", "error");
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ jsxs(Box, { children: [
    /* @__PURE__ */ jsx(AppBar, { position: "static", color: "transparent", elevation: 0, sx: { borderBottom: 1, borderColor: "divider", bgcolor: "background.paper" }, children: /* @__PURE__ */ jsxs(Toolbar, { children: [
      /* @__PURE__ */ jsx(TranslateIcon, { color: "primary", sx: { mr: 1 } }),
      /* @__PURE__ */ jsx(Typography, { variant: "h6", sx: { flexGrow: 1, cursor: "pointer", fontWeight: "bold" }, onClick: () => uiStore.setView("home"), children: "TnT" }),
      /* @__PURE__ */ jsx(UiLanguageSelect, {}),
      /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("explore"), children: "Explore" }),
      /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("docs"), children: "Docs" }),
      authStore.currentUser ? /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: () => uiStore.setView("app"), children: "Dashboard" }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("login"), children: "Login" }),
        /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: () => uiStore.setView("register"), children: "Sign Up" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx(Container, { maxWidth: "md", sx: { py: 5 }, children: error ? /* @__PURE__ */ jsx(Alert, { severity: "error", children: error }) : !project ? /* @__PURE__ */ jsx(Box, { sx: { textAlign: "center", py: 6 }, children: /* @__PURE__ */ jsx(CircularProgress, {}) }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h4", gutterBottom: true, sx: { fontWeight: "bold" }, children: project.name }),
      project.description && /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { mb: 2 }, children: project.description }),
      /* @__PURE__ */ jsx(Box, { sx: { display: "flex", gap: 0.5, flexWrap: "wrap", mb: 2 }, children: (project.languages || []).map((l) => /* @__PURE__ */ jsx(Chip, { size: "small", label: `${l.name} (${l.code})` }, l.code)) }),
      /* @__PURE__ */ jsxs(Typography, { color: "text.secondary", sx: { mb: 3 }, children: [
        project.termCount,
        " terms \xB7 ",
        project.memberCount,
        ' contributors \xB7 branch "',
        project.currentBranchName,
        '"',
        refCode ? " \xB7 you were invited via a referral link" : ""
      ] }),
      preview && /* @__PURE__ */ jsx(Paper, { variant: "outlined", sx: { mb: 4, maxHeight: 280, overflow: "auto" }, children: /* @__PURE__ */ jsx(Table, { size: "small", children: /* @__PURE__ */ jsx(TableBody, { children: Object.entries(preview.translations || {}).slice(0, 10).map(([key, value]) => /* @__PURE__ */ jsxs(TableRow, { children: [
        /* @__PURE__ */ jsx(TableCell, { sx: { fontFamily: "monospace", whiteSpace: "nowrap" }, children: key }),
        /* @__PURE__ */ jsx(TableCell, { children: String(value) })
      ] }, key)) }) }) }),
      !authStore.currentUser ? /* @__PURE__ */ jsx(Card, { variant: "outlined", children: /* @__PURE__ */ jsxs(CardContent, { children: [
        /* @__PURE__ */ jsx(Typography, { variant: "h6", gutterBottom: true, children: "Contribute to this project" }),
        /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { mb: 2 }, children: "Sign up (free) or log in, then choose the languages you want to translate. Your work goes to your own branch and the owner reviews it before merging \u2014 production is never touched directly." }),
        /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", sx: { mr: 1 }, onClick: () => uiStore.setView("register"), children: "Sign up" }),
        /* @__PURE__ */ jsx(Button, { variant: "outlined", onClick: () => uiStore.setView("login"), children: "Log in" })
      ] }) }) : myMembership ? /* @__PURE__ */ jsx(Card, { variant: "outlined", children: /* @__PURE__ */ jsxs(CardContent, { children: [
        /* @__PURE__ */ jsxs(Typography, { variant: "h6", gutterBottom: true, children: [
          "You are already a member (",
          myMembership.role,
          ")"
        ] }),
        /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: () => openProject(null), children: "Open project" })
      ] }) }) : /* @__PURE__ */ jsx(Card, { variant: "outlined", children: /* @__PURE__ */ jsxs(CardContent, { children: [
        /* @__PURE__ */ jsx(Typography, { variant: "h6", gutterBottom: true, children: "Contribute to this project" }),
        /* @__PURE__ */ jsxs(Typography, { color: "text.secondary", sx: { mb: 2 }, children: [
          'Choose the languages you want to translate. A personal branch will be created for you (copied from "',
          project.currentBranchName,
          '") \u2014 your translations stay there until the owner merges them.'
        ] }),
        /* @__PURE__ */ jsx(FormGroup, { row: true, sx: { mb: 2 }, children: (project.languages || []).map((l) => /* @__PURE__ */ jsx(
          FormControlLabel,
          {
            control: /* @__PURE__ */ jsx(Checkbox, { checked: (selectedLangs || []).includes(l.code), onChange: () => toggleLang(l.code) }),
            label: `${l.name} (${l.code})`
          },
          l.code
        )) }),
        /* @__PURE__ */ jsx(Button, { variant: "contained", disabled: busy || !selectedLangs || selectedLangs.length === 0, onClick: handleContribute, children: busy ? "Joining..." : "Start contributing" })
      ] }) })
    ] }) })
  ] });
});
var ContributePage_src_default = ContributePage;
export {
  ContributePage_src_default as default
};
