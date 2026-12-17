import { jsx, jsxs } from "react/jsx-runtime";
import { Fragment, useState } from "react";
import { observer } from "mobx-react-lite";
import { AppBar, Toolbar, Typography, IconButton, Button, Avatar, Box, Tooltip, Menu, MenuItem, ListItemIcon, ListItemText, Badge, Divider, useMediaQuery, CircularProgress } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import CodeIcon from "@mui/icons-material/Code";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import SaveIcon from "@mui/icons-material/Save";
import ImportExportIcon from "@mui/icons-material/ImportExport";
import PeopleIcon from "@mui/icons-material/People";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import NotificationsIcon from "@mui/icons-material/Notifications";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import AutoFixHighIcon from "@mui/icons-material/AutoFixHigh";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import ArticleIcon from "@mui/icons-material/Article";
import ExploreIcon from "@mui/icons-material/Explore";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import { useStores } from "../stores/StoreProvider";
import BranchSelector from "./BranchSelector";
import { UserRole } from "../types";
import LanguageSelector from "./LanguageSelector";
import UiLanguageMenuItem from "./UiLanguageMenuItem";
import SupportDialog from "./SupportDialog";
import { translate } from "../locale/index.js";
const Header = observer(() => {
  const { authStore, uiStore, projectStore } = useStores();
  const { currentUser, logout } = authStore;
  const { selectedProject, deselectProject, uncommittedChangesCount, currentUserRole, selectProject, switchBranch, selectTerm, canCommit, isCurrentBranchLocked } = projectStore;
  const canManageProject = currentUserRole === UserRole.Admin || currentUserRole === UserRole.Editor;
  const isAdmin = currentUserRole === UserRole.Admin;
  const t = (key) => translate(uiStore.uiLanguage, key);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [userMenuAnchorEl, setUserMenuAnchorEl] = useState(null);
  const [notificationMenuAnchorEl, setNotificationMenuAnchorEl] = useState(null);
  const [copiedProjectId, setCopiedProjectId] = useState(false);
  const [supportDialogOpen, setSupportDialogOpen] = useState(false);
  const isUserMenuOpen = Boolean(userMenuAnchorEl);
  const isNotificationMenuOpen = Boolean(notificationMenuAnchorEl);
  const closeUserMenu = () => setUserMenuAnchorEl(null);
  const handleNotificationMenuOpen = (anchor) => {
    if (anchor) {
      setNotificationMenuAnchorEl(anchor);
      uiStore.fetchNotifications();
    }
  };
  const handleNotificationMenuClose = () => setNotificationMenuAnchorEl(null);
  const handleNotificationClick = async (notification) => {
    if (projectStore.selectedProjectId !== notification.projectId) {
      selectProject(notification.projectId);
    }
    const switched = await switchBranch(notification.branchName);
    if (switched === false) return;
    selectTerm(notification.termId);
    uiStore.markNotificationsAsRead([notification.id]);
    handleNotificationMenuClose();
  };
  const handleCopyProjectId = () => {
    if (!selectedProject) return;
    navigator.clipboard.writeText(selectedProject.id);
    setCopiedProjectId(true);
    setTimeout(() => setCopiedProjectId(false), 2e3);
  };
  const handleGoHome = () => {
    if (projectStore.selectedProject) projectStore.deselectProject();
    uiStore.setView("app");
  };
  const projectCtx = selectedProject && uiStore.view !== "profile";
  const userMenuAction = (fn) => () => {
    fn();
    closeUserMenu();
  };
  return /* @__PURE__ */ jsx(AppBar, { position: "static", elevation: 1, color: "primary", children: /* @__PURE__ */ jsxs(Toolbar, { children: [
    projectCtx ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Tooltip, { title: t("nav.back"), children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: deselectProject, edge: "start", sx: { mr: 1 }, children: /* @__PURE__ */ jsx(ArrowBackIcon, {}) }) }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h1", noWrap: true, sx: { fontWeight: "bold" }, children: selectedProject.name }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 0.5, bgcolor: "rgba(255,255,255,0.15)", px: 1, py: "2px", borderRadius: 1 }, children: [
          /* @__PURE__ */ jsx(Typography, { variant: "caption", component: "span", sx: { fontFamily: "monospace", color: "common.white", opacity: 0.8 }, children: selectedProject.id }),
          /* @__PURE__ */ jsx(Tooltip, { title: copiedProjectId ? "Copied!" : "Copy Project ID", children: /* @__PURE__ */ jsx(IconButton, { size: "small", color: "inherit", onClick: handleCopyProjectId, sx: { p: "2px" }, children: copiedProjectId ? /* @__PURE__ */ jsx(CheckIcon, { sx: { fontSize: "1rem", color: "success.light" } }) : /* @__PURE__ */ jsx(ContentCopyIcon, { sx: { fontSize: "1rem", opacity: 0.7 } }) }) })
        ] })
      ] }),
      /* @__PURE__ */ jsx(Box, { sx: { ml: 2, borderLeft: 1, borderColor: "rgba(255,255,255,0.12)", pl: 2 }, children: /* @__PURE__ */ jsx(BranchSelector, {}) })
    ] }) : /* @__PURE__ */ jsxs(Button, { color: "inherit", onClick: handleGoHome, sx: { p: 1, textTransform: "none", borderRadius: 2 }, children: [
      /* @__PURE__ */ jsx(TranslateIcon, { sx: { mr: 2, fontSize: 32 } }),
      /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h1", sx: { fontWeight: "bold" }, children: "TnT" })
    ] }),
    /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1 } }),
    projectCtx && uncommittedChangesCount > 0 && /* @__PURE__ */ jsx(Tooltip, { title: !canCommit ? "You do not have permission to commit" : isCurrentBranchLocked ? "This branch is protected" : "", children: /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsxs(
      Button,
      {
        color: "secondary",
        variant: "contained",
        size: "small",
        startIcon: isMobile ? null : /* @__PURE__ */ jsx(SaveIcon, {}),
        onClick: uiStore.openCommitDialog,
        disabled: isCurrentBranchLocked || !canCommit,
        sx: { color: "common.white", mr: 1, ...isMobile && { minWidth: "auto", px: 1 } },
        children: [
          isMobile ? /* @__PURE__ */ jsx(SaveIcon, {}) : t("action.commit"),
          "\xA0(",
          uncommittedChangesCount,
          ")"
        ]
      }
    ) }) }),
    currentUser && /* @__PURE__ */ jsxs(Fragment, { children: [
      !isMobile && /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("explore"), sx: { textTransform: "none", mr: 1, fontWeight: "bold" }, children: t("nav.explore") }),
      !isMobile && /* @__PURE__ */ jsx(Tooltip, { title: t("menu.notifications"), children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: (e) => handleNotificationMenuOpen(e.currentTarget), sx: { width: 40, height: 40 }, children: uiStore.isFetchingNotifications ? /* @__PURE__ */ jsx(CircularProgress, { size: 24, color: "inherit" }) : /* @__PURE__ */ jsx(Badge, { badgeContent: uiStore.unreadNotificationCount, color: "error", children: /* @__PURE__ */ jsx(NotificationsIcon, {}) }) }) }),
      /* @__PURE__ */ jsx(Tooltip, { title: t("menu.account"), children: /* @__PURE__ */ jsx(
        Button,
        {
          color: "inherit",
          onClick: (e) => setUserMenuAnchorEl(e.currentTarget),
          startIcon: /* @__PURE__ */ jsx(Avatar, { sx: { bgcolor: "secondary.main", width: 32, height: 32, fontSize: "0.875rem" }, children: currentUser.avatarInitials }),
          endIcon: /* @__PURE__ */ jsx(ArrowDropDownIcon, {}),
          sx: { textTransform: "none", ml: 1, fontWeight: "bold" },
          children: /* @__PURE__ */ jsx(Box, { component: "span", sx: { display: { xs: "none", sm: "inline" }, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }, children: currentUser.name })
        }
      ) }),
      /* @__PURE__ */ jsxs(
        Menu,
        {
          anchorEl: notificationMenuAnchorEl,
          open: isNotificationMenuOpen,
          onClose: handleNotificationMenuClose,
          PaperProps: { style: { width: 380, maxHeight: 400 } },
          sx: { mt: 1 },
          children: [
            /* @__PURE__ */ jsxs(Box, { sx: { px: 2, py: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
              /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", children: t("menu.notifications") }),
              uiStore.unreadNotificationCount > 0 && /* @__PURE__ */ jsx(Button, { size: "small", onClick: () => uiStore.markNotificationsAsRead(uiStore.notifications.map((n) => n.id)), children: "Mark all as read" })
            ] }),
            /* @__PURE__ */ jsx(Divider, {}),
            uiStore.notifications.length === 0 ? /* @__PURE__ */ jsx(MenuItem, { disabled: true, children: /* @__PURE__ */ jsx(ListItemText, { primary: "No new notifications" }) }) : uiStore.notifications.map((notification) => /* @__PURE__ */ jsx(MenuItem, { onClick: () => handleNotificationClick(notification), selected: !notification.read, children: /* @__PURE__ */ jsx(
              ListItemText,
              {
                primary: `${notification.comment.author.name} mentioned you`,
                secondary: `On term: "${projectStore.projects.find((p) => p.id === notification.projectId)?.branches.flatMap((b) => b.workingTerms).find((tm) => tm.id === notification.termId)?.text || "a term"}"`,
                primaryTypographyProps: { fontWeight: !notification.read ? "bold" : "normal" }
              }
            ) }, notification.id))
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        Menu,
        {
          id: "user-menu",
          anchorEl: userMenuAnchorEl,
          open: isUserMenuOpen,
          onClose: closeUserMenu,
          anchorOrigin: { vertical: "bottom", horizontal: "right" },
          transformOrigin: { vertical: "top", horizontal: "right" },
          sx: { mt: 1 },
          children: [
            /* @__PURE__ */ jsxs(MenuItem, { disabled: true, sx: { "&.Mui-disabled": { opacity: 1 }, flexDirection: "column", alignItems: "flex-start" }, children: [
              /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", children: currentUser.name }),
              /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", children: currentUser.email })
            ] }),
            /* @__PURE__ */ jsx(MenuItem, { onClick: userMenuAction(() => uiStore.setView("profile")), children: t("menu.profile") }),
            projectCtx && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(Divider, {}),
              /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(uiStore.openApiSpecModal), children: [
                /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(CodeIcon, { fontSize: "small" }) }),
                /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.apiSpec") })
              ] }),
              canManageProject && /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(uiStore.openImportExportDialog), children: [
                /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(ImportExportIcon, { fontSize: "small" }) }),
                /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.importExport") })
              ] }),
              isAdmin && /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(LanguageSelector, { asMenuItem: true, onMenuAction: closeUserMenu }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(uiStore.openBranchManager), children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(AccountTreeIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.manageBranches") })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(uiStore.openApiKeysManager), children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(VpnKeyIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.apiKeys") })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(uiStore.openAiActionsDialog), children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(AutoFixHighIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.aiActions") })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(uiStore.openTeamManager), children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(PeopleIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.manageTeam") })
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx(Divider, {}),
            /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(() => uiStore.setView("docs")), children: [
              /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(ArticleIcon, { fontSize: "small" }) }),
              /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.apiDocs") })
            ] }),
            /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(() => uiStore.setView("explore")), children: [
              /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(ExploreIcon, { fontSize: "small" }) }),
              /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.exploreProjects") })
            ] }),
            /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(() => setSupportDialogOpen(true)), children: [
              /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(SupportAgentIcon, { fontSize: "small" }) }),
              /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.support") })
            ] }),
            /* @__PURE__ */ jsx(UiLanguageMenuItem, { onSelect: closeUserMenu }),
            /* @__PURE__ */ jsxs(MenuItem, { onClick: userMenuAction(() => uiStore.toggleTheme()), children: [
              /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(Brightness4Icon, { fontSize: "small" }) }),
              /* @__PURE__ */ jsx(ListItemText, { primary: uiStore.theme === "light" ? t("menu.darkMode") : t("menu.lightMode") })
            ] }),
            isMobile && /* @__PURE__ */ jsxs(MenuItem, { onClick: () => {
              handleNotificationMenuOpen(userMenuAnchorEl);
              closeUserMenu();
            }, children: [
              /* @__PURE__ */ jsx(ListItemIcon, { children: uiStore.isFetchingNotifications ? /* @__PURE__ */ jsx(CircularProgress, { size: 20 }) : /* @__PURE__ */ jsx(Badge, { badgeContent: uiStore.unreadNotificationCount, color: "error", children: /* @__PURE__ */ jsx(NotificationsIcon, { fontSize: "small" }) }) }),
              /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.notifications") })
            ] }),
            /* @__PURE__ */ jsx(Divider, {}),
            /* @__PURE__ */ jsx(MenuItem, { onClick: userMenuAction(logout), children: t("common.logout") })
          ]
        }
      ),
      /* @__PURE__ */ jsx(SupportDialog, { open: supportDialogOpen, onClose: () => setSupportDialogOpen(false) })
    ] })
  ] }) });
});
var Header_src_default = Header;
export {
  Header_src_default as default
};
