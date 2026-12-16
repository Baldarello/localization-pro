import { jsx, jsxs } from "react/jsx-runtime";
import { observer } from "mobx-react-lite";
import { Box, Select, MenuItem, ListItemIcon, ListItemText, Typography } from "@mui/material";
import { useStores } from "../stores/StoreProvider";
import { getFlagCode } from "../constants";
import { UI_LANGUAGES } from "../locale/index.js";
const UiLanguageSelect = observer(() => {
  const { uiStore } = useStores();
  return /* @__PURE__ */ jsx(
    Select,
    {
      value: uiStore.uiLanguage,
      onChange: (event) => uiStore.setUiLanguage(event.target.value),
      variant: "outlined",
      sx: {
        mr: 2,
        ".MuiOutlinedInput-notchedOutline": { border: "none" },
        "&.Mui-focused .MuiSelect-select": { outline: "2px solid", outlineColor: "primary.main", outlineOffset: 2, borderRadius: 1 },
        "& .MuiSelect-select": { display: "flex", alignItems: "center", p: 1, bgcolor: "action.hover", borderRadius: 1 }
      },
      renderValue: (value) => /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
        /* @__PURE__ */ jsx(Box, { component: "span", className: `flag-icon flag-icon-${getFlagCode(value)}` }),
        /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { textTransform: "uppercase" }, children: value })
      ] }),
      children: UI_LANGUAGES.map((language) => /* @__PURE__ */ jsxs(MenuItem, { value: language.code, children: [
        /* @__PURE__ */ jsx(ListItemIcon, { sx: { minWidth: "auto", mr: 1.5 }, children: /* @__PURE__ */ jsx(Box, { component: "span", className: `flag-icon flag-icon-${getFlagCode(language.code)}` }) }),
        /* @__PURE__ */ jsx(ListItemText, { primary: language.name })
      ] }, language.code))
    }
  );
});
var UiLanguageSelect_src_default = UiLanguageSelect;
export {
  UiLanguageSelect_src_default as default
};
