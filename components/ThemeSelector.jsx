import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { IconButton, Menu, Box, Tooltip } from "@mui/material";
import PaletteIcon from "@mui/icons-material/Palette";
import CheckIcon from "@mui/icons-material/Check";
import { useStores } from "../stores/StoreProvider";
import { themes } from "../theme";
const ThemeSelector = observer(() => {
  const { uiStore } = useStores();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };
  const handleSelectTheme = (themeName) => {
    uiStore.setThemeName(themeName);
    handleClose();
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(Tooltip, { title: "Change Theme", children: /* @__PURE__ */ jsx(IconButton, { onClick: handleClick, color: "inherit", "aria-label": "Change theme", children: /* @__PURE__ */ jsx(PaletteIcon, {}) }) }),
    /* @__PURE__ */ jsx(
      Menu,
      {
        anchorEl,
        open,
        onClose: handleClose,
        MenuListProps: {
          "aria-labelledby": "theme-button",
          sx: { display: "flex", gap: 1, p: 1, flexWrap: "wrap", maxWidth: 180 }
        },
        children: Object.entries(themes).map(([name, config]) => /* @__PURE__ */ jsx(Tooltip, { title: name.charAt(0).toUpperCase() + name.slice(1), children: /* @__PURE__ */ jsx(
          Box,
          {
            onClick: () => handleSelectTheme(name),
            sx: {
              width: 40,
              height: 40,
              borderRadius: "50%",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              background: `linear-gradient(135deg, ${config.primary.main} 50%, ${config.secondary.main} 50%)`,
              border: uiStore.themeName === name ? "2px solid" : "2px solid transparent",
              borderColor: "primary.main",
              "&:hover": {
                opacity: 0.8
              }
            },
            children: uiStore.themeName === name && /* @__PURE__ */ jsx(CheckIcon, { sx: { color: "white" } })
          }
        ) }, name))
      }
    )
  ] });
});
var ThemeSelector_default = ThemeSelector;
export {
  ThemeSelector_default as default
};
