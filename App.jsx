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
import SupportPage from "./components/SupportPage";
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
import LegalPage from "./components/LegalPage";
import ExplorePage from "./components/ExplorePage";
import ContributePage from "./components/ContributePage";
import VerifyEmailPage from "./components/VerifyEmailPage";
import ComparePage from "./components/ComparePage";
const PATH_VIEWS = { "/": "home", "/docs": "docs", "/privacy": "privacy", "/terms": "terms", "/explore": "explore", "/compare": "compare", "/verify-email": "verifyEmail" };
const CONTRIB_MATCH = (path) => path.match(/^\/contribute\/([^/]+)/);
const APP_PROJECT_MATCH = (path) => path.match(/^\/app\/projects\/([^/]+)/);
const DEFAULT_DESCRIPTION = "TnT - Terms and Translations: a powerful localization platform inspired by POEditor. Git-like branching, AI translations, team management and a REST + MCP API for your projects.";
const VIEW_META = {
  home: { title: "TnT - Terms and Translations", description: DEFAULT_DESCRIPTION, noindex: false },
  docs: { title: "API & MCP Docs - TnT", description: "TnT REST API and MCP endpoint documentation: authentication, translation endpoints, MCP tools for AI agents.", noindex: false },
  explore: { title: "Explore public projects - TnT", description: "Browse public localization projects open to community contributions: pick a project, sign up and translate on your own branch, reviewed by the owner before merge.", noindex: false },
  compare: { title: "TnT vs Lokalise vs POEditor vs Crowdin - TnT", description: "Feature comparison: open-source self-hosting, MCP server for AI agents, git-like branching, REST/OpenAPI — LocalizationPro (TnT) vs Lokalise, POEditor and Crowdin.", noindex: false },
  contribute: { title: "Contribute to a project - TnT", noindex: true },
  privacy: { title: "Privacy Policy - TnT", description: "How TnT collects, uses and protects your personal data (GDPR): account data, translation content, cookies, security and your rights.", noindex: false },
  terms: { title: "Terms of Service - TnT", description: "TnT terms of service: account and API keys, acceptable use of the REST and MCP APIs, content ownership, liability and governing law.", noindex: false },
  login: { title: "Login - TnT", noindex: true },
  register: { title: "Sign Up - TnT", noindex: true },
  forgotPassword: { title: "Forgot Password - TnT", noindex: true },
  verifyEmail: { title: "Verify Email - TnT", noindex: true },
  resetPassword: { title: "Reset Password - TnT", noindex: true },
  app: { title: "Dashboard - TnT", noindex: true },
  profile: { title: "Profile - TnT", noindex: true },
  support: { title: "Support - TnT", noindex: true }
};
const App = observer(() => {
  const { uiStore, authStore, projectStore } = useStores();
  const theme = createAppTheme(uiStore.theme, uiStore.themeName);
  useEffect(() => {
    authStore.fetchAuthConfig();
    const urlParams = new URLSearchParams(window.location.search);
    const viewParam = urlParams.get("view");
    const token = urlParams.get("token");
    // Route pubbliche: /, /docs, /privacy, /terms, /explore, /contribute/:projectId (il vecchio ?view=docs redireziona a /docs).
    const pathView = PATH_VIEWS[window.location.pathname];
    const contribMatch = CONTRIB_MATCH(window.location.pathname);
    if (pathView) {
      uiStore.contributeProjectId = null;
      uiStore.setView(pathView);
    } else if (contribMatch) {
      uiStore.contributeProjectId = decodeURIComponent(contribMatch[1]);
      uiStore.setView("contribute");
    } else if (viewParam === "docs") {
      window.history.replaceState({}, document.title, "/docs");
      uiStore.setView("docs");
    }
    const onPopState = () => {
      const p = window.location.pathname;
      const pv = PATH_VIEWS[p];
      const cm = CONTRIB_MATCH(p);
      const pm = APP_PROJECT_MATCH(p);
      if (pv) {
        uiStore.contributeProjectId = null;
        uiStore.setView(pv);
      } else if (cm) {
        uiStore.contributeProjectId = decodeURIComponent(cm[1]);
        uiStore.setView("contribute");
      } else if (pm) {
        uiStore.setViewRaw("app");
        projectStore.selectProject(decodeURIComponent(pm[1]));
      } else if (p === "/app") {
        uiStore.setViewRaw("app");
        if (projectStore.selectedProjectId) projectStore.deselectProject();
      } else if (p === "/profile") {
        uiStore.setViewRaw("profile");
      } else if (p === "/support") {
        uiStore.setViewRaw("support");
      } else if (["home", "docs", "privacy", "terms", "explore", "contribute", "verifyEmail"].includes(uiStore.view)) uiStore.setView("home");
    };
    window.addEventListener("popstate", onPopState);
    authStore.checkAuthStatus().then(() => {
      if (authStore.currentUser) {
        uiStore.fetchNotifications();
        uiStore.startNotificationPolling();
        // Path-based routing per l'area riservata: /app, /app/projects/:id, /profile, /support (refresh-safe).
        const p = window.location.pathname;
        const pm = APP_PROJECT_MATCH(p);
        if (pm) {
          uiStore.setViewRaw("app");
          projectStore.selectProject(decodeURIComponent(pm[1]));
        } else if (p === "/app") {
          uiStore.setViewRaw("app");
        } else if (p === "/profile") {
          uiStore.setViewRaw("profile");
        } else if (p === "/support") {
          uiStore.setViewRaw("support");
        } else if (p === "/") {
          uiStore.setView("app");
        }
      } else if (/^\/(app|profile|support)/.test(window.location.pathname)) {
        window.history.replaceState({}, document.title, "/");
        uiStore.setView("home");
      } else if (viewParam === "resetPassword" && token) {
        uiStore.setView("resetPassword");
      } else if (viewParam === "register") {
        uiStore.setView("register");
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    });
    return () => {
      uiStore.stopNotificationPolling();
      window.removeEventListener("popstate", onPopState);
    };
  }, [authStore, uiStore]);
  // SEO SPA: title/description/robots cambiano con la view corrente.
  useEffect(() => {
    const meta = VIEW_META[uiStore.view] || VIEW_META.home;
    document.title = meta.title;
    let desc = document.querySelector('meta[name="description"]');
    if (!desc) {
      desc = document.createElement("meta");
      desc.setAttribute("name", "description");
      document.head.appendChild(desc);
    }
    desc.setAttribute("content", meta.description || DEFAULT_DESCRIPTION);
    let robots = document.querySelector('meta[name="robots"][data-dynamic]');
    if (meta.noindex) {
      if (!robots) {
        robots = document.createElement("meta");
        robots.setAttribute("name", "robots");
        robots.setAttribute("data-dynamic", "1");
        document.head.appendChild(robots);
      }
      robots.setAttribute("content", "noindex, nofollow");
    } else if (robots) {
      robots.remove();
    }
  }, [uiStore.view]);
  // Sync URL: in area riservata il path segue la view (refresh-safe). /app/projects/:id quando un progetto e' selezionato.
  useEffect(() => {
    if (!authStore.currentUser) return;
    if (uiStore.view === "app") {
      const target = projectStore.selectedProjectId ? `/app/projects/${projectStore.selectedProjectId}` : "/app";
      if (window.location.pathname !== target) {
        if (window.location.pathname === "/app") window.history.replaceState({}, "", target);
        else window.history.pushState({}, "", target);
      }
    }
  }, [uiStore.view, projectStore.selectedProjectId, authStore.currentUser, uiStore, projectStore, authStore]);
  const handleCloseAlert = () => {
    uiStore.hideAlert();
  };
  const mainContent = () => {
    if (!authStore.isAuthCheckComplete) return null;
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
        case "verifyEmail":
          return /* @__PURE__ */ jsx(VerifyEmailPage, {});
        case "docs":
          return /* @__PURE__ */ jsx(DocsPage, {});
        case "explore":
          return /* @__PURE__ */ jsx(ExplorePage, {});
        case "contribute":
          return /* @__PURE__ */ jsx(ContributePage, {});
        case "privacy":
        case "terms":
          return /* @__PURE__ */ jsx(LegalPage, { page: uiStore.view });
        case "home":
        default:
          return /* @__PURE__ */ jsx(HomePage, {});
      }
    }
    if (uiStore.view === "verifyEmail") {
      return /* @__PURE__ */ jsx(VerifyEmailPage, {});
    }
    if (uiStore.view === "docs") {
      return /* @__PURE__ */ jsx(DocsPage, {});
    }
    if (uiStore.view === "explore") {
      return /* @__PURE__ */ jsx(ExplorePage, {});
    }
    if (uiStore.view === "compare") {
      return /* @__PURE__ */ jsx(ComparePage, {});
    }
    if (uiStore.view === "contribute") {
      return /* @__PURE__ */ jsx(ContributePage, {});
    }
    if (uiStore.view === "privacy" || uiStore.view === "terms") {
      return /* @__PURE__ */ jsx(LegalPage, { page: uiStore.view });
    }
    if (uiStore.view === "profile") {
      return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", height: "100vh", flexDirection: "column" }, children: [
        /* @__PURE__ */ jsx(Header, {}),
        /* @__PURE__ */ jsx(Box, { component: "main", sx: { flexGrow: 1, overflow: "auto", bgcolor: "background.default" }, children: /* @__PURE__ */ jsx(Container, { maxWidth: "md", sx: { py: { xs: 2, sm: 4 } }, children: /* @__PURE__ */ jsx(ProfilePage, {}) }) })
      ] });
    }
    if (uiStore.view === "support") {
      return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", height: "100vh", flexDirection: "column" }, children: [
        /* @__PURE__ */ jsx(Header, {}),
        /* @__PURE__ */ jsx(Box, { component: "main", sx: { flexGrow: 1, overflow: "auto", bgcolor: "background.default" }, children: /* @__PURE__ */ jsx(Container, { maxWidth: "md", sx: { py: { xs: 2, sm: 4 } }, children: /* @__PURE__ */ jsx(SupportPage, {}) }) })
      ] });
    }
    return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", height: "100vh", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsx(Header, {}),
      /* @__PURE__ */ jsx(Box, { component: "main", id: "main", sx: { flexGrow: 1, overflow: "auto", display: "flex", flexDirection: "column" }, children: projectStore.selectedProject ? /* @__PURE__ */ jsx(ProjectDetailView, {}) : /* @__PURE__ */ jsx(ProjectsDashboard, {}) })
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
