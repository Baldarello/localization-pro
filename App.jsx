import { jsx, jsxs } from "react/jsx-runtime";
import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import Header from "./components/Header";
import HomePage from "./components/HomePage";
import LoginPage from "./components/LoginPage";
import RegisterPage from "./components/RegisterPage";
import ForgotPasswordPage from "./components/ForgotPasswordPage";
import ResetPasswordPage from "./components/ResetPasswordPage";
import ProjectsDashboard from "./components/ProjectsDashboard";
import ProjectDetailView from "./components/ProjectDetailView";
import ProfilePage from "./components/ProfilePage";
import { ThemeProvider, CssBaseline, Box, Alert, Snackbar, Container } from "@mui/material";
import { createAppTheme } from "./theme";
import { useStores } from "./stores/StoreProvider";
import ApiSpecModal from "./components/ApiSpecModal";
import CommitDialog from "./components/CommitDialog";
import ImportExportDialog from "./components/ImportExportDialog";
import ApiKeysManagerDialog from "./components/ApiKeysManagerDialog";
import GlobalLoader from "./components/GlobalLoader";
import AiActionsDialog from "./components/AiActionsDialog";
import DocsPage from "./components/DocsPage";
const App = observer(() => {
  const { uiStore, authStore, projectStore } = useStores();
  const theme = createAppTheme(uiStore.theme, uiStore.themeName);
  useEffect(() => {
    authStore.fetchAuthConfig();
    const urlParams = new URLSearchParams(window.location.search);
    const viewParam = urlParams.get("view");
    const token = urlParams.get("token");
    authStore.checkAuthStatus().then(() => {
      if (authStore.currentUser) {
        uiStore.fetchNotifications();
        uiStore.startNotificationPolling();
      } else if (viewParam === "resetPassword" && token) {
        uiStore.setView("resetPassword");
      } else if (viewParam === "register") {
        uiStore.setView("register");
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    });
    return () => {
      uiStore.stopNotificationPolling();
    };
  }, [authStore, uiStore]);
  const handleCloseAlert = () => {
    uiStore.hideAlert();
  };
  const mainContent = () => {
    if (!authStore.currentUser) {
      switch (uiStore.view) {
        case "login":
          return /* @__PURE__ */ jsx(LoginPage, {});
        case "register":
          return /* @__PURE__ */ jsx(RegisterPage, {});
        case "forgotPassword":
          return /* @__PURE__ */ jsx(ForgotPasswordPage, {});
        case "resetPassword":
          return /* @__PURE__ */ jsx(ResetPasswordPage, {});
        case "docs":
          return /* @__PURE__ */ jsx(DocsPage, {});
        case "home":
        default:
          return /* @__PURE__ */ jsx(HomePage, {});
      }
    }
    if (uiStore.view === "profile") {
      return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", height: "100vh", flexDirection: "column" }, children: [
        /* @__PURE__ */ jsx(Header, {}),
        /* @__PURE__ */ jsx(Box, { component: "main", sx: { flexGrow: 1, overflow: "auto", bgcolor: "background.default" }, children: /* @__PURE__ */ jsx(Container, { maxWidth: "md", sx: { py: { xs: 2, sm: 4 } }, children: /* @__PURE__ */ jsx(ProfilePage, {}) }) })
      ] });
    }
    return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", height: "100vh", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsx(Header, {}),
      /* @__PURE__ */ jsx(Box, { component: "main", sx: { flexGrow: 1, overflow: "auto", display: "flex", flexDirection: "column" }, children: projectStore.selectedProject ? /* @__PURE__ */ jsx(ProjectDetailView, {}) : /* @__PURE__ */ jsx(ProjectsDashboard, {}) })
    ] });
  };
  return /* @__PURE__ */ jsxs(ThemeProvider, { theme, children: [
    /* @__PURE__ */ jsx(CssBaseline, {}),
    /* @__PURE__ */ jsx(GlobalLoader, {}),
    mainContent(),
    /* @__PURE__ */ jsx(
      Snackbar,
      {
        open: uiStore.isAlertOpen,
        autoHideDuration: 6e3,
        onClose: handleCloseAlert,
        anchorOrigin: { vertical: "bottom", horizontal: "center" },
        children: /* @__PURE__ */ jsx(Alert, { onClose: handleCloseAlert, severity: uiStore.alertSeverity, variant: "filled", sx: { width: "100%" }, children: uiStore.alertMessage })
      }
    ),
    /* @__PURE__ */ jsx(ApiSpecModal, {}),
    /* @__PURE__ */ jsx(CommitDialog, {}),
    /* @__PURE__ */ jsx(ImportExportDialog, {}),
    /* @__PURE__ */ jsx(ApiKeysManagerDialog, {}),
    /* @__PURE__ */ jsx(AiActionsDialog, {})
  ] });
});
var App_default = App;
export {
  App_default as default
};
