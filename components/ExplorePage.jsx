import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { Typography, Button, Container, Box, TextField, Card, CardContent, CardActions, Chip, CircularProgress, InputAdornment, MenuItem } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import TranslateIcon from "@mui/icons-material/Translate";
import PeopleIcon from "@mui/icons-material/People";
import { useStores } from "../stores/StoreProvider";
import PublicHeader from "./PublicHeader";
const ExplorePage = observer(() => {
  const { uiStore, apiClient } = useStores();
  const [projects, setProjects] = useState(null);
  const [q, setQ] = useState("");
  const [lang, setLang] = useState("");
  useEffect(() => {
    let alive = true;
    apiClient.getPublicProjects({ q, lang }).then((p) => {
      if (alive) setProjects(p);
    }).catch(() => {
      if (alive) setProjects([]);
    });
    return () => {
      alive = false;
    };
  }, [q, lang, apiClient]);
  const allLangs = [...new Set((projects || []).flatMap((p) => (p.languages || []).map((l) => l.code)))].sort();
  return /* @__PURE__ */ jsxs(Box, { children: [
    /* @__PURE__ */ jsx(PublicHeader, { active: "explore" }),
    /* @__PURE__ */ jsxs(Container, { maxWidth: "md", sx: { py: 5 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h4", gutterBottom: true, sx: { fontWeight: "bold" }, children: "Explore public projects" }),
      /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { mb: 3 }, children: "Community localization projects open to everyone. Pick one, sign up and contribute translations on your own branch \u2014 the project owner reviews and merges them." }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 2, mb: 4, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ jsx(
          TextField,
          {
            fullWidth: true,
            placeholder: "Search projects...",
            value: q,
            onChange: (e) => setQ(e.target.value),
            InputProps: { startAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx(SearchIcon, {}) }) }
          }
        ),
        /* @__PURE__ */ jsxs(TextField, { select: true, label: "Language", value: lang, onChange: (e) => setLang(e.target.value), sx: { minWidth: 160 }, children: [
          /* @__PURE__ */ jsx(MenuItem, { value: "", children: "All" }),
          allLangs.map((c) => /* @__PURE__ */ jsx(MenuItem, { value: c, children: c }, c))
        ] })
      ] }),
      projects === null ? /* @__PURE__ */ jsx(Box, { sx: { textAlign: "center", py: 6 }, children: /* @__PURE__ */ jsx(CircularProgress, {}) }) : projects.length === 0 ? /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No public projects yet." }) : /* @__PURE__ */ jsx(Box, { sx: { display: "grid", gap: 2 }, children: projects.map((p) => /* @__PURE__ */ jsxs(Card, { variant: "outlined", children: [
        /* @__PURE__ */ jsxs(CardContent, { children: [
          /* @__PURE__ */ jsx(Typography, { variant: "h6", children: p.name }),
          p.description && /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mt: 0.5 }, children: p.description }),
          /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 2, color: "text.secondary", my: 1, flexWrap: "wrap" }, children: [
            /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
              /* @__PURE__ */ jsx(TranslateIcon, { fontSize: "small" }),
              p.termCount,
              " terms"
            ] }),
            /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
              /* @__PURE__ */ jsx(PeopleIcon, { fontSize: "small" }),
              p.memberCount,
              " contributors"
            ] })
          ] }),
          /* @__PURE__ */ jsx(Box, { sx: { display: "flex", gap: 0.5, flexWrap: "wrap" }, children: (p.languages || []).map((l) => /* @__PURE__ */ jsx(Chip, { size: "small", label: `${l.name} (${l.code})` }, l.code)) })
        ] }),
        /* @__PURE__ */ jsx(CardActions, { children: /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: () => {
          window.location.assign(`/contribute/${p.id}`);
        }, children: "View & Contribute" }) })
      ] }, p.id)) })
    ] })
  ] });
});
var ExplorePage_src_default = ExplorePage;
export {
  ExplorePage_src_default as default
};
