import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { AVAILABLE_LANGUAGES, getFlagCode } from "../constants";
import { Button, Menu, MenuItem, ListItemIcon, ListItemText, Checkbox, IconButton, Divider, Typography, Box } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import StarIcon from "@mui/icons-material/Star";
import { useStores } from "../stores/StoreProvider";
const LanguageSelector = observer(({ asMenuItem = false, onMenuAction }) => {
  const { projectStore } = useStores();
  const { selectedProject, updateProjectLanguages, setDefaultLanguage } = projectStore;
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  if (!selectedProject) return null;
  const { languages: projectLanguages, defaultLanguageCode } = selectedProject;
  const isSelected = (langCode) => projectLanguages.some((l) => l.code === langCode);
  const handleOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
    if (onMenuAction) {
      onMenuAction();
    }
  };
  const handleToggleLanguage = (langCode) => {
    const lang = AVAILABLE_LANGUAGES.find((l) => l.code === langCode);
    if (!lang) return;
    let newLanguages;
    if (isSelected(lang.code)) {
      if (projectLanguages.length === 1 || lang.code === defaultLanguageCode) {
        return;
      }
      if (!window.confirm(`Remove ${lang.name}? Its translations in this project will be lost.`)) return;
      newLanguages = projectLanguages.filter((l) => l.code !== lang.code);
    } else {
      newLanguages = [...projectLanguages, lang];
    }
    updateProjectLanguages(newLanguages);
  };
  const TriggerComponent = asMenuItem ? /* @__PURE__ */ jsxs(MenuItem, { onClick: handleOpen, children: [
    /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(LanguageIcon, { fontSize: "small" }) }),
    /* @__PURE__ */ jsx(ListItemText, { children: "Manage Languages" })
  ] }) : /* @__PURE__ */ jsx(
    Button,
    {
      id: "language-selector-button",
      "aria-controls": open ? "language-menu" : void 0,
      "aria-haspopup": "true",
      "aria-expanded": open ? "true" : void 0,
      variant: "outlined",
      onClick: handleOpen,
      startIcon: /* @__PURE__ */ jsx(LanguageIcon, {}),
      endIcon: /* @__PURE__ */ jsx(ExpandMoreIcon, {}),
      fullWidth: true,
      sx: { justifyContent: "space-between" },
      children: "Manage Languages"
    }
  );
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    TriggerComponent,
    /* @__PURE__ */ jsxs(
      Menu,
      {
        id: "language-menu",
        anchorEl,
        open,
        onClose: handleClose,
        MenuListProps: { "aria-labelledby": "language-selector-button" },
        PaperProps: { style: { width: 320, maxHeight: 400 } },
        children: [
          /* @__PURE__ */ jsx(Box, { sx: { px: 2, py: 1 }, children: /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", children: "Project Languages" }) }),
          /* @__PURE__ */ jsx(Divider, {}),
          AVAILABLE_LANGUAGES.map((lang) => /* @__PURE__ */ jsxs(MenuItem, { onClick: () => handleToggleLanguage(lang.code), sx: { display: "flex", justifyContent: "space-between" }, children: [
            /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center" }, children: [
              /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(
                Checkbox,
                {
                  edge: "start",
                  checked: isSelected(lang.code),
                  tabIndex: -1,
                  disableRipple: true
                }
              ) }),
              /* @__PURE__ */ jsx(Box, { component: "span", className: `flag-icon flag-icon-${getFlagCode(lang.code)}`, sx: { mr: 1.5 } }),
              /* @__PURE__ */ jsx(ListItemText, { primary: lang.name })
            ] }),
            isSelected(lang.code) && /* @__PURE__ */ jsx(
              IconButton,
              {
                size: "small",
                onClick: (e) => {
                  e.stopPropagation();
                  setDefaultLanguage(lang.code);
                },
                color: lang.code === defaultLanguageCode ? "warning" : "default",
                children: lang.code === defaultLanguageCode ? /* @__PURE__ */ jsx(StarIcon, {}) : /* @__PURE__ */ jsx(StarBorderIcon, {})
              }
            )
          ] }, lang.code))
        ]
      }
    )
  ] });
});
var LanguageSelector_default = LanguageSelector;
export {
  LanguageSelector_default as default
};
