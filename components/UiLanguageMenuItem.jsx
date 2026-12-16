import { jsx, jsxs } from "react/jsx-runtime";
import { Fragment, useState } from "react";
import { observer } from "mobx-react-lite";
import { Menu, MenuItem, ListItemIcon, ListItemText } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import CheckIcon from "@mui/icons-material/Check";
import { useStores } from "../stores/StoreProvider";
import { UI_LANGUAGES, translate } from "../locale/index.js";
const UiLanguageMenuItem = observer(({ onSelect }) => {
  const { uiStore } = useStores();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const current = UI_LANGUAGES.find((l) => l.code === uiStore.uiLanguage) || UI_LANGUAGES[0];
  const handlePick = (code) => {
    uiStore.setUiLanguage(code);
    setAnchorEl(null);
    if (onSelect) onSelect();
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(MenuItem, { onClick: (event) => setAnchorEl(event.currentTarget), children: [
      /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(LanguageIcon, { fontSize: "small" }) }),
      /* @__PURE__ */ jsx(ListItemText, { primary: `${translate(uiStore.uiLanguage, "menu.language")}: ${current.name}` })
    ] }),
    /* @__PURE__ */ jsx(
      Menu,
      {
        anchorEl,
        open,
        onClose: () => setAnchorEl(null),
        anchorOrigin: { vertical: "top", horizontal: "left" },
        transformOrigin: { vertical: "top", horizontal: "right" },
        children: UI_LANGUAGES.map((lang) => /* @__PURE__ */ jsxs(MenuItem, { selected: lang.code === uiStore.uiLanguage, onClick: () => handlePick(lang.code), children: [
          lang.code === uiStore.uiLanguage && /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(CheckIcon, { fontSize: "small" }) }),
          /* @__PURE__ */ jsx(ListItemText, { inset: lang.code !== uiStore.uiLanguage, children: lang.name })
        ] }, lang.code))
      }
    )
  ] });
});
var UiLanguageMenuItem_src_default = UiLanguageMenuItem;
export {
  UiLanguageMenuItem_src_default as default
};
