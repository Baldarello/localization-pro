import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { observer } from "mobx-react-lite";
import {
  Paper,
  Box,
  Typography,
  TextField,
  Button,
  Avatar,
  Divider,
  Switch,
  FormControlLabel,
  InputAdornment,
  IconButton,
  List,
  ListItem,
  ListItemText
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import LockIcon from "@mui/icons-material/Lock";
import PaletteIcon from "@mui/icons-material/Palette";
import NotificationsIcon from "@mui/icons-material/Notifications";
import ShareIcon from "@mui/icons-material/Share";
import SaveIcon from "@mui/icons-material/Save";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import SecurityIcon from "@mui/icons-material/Security";
import { useStores } from "../stores/StoreProvider";
import { translate } from "../locale/index.js";
import ThemeSelector from "./ThemeSelector";
import TwoFactorDialog from "./TwoFactorDialog";
const ProfilePage = observer(() => {
  const { authStore, uiStore, apiClient } = useStores();
  const { currentUser, updateCurrentUserName, changePassword, updateUserSettings } = authStore;
  const [isEditingName, setIsEditingName] = useState(false);
  const [twofaOpen, setTwofaOpen] = useState(false);
  const [twofaEnabled, setTwofaEnabled] = useState(Boolean(currentUser?.twoFactorEnabled));
  const [name, setName] = useState(currentUser?.name || "");
  const [passwordData, setPasswordData] = useState({
    current: "",
    newPass: "",
    confirmPass: ""
  });
  const [referrals, setReferrals] = useState(null);
  useEffect(() => {
    setName(currentUser?.name || "");
  }, [currentUser]);
  useEffect(() => {
    if (currentUser) apiClient.getMyReferrals().then(setReferrals).catch(() => {});
  }, [currentUser, apiClient]);
  if (!currentUser) {
    return null;
  }
  const referralCode = referrals?.code || currentUser.referralCode || "";
  const registerLink = `${window.location.origin}/register?ref=${referralCode}`;
  const copyText = (t) => {
    navigator.clipboard?.writeText(t);
    uiStore.showAlert("Link copied to clipboard.", "success");
  };
  const handleNameSave = async () => {
    if (name.trim() && name.trim() !== currentUser.name) {
      await updateCurrentUserName(name.trim());
    }
    setIsEditingName(false);
  };
  const handleNameCancel = () => {
    setName(currentUser.name);
    setIsEditingName(false);
  };
  const handlePasswordInputChange = (e) => {
    const { name: name2, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name2]: value }));
  };
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPass !== passwordData.confirmPass) {
      uiStore.showAlert("New passwords do not match.", "error");
      return;
    }
    if (passwordData.newPass.length < 6) {
      uiStore.showAlert("New password must be at least 6 characters long.", "warning");
      return;
    }
    const success = await changePassword(passwordData.current, passwordData.newPass);
    if (success) {
      setPasswordData({ current: "", newPass: "", confirmPass: "" });
    }
  };
  const handleSettingsChange = (key, value) => {
    if (!currentUser || !currentUser.settings) return;
    updateUserSettings({
      ...currentUser.settings,
      [key]: value
    });
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h4", sx: { fontWeight: "bold" }, children: "My Profile" }),
      /* @__PURE__ */ jsx(Button, { variant: "outlined", startIcon: /* @__PURE__ */ jsx(SupportAgentIcon, {}), onClick: () => uiStore.setView("support"), children: translate(uiStore.uiLanguage, "menu.support") })
    ] }),
    /* @__PURE__ */ jsxs(Paper, { sx: { p: 3, mb: 4 }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", mb: 1 }, children: [
        /* @__PURE__ */ jsx(SecurityIcon, { color: "primary", sx: { mr: 1.5 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", children: translate(uiStore.uiLanguage, "2fa.title") }),
        /* @__PURE__ */ jsx(Button, { variant: "outlined", size: "small", sx: { ml: "auto" }, onClick: () => setTwofaOpen(true), children: twofaEnabled ? translate(uiStore.uiLanguage, "2fa.manage") : translate(uiStore.uiLanguage, "2fa.enable") })
      ] }),
      /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", children: twofaEnabled ? translate(uiStore.uiLanguage, "2fa.enabled") : translate(uiStore.uiLanguage, "2fa.disabledHint") })
    ] }),
    /* @__PURE__ */ jsx(TwoFactorDialog, { open: twofaOpen, onClose: () => setTwofaOpen(false), onChanged: () => apiClient.get2faStatus().then((s) => setTwofaEnabled(Boolean(s.enabled))).catch(() => {}) }),
    /* @__PURE__ */ jsxs(Paper, { sx: { p: 3, mb: 4 }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", mb: 3 }, children: [
        /* @__PURE__ */ jsx(PersonIcon, { color: "primary", sx: { mr: 1.5 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", children: "Personal Information" })
      ] }),
      /* @__PURE__ */ jsx(Divider, { sx: { mb: 3 } }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 3, mb: 3 }, children: [
        /* @__PURE__ */ jsx(Avatar, { sx: { width: 80, height: 80, fontSize: "2.5rem", bgcolor: "primary.main" }, children: currentUser.avatarInitials }),
        /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1 }, children: /* @__PURE__ */ jsx(
          TextField,
          {
            label: "Email Address",
            value: currentUser.email,
            fullWidth: true,
            disabled: true,
            variant: "filled"
          }
        ) })
      ] }),
      /* @__PURE__ */ jsx(
        TextField,
        {
          label: "Full Name",
          value: name,
          onChange: (e) => setName(e.target.value),
          fullWidth: true,
          disabled: !isEditingName,
          variant: "outlined",
          InputProps: {
            endAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "end", children: isEditingName ? /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx(IconButton, { onClick: handleNameSave, edge: "end", color: "primary", children: /* @__PURE__ */ jsx(SaveIcon, {}) }),
              /* @__PURE__ */ jsx(IconButton, { onClick: handleNameCancel, edge: "end", children: /* @__PURE__ */ jsx(CloseIcon, {}) })
            ] }) : /* @__PURE__ */ jsx(IconButton, { onClick: () => setIsEditingName(true), edge: "end", children: /* @__PURE__ */ jsx(EditIcon, {}) }) })
          }
        }
      )
    ] }),
    /* @__PURE__ */ jsxs(Paper, { sx: { p: 3, mb: 4 }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", mb: 3 }, children: [
        /* @__PURE__ */ jsx(LockIcon, { color: "primary", sx: { mr: 1.5 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", children: "Security" })
      ] }),
      /* @__PURE__ */ jsx(Divider, { sx: { mb: 3 } }),
      /* @__PURE__ */ jsxs(Box, { component: "form", onSubmit: handlePasswordSubmit, sx: { display: "flex", flexDirection: "column", gap: 2 }, children: [
        /* @__PURE__ */ jsx(
          TextField,
          {
            label: "Current Password",
            name: "current",
            type: "password",
            value: passwordData.current,
            onChange: handlePasswordInputChange,
            fullWidth: true,
            required: true
          }
        ),
        /* @__PURE__ */ jsx(
          TextField,
          {
            label: "New Password",
            name: "newPass",
            type: "password",
            value: passwordData.newPass,
            onChange: handlePasswordInputChange,
            fullWidth: true,
            required: true
          }
        ),
        /* @__PURE__ */ jsx(
          TextField,
          {
            label: "Confirm New Password",
            name: "confirmPass",
            type: "password",
            value: passwordData.confirmPass,
            onChange: handlePasswordInputChange,
            fullWidth: true,
            required: true
          }
        ),
        /* @__PURE__ */ jsx(Button, { type: "submit", variant: "contained", sx: { mt: 1, alignSelf: "flex-start" }, children: "Change Password" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Paper, { sx: { p: 3, mb: 4 }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", mb: 3 }, children: [
        /* @__PURE__ */ jsx(NotificationsIcon, { color: "primary", sx: { mr: 1.5 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", children: "Email Notifications" })
      ] }),
      /* @__PURE__ */ jsx(Divider, { sx: { mb: 3 } }),
      /* @__PURE__ */ jsx(
        FormControlLabel,
        {
          control: /* @__PURE__ */ jsx(
            Switch,
            {
              checked: currentUser.settings?.commitNotifications ?? true,
              onChange: (e) => handleSettingsChange("commitNotifications", e.target.checked)
            }
          ),
          label: "Receive email notifications for new commits on projects"
        }
      ),
      /* @__PURE__ */ jsx(
        FormControlLabel,
        {
          control: /* @__PURE__ */ jsx(
            Switch,
            {
              checked: currentUser.settings?.mentionNotifications ?? true,
              onChange: (e) => handleSettingsChange("mentionNotifications", e.target.checked)
            }
          ),
          label: "Receive an email when someone @mentions you in a comment"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs(Paper, { sx: { p: 3 }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", mb: 3 }, children: [
        /* @__PURE__ */ jsx(PaletteIcon, { color: "primary", sx: { mr: 1.5 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", children: "Appearance" })
      ] }),
      /* @__PURE__ */ jsx(Divider, { sx: { mb: 3 } }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 2 }, children: [
        /* @__PURE__ */ jsxs(Box, { children: [
          /* @__PURE__ */ jsx(Typography, { gutterBottom: true, children: "Theme Color" }),
          /* @__PURE__ */ jsx(ThemeSelector, {})
        ] }),
        /* @__PURE__ */ jsx(
          FormControlLabel,
          {
            control: /* @__PURE__ */ jsx(
              Switch,
              {
                checked: uiStore.theme === "dark",
                onChange: uiStore.toggleTheme,
                color: "secondary"
              }
            ),
            label: "Dark Mode"
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Paper, { sx: { p: 3 }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", mb: 3 }, children: [
        /* @__PURE__ */ jsx(ShareIcon, { color: "primary", sx: { mr: 1.5 } }),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", children: "Invite friends (referral)" })
      ] }),
      /* @__PURE__ */ jsx(Divider, { sx: { mb: 3 } }),
      /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", sx: { mb: 2 }, children: "Share your link: anyone who signs up through it is counted as your referral. When premium plans arrive, rewards will be based on your referrals." }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }, children: [
        /* @__PURE__ */ jsx(Button, { variant: "outlined", size: "small", onClick: () => copyText(registerLink), children: "Copy sign-up link" }),
        /* @__PURE__ */ jsx(Button, { variant: "outlined", size: "small", onClick: () => copyText(`${window.location.origin}/explore`), children: "Copy Explore link" })
      ] }),
      /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { mb: 1 }, children: `Referral code: ${referralCode || "—"}` }),
      /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { mb: 1 }, children: `${referrals?.count ?? 0} people signed up via your link` }),
      (referrals?.referrals || []).length > 0 && /* @__PURE__ */ jsx(List, { dense: true, children: referrals.referrals.map((r, i) => /* @__PURE__ */ jsx(ListItem, { key: i, children: /* @__PURE__ */ jsx(ListItemText, { primary: r.email, secondary: r.referredAt ? new Date(r.referredAt).toLocaleString() : "" }) })) })
    ] })
  ] });
});
var ProfilePage_default = ProfilePage;
export {
  ProfilePage_default as default
};
