import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { AppBar, Toolbar, Typography, IconButton, Button, Avatar, Box, Tooltip, Menu, MenuItem, ListItemIcon, ListItemText, Badge, Divider, useMediaQuery, CircularProgress, Paper, Chip } from "@mui/material";
import TranslateIcon from "@mui/icons-material/Translate";
import CodeIcon from "@mui/icons-material/Code";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import MoreVertIcon from "@mui/icons-material/MoreVert";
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
import { useStores } from "../stores/StoreProvider";
import BranchSelector from "./BranchSelector";
import { UserRole } from "../types";
import LanguageSelector from "./LanguageSelector";
import UiLanguageMenuItem from "./UiLanguageMenuItem";
import { translate } from "../locale/index.js";
const Header = observer(() => {
  const { authStore, uiStore, projectStore } = useStores();
  const { currentUser, logout } = authStore;
  const { selectedProject, deselectProject, uncommittedChangesCount, currentUserRole, selectProject, switchBranch, selectTerm, canCommit, isCurrentBranchLocked } = projectStore;
  const canManageProject = currentUserRole === UserRole.Admin || currentUserRole === UserRole.Editor;
  const t = (key) => translate(uiStore.uiLanguage, key);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [adminMenuAnchorEl, setAdminMenuAnchorEl] = React.useState(null);
  const [notificationMenuAnchorEl, setNotificationMenuAnchorEl] = React.useState(null);
  const [copiedProjectId, setCopiedProjectId] = useState(false);
  const open = Boolean(anchorEl);
  const isAdminMenuOpen = Boolean(adminMenuAnchorEl);
  const isNotificationMenuOpen = Boolean(notificationMenuAnchorEl);
  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => setAnchorEl(null);
  const handleAdminMenuClick = (event) => setAdminMenuAnchorEl(event.currentTarget);
  const handleAdminMenuClose = () => setAdminMenuAnchorEl(null);
  const handleNotificationMenuOpen = (anchor) => {
    if (anchor) {
      setNotificationMenuAnchorEl(anchor);
      uiStore.fetchNotifications();
    }
  };
  const handleNotificationMenuClose = () => setNotificationMenuAnchorEl(null);
  const handleProfile = () => {
    uiStore.setView("profile");
    handleClose();
  };
  const handleLogout = () => {
    logout();
    handleClose();
  };
  const handleGoHome = () => {
    if (projectStore.selectedProject) {
      projectStore.deselectProject();
    }
    uiStore.setView("app");
  };
  const createMenuAction = (handler) => () => {
    handler();
    handleAdminMenuClose();
  };
  const handleManageTeam = createMenuAction(uiStore.openTeamManager);
  const handleManageBranches = createMenuAction(uiStore.openBranchManager);
  const handleImportExportClick = createMenuAction(uiStore.openImportExportDialog);
  const handleApiSpecClick = createMenuAction(uiStore.openApiSpecModal);
  const handleApiKeysClick = createMenuAction(uiStore.openApiKeysManager);
  const handleMobileNotificationsClick = () => {
    handleAdminMenuClose();
    handleNotificationMenuOpen(adminMenuAnchorEl);
  };
  const handleNotificationClick = async (notification) => {
    if (selectedProjectId !== notification.projectId) {
      selectProject(notification.projectId);
    }
    const switched = await switchBranch(notification.branchName);
    if (switched === false) return;
    selectTerm(notification.termId);
    uiStore.markNotificationsAsRead([notification.id]);
    handleNotificationMenuClose();
  };
  const handleCopyProjectId = () => {
    if (!projectStore.selectedProject) return;
    navigator.clipboard.writeText(projectStore.selectedProject.id);
    setCopiedProjectId(true);
    setTimeout(() => setCopiedProjectId(false), 2e3);
  };
  const { selectedProjectId } = projectStore;
  return /* @__PURE__ */ jsx(AppBar, { position: "static", elevation: 1, color: "primary", children: /* @__PURE__ */ jsxs(Toolbar, { children: [
    selectedProject && uiStore.view !== "profile" ? /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(Tooltip, { title: "Back to Projects", children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: deselectProject, edge: "start", sx: { mr: 1 }, children: /* @__PURE__ */ jsx(ArrowBackIcon, {}) }) }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1.5, minWidth: 0 }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h1", noWrap: true, sx: { fontWeight: "bold" }, children: selectedProject.name }),
        /* @__PURE__ */ jsxs(
          Paper,
          {
            elevation: 0,
            sx: {
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              bgcolor: "rgba(255,255,255,0.15)",
              p: "2px 8px",
              borderRadius: 1
            },
            children: [
              /* @__PURE__ */ jsx(
                Typography,
                {
                  variant: "caption",
                  component: "span",
                  sx: { fontFamily: "monospace", color: "common.white", opacity: 0.8 },
                  children: selectedProject.id
                }
              ),
              /* @__PURE__ */ jsx(Tooltip, { title: copiedProjectId ? "Copied!" : "Copy Project ID", children: /* @__PURE__ */ jsx(
                IconButton,
                {
                  size: "small",
                  color: "inherit",
                  onClick: handleCopyProjectId,
                  sx: { p: "2px" },
                  children: copiedProjectId ? /* @__PURE__ */ jsx(CheckIcon, { sx: { fontSize: "1rem", color: "success.light" } }) : /* @__PURE__ */ jsx(ContentCopyIcon, { sx: { fontSize: "1rem", opacity: 0.7 } })
                }
              ) })
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsx(Box, { sx: { ml: 2, borderLeft: 1, borderColor: "rgba(255, 255, 255, 0.12)", pl: 2 }, children: /* @__PURE__ */ jsx(BranchSelector, {}) })
    ] }) : /* @__PURE__ */ jsxs(Button, { color: "inherit", onClick: handleGoHome, sx: { p: 1, textTransform: "none", borderRadius: 2 }, children: [
      /* @__PURE__ */ jsx(TranslateIcon, { sx: { mr: 2, fontSize: 32 } }),
      /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h1", sx: { fontWeight: "bold" }, children: "TnT" })
    ] }),
    /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1 } }),
    selectedProject && uiStore.view !== "profile" && /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
      uncommittedChangesCount > 0 && /* @__PURE__ */ jsx(Tooltip, { title: !canCommit ? "You do not have permission to commit" : isCurrentBranchLocked ? "This branch is protected" : "", children: /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsxs(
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
            isMobile ? /* @__PURE__ */ jsx(SaveIcon, {}) : "Commit",
            isMobile ? /* @__PURE__ */ jsxs(Box, { component: "span", sx: { ml: 0.5 }, children: [
              "(",
              uncommittedChangesCount,
              ")"
            ] }) : ` (${uncommittedChangesCount})`
          ]
        }
      ) }) }),
      isMobile ? /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Tooltip, { title: "More Actions", children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: handleAdminMenuClick, children: /* @__PURE__ */ jsx(MoreVertIcon, {}) }) }),
        /* @__PURE__ */ jsxs(
          Menu,
          {
            id: "admin-controls-menu",
            anchorEl: adminMenuAnchorEl,
            open: isAdminMenuOpen,
            onClose: handleAdminMenuClose,
            children: [
              /* @__PURE__ */ jsxs(MenuItem, { onClick: handleApiSpecClick, children: [
                /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(CodeIcon, { fontSize: "small" }) }),
                /* @__PURE__ */ jsx(ListItemText, { children: "API Spec" })
              ] }),
              currentUser && /* @__PURE__ */ jsxs(MenuItem, { onClick: handleMobileNotificationsClick, children: [
                /* @__PURE__ */ jsx(ListItemIcon, { children: uiStore.isFetchingNotifications ? /* @__PURE__ */ jsx(CircularProgress, { size: 20 }) : /* @__PURE__ */ jsx(Badge, { badgeContent: uiStore.unreadNotificationCount, color: "error", children: /* @__PURE__ */ jsx(NotificationsIcon, { fontSize: "small" }) }) }),
                /* @__PURE__ */ jsx(ListItemText, { children: "Notifications" })
              ] }),
              /* @__PURE__ */ jsx(Divider, {}),
              canManageProject && /* @__PURE__ */ jsxs(MenuItem, { onClick: handleImportExportClick, children: [
                /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(ImportExportIcon, { fontSize: "small" }) }),
                /* @__PURE__ */ jsx(ListItemText, { children: "Import / Export" })
              ] }),
              currentUserRole === UserRole.Admin && /* @__PURE__ */ jsxs(Box, { children: [
                /* @__PURE__ */ jsx(Divider, {}),
                /* @__PURE__ */ jsx(LanguageSelector, { asMenuItem: true, onMenuAction: handleAdminMenuClose }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: handleManageBranches, children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(AccountTreeIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { children: "Manage Branches" })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: handleApiKeysClick, children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(VpnKeyIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { children: "API Keys" })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: createMenuAction(uiStore.openAiActionsDialog), children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(AutoFixHighIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { children: "AI Actions" })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: handleManageTeam, children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(PeopleIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { children: "Manage Team" })
                ] })
              ] })
            ]
          }
        )
      ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Tooltip, { title: "View API Spec", children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: uiStore.openApiSpecModal, children: /* @__PURE__ */ jsx(CodeIcon, {}) }) }),
        canManageProject && /* @__PURE__ */ jsx(Tooltip, { title: "Import / Export Data", children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: uiStore.openImportExportDialog, children: /* @__PURE__ */ jsx(ImportExportIcon, {}) }) }),
        currentUserRole === UserRole.Admin && /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsx(Tooltip, { title: "Admin Controls", children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: handleAdminMenuClick, children: /* @__PURE__ */ jsx(MoreVertIcon, {}) }) }),
          /* @__PURE__ */ jsxs(
            Menu,
            {
              id: "admin-controls-menu",
              anchorEl: adminMenuAnchorEl,
              open: isAdminMenuOpen,
              onClose: handleAdminMenuClose,
              anchorOrigin: { vertical: "bottom", horizontal: "right" },
              transformOrigin: { vertical: "top", horizontal: "right" },
              sx: { mt: 1 },
              children: [
                /* @__PURE__ */ jsx(LanguageSelector, { asMenuItem: true, onMenuAction: handleAdminMenuClose }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: handleManageBranches, children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(AccountTreeIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { children: "Manage Branches" })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: handleApiKeysClick, children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(VpnKeyIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { children: "API Keys" })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: createMenuAction(uiStore.openAiActionsDialog), children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(AutoFixHighIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { children: "AI Actions" })
                ] }),
                /* @__PURE__ */ jsxs(MenuItem, { onClick: handleManageTeam, children: [
                  /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(PeopleIcon, { fontSize: "small" }) }),
                  /* @__PURE__ */ jsx(ListItemText, { children: "Manage Team" })
                ] })
              ]
            }
          )
        ] })
      ] })
    ] }),
    currentUser && /* @__PURE__ */ jsxs(Fragment, { children: [
      !isMobile && /* @__PURE__ */ jsx(Button, { color: "inherit", onClick: () => uiStore.setView("explore"), sx: { textTransform: "none", mr: 1, fontWeight: "bold" }, children: t("nav.explore") }),
      !isMobile && /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", mr: 2, ml: 2 }, children: [
        /* @__PURE__ */ jsx(
          Chip,
          {
            label: t("nav.free"),
            size: "small",
            sx: {
              bgcolor: "rgba(255, 255, 255, 0.15)",
              color: "common.white",
              fontWeight: "bold",
              mr: 1
            }
          }
        ),
        /* @__PURE__ */ jsx(Tooltip, { title: "Coming soon", children: /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx(
          Button,
          {
            size: "small",
            variant: "outlined",
            disabled: true,
            sx: {
              color: "rgba(255, 255, 255, 0.5) !important",
              borderColor: "rgba(255, 255, 255, 0.3) !important",
              textTransform: "none"
            },
            children: t("nav.upgrade")
          }
        ) }) })
      ] }),
      /* @__PURE__ */ jsx(Tooltip, { title: uiStore.theme === "light" ? "Dark mode" : "Light mode", children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: () => uiStore.toggleTheme(), sx: { width: 40, height: 40 }, children: /* @__PURE__ */ jsx(Brightness4Icon, {}) }) }),
      !isMobile && /* @__PURE__ */ jsx(Tooltip, { title: "Notifications", children: /* @__PURE__ */ jsx(IconButton, { color: "inherit", onClick: (e) => handleNotificationMenuOpen(e.currentTarget), sx: { width: 40, height: 40 }, children: uiStore.isFetchingNotifications ? /* @__PURE__ */ jsx(CircularProgress, { size: 24, color: "inherit" }) : /* @__PURE__ */ jsx(Badge, { badgeContent: uiStore.unreadNotificationCount, color: "error", children: /* @__PURE__ */ jsx(NotificationsIcon, {}) }) }) }),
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
              /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", children: "Notifications" }),
              uiStore.unreadNotificationCount > 0 && /* @__PURE__ */ jsx(Button, { size: "small", onClick: () => uiStore.markNotificationsAsRead(uiStore.notifications.map((n) => n.id)), children: "Mark all as read" })
            ] }),
            /* @__PURE__ */ jsx(Divider, {}),
            uiStore.notifications.length === 0 ? /* @__PURE__ */ jsx(MenuItem, { disabled: true, children: /* @__PURE__ */ jsx(ListItemText, { primary: "No new notifications" }) }) : uiStore.notifications.map((notification) => /* @__PURE__ */ jsx(MenuItem, { onClick: () => handleNotificationClick(notification), selected: !notification.read, children: /* @__PURE__ */ jsx(
              ListItemText,
              {
                primary: `${notification.comment.author.name} mentioned you`,
                secondary: `On term: "${projectStore.projects.find((p) => p.id === notification.projectId)?.branches.flatMap((b) => b.workingTerms).find((t) => t.id === notification.termId)?.text || "a term"}"`,
                primaryTypographyProps: { fontWeight: !notification.read ? "bold" : "normal" }
              }
            ) }, notification.id))
          ]
        }
      ),
      /* @__PURE__ */ jsx(Tooltip, { title: "Account settings", children: /* @__PURE__ */ jsx(IconButton, { onClick: handleMenu, sx: { p: 0, ml: 1.5 }, children: /* @__PURE__ */ jsx(Avatar, { sx: { bgcolor: "secondary.main", width: 32, height: 32, fontSize: "0.875rem" }, children: currentUser.avatarInitials }) }) }),
      /* @__PURE__ */ jsxs(
        Menu,
        {
          id: "menu-appbar",
          anchorEl,
          anchorOrigin: {
            vertical: "bottom",
            horizontal: "right"
          },
          keepMounted: true,
          transformOrigin: {
            vertical: "top",
            horizontal: "right"
          },
          open,
          onClose: handleClose,
          sx: { mt: 1 },
          children: [
            /* @__PURE__ */ jsx(MenuItem, { onClick: handleProfile, children: t("menu.profile") }),
            /* @__PURE__ */ jsx(UiLanguageMenuItem, { onSelect: handleClose }),
            /* @__PURE__ */ jsxs(MenuItem, { onClick: () => { handleClose(); uiStore.setView("docs"); }, children: [
              /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(ArticleIcon, { fontSize: "small" }) }),
              /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.apiDocs") })
            ] }),
            /* @__PURE__ */ jsxs(MenuItem, { onClick: () => { handleClose(); uiStore.setView("explore"); }, children: [
              /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(ExploreIcon, { fontSize: "small" }) }),
              /* @__PURE__ */ jsx(ListItemText, { primary: t("menu.exploreProjects") })
            ] }),
            /* @__PURE__ */ jsx(MenuItem, { onClick: handleLogout, children: t("common.logout") })
          ]
        }
      )
    ] })
  ] }) });
});
var Header_default = Header;
export {
  Header_default as default
};
