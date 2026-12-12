import { jsx, jsxs } from "react/jsx-runtime";
import { Backdrop, CircularProgress, Typography } from "@mui/material";
import { observer } from "mobx-react-lite";
import { useStores } from "../stores/StoreProvider";
const GlobalLoader = observer(() => {
  const { uiStore } = useStores();
  return /* @__PURE__ */ jsxs(
    Backdrop,
    {
      sx: {
        color: "#fff",
        zIndex: (theme) => theme.zIndex.tooltip + 1,
        // Higher than modals and snackbars
        flexDirection: "column",
        backgroundColor: "rgba(0, 0, 0, 0.7)"
      },
      open: uiStore.isLoading,
      transitionDuration: 200,
      children: [
        /* @__PURE__ */ jsx(CircularProgress, { color: "inherit" }),
        /* @__PURE__ */ jsx(Typography, { sx: { mt: 2, userSelect: "none" }, children: "Loading..." })
      ]
    }
  );
});
var GlobalLoader_default = GlobalLoader;
export {
  GlobalLoader_default as default
};
