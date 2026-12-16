import { jsx, jsxs } from "react/jsx-runtime";
import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { UserRole } from "../types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  TextField,
  Select,
  MenuItem,
  Avatar,
  ListItemText,
  Tooltip,
  List,
  ListItem,
  Divider,
  Paper,
  Chip,
  FormControl,
  InputLabel,
  OutlinedInput,
  Checkbox,
  useMediaQuery,
  Alert
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PeopleIcon from "@mui/icons-material/People";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { useStores } from "../stores/StoreProvider";
const TeamManager = observer(() => {
  const { uiStore, projectStore, authStore } = useStores();
  const { isTeamManagerOpen, closeTeamManager } = uiStore;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [newMemberEmail, setNewMemberEmail] = useState("");
  const [newMemberRole, setNewMemberRole] = useState(UserRole.Translator);
  const [newMemberLanguages, setNewMemberLanguages] = useState([]);
  const project = projectStore.selectedProject;
  const [description, setDescription] = useState(project?.description || "");
  if (!project) return null;
  const teamMemberIds = Object.keys(project.team);
  const teamMembers = teamMemberIds.map((id) => projectStore.allUsers.find((u) => u.id === id)).filter((u) => !!u);
  const pendingInvitations = project.pendingInvitations || [];
  const displayList = [
    ...teamMembers.map((member) => ({ type: "member", key: member.id, data: member })),
    ...pendingInvitations.map((invitation) => ({ type: "invitation", key: `inv-${invitation.id}`, data: invitation }))
  ];
  const currentMemberCount = displayList.length;
  const isMemberLimitReached = authStore.isUsageLimitsEnforced && currentMemberCount >= authStore.memberLimit;
  const handleAdd = () => {
    projectStore.addMember(newMemberEmail, newMemberRole, newMemberLanguages);
    setNewMemberEmail("");
    setNewMemberRole(UserRole.Translator);
    setNewMemberLanguages([]);
  };
  const handleLanguageChange = (event) => {
    const { target: { value } } = event;
    setNewMemberLanguages(typeof value === "string" ? value.split(",") : value);
  };
  const handleRemoveLanguage = (userId, langCodeToRemove) => {
    const currentLangs = project.team[userId]?.languages || [];
    const newLangs = currentLangs.filter((code) => code !== langCodeToRemove);
    projectStore.updateMemberLanguages(userId, newLangs);
  };
  const handleAddLanguage = (userId, langCodeToAdd) => {
    if (!langCodeToAdd) return;
    const currentLangs = project.team[userId]?.languages || [];
    if (!currentLangs.includes(langCodeToAdd)) {
      const newLangs = [...currentLangs, langCodeToAdd];
      projectStore.updateMemberLanguages(userId, newLangs);
    }
  };
  return /* @__PURE__ */ jsxs(Dialog, { open: isTeamManagerOpen, onClose: closeTeamManager, fullWidth: true, maxWidth: "md", fullScreen: isMobile, children: [
    /* @__PURE__ */ jsxs(DialogTitle, { sx: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
        /* @__PURE__ */ jsx(PeopleIcon, {}),
        /* @__PURE__ */ jsxs(Typography, { variant: "h6", children: [
          'Manage Team for "',
          project.name,
          '"'
        ] })
      ] }),
      /* @__PURE__ */ jsx(IconButton, { onClick: closeTeamManager, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
    ] }),
    /* @__PURE__ */ jsxs(DialogContent, { dividers: true, sx: { p: 0, bgcolor: "action.hover" }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { px: 2, pt: 2, pb: 1, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "subtitle1", sx: { fontWeight: "bold" }, children: "Share & visibility" }),
        /* @__PURE__ */ jsxs(FormControl, { size: "small", sx: { minWidth: 220 }, children: [
          /* @__PURE__ */ jsx(InputLabel, { id: "visibility-select-label" }, "Visibility"),
          /* @__PURE__ */ jsxs(Select, {
            labelId: "visibility-select-label",
            label: "Visibility",
            value: project.visibility || "private",
            onChange: (e) => projectStore.updateVisibility(e.target.value),
            children: [
              /* @__PURE__ */ jsx(MenuItem, { value: "private", children: "Private — team only" }),
              /* @__PURE__ */ jsx(MenuItem, { value: "unlisted", children: "Unlisted — anyone with the link" }),
              /* @__PURE__ */ jsx(MenuItem, { value: "public", children: "Public — listed in Explore" })
            ]
          })
        ] }),
        (project.visibility && project.visibility !== "private") && /* @__PURE__ */ jsx(Button, {
          size: "small",
          variant: "outlined",
          startIcon: /* @__PURE__ */ jsx(ContentCopyIcon, {}),
          onClick: () => {
            const ref = authStore.currentUser?.referralCode;
            const link = `${window.location.origin}/contribute/${project.id}${ref ? `?ref=${ref}` : ""}`;
            navigator.clipboard?.writeText(link);
            uiStore.showAlert("Contribution link copied (includes your referral code).", "success");
          },
          children: "Copy contribution link"
        }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1, flex: "1 1 100%", minWidth: 0 }, children: [
          /* @__PURE__ */ jsx(TextField, {
            size: "small",
            fullWidth: true,
            multiline: true,
            maxRows: 3,
            label: "Public description",
            placeholder: "What is this project about? (visible in Explore and on the contribution page)",
            value: description,
            onChange: (e) => setDescription(e.target.value)
          }),
          /* @__PURE__ */ jsx(Button, { size: "small", variant: "contained", disabled: description === (project.description || ""), onClick: () => projectStore.updateDescription(description), children: "Save" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(Typography, { variant: "subtitle1", sx: { px: 2, pt: 2, pb: 1, fontWeight: "bold" }, children: [
        "Project Members (",
        displayList.length,
        ")"
      ] }),
      displayList.length > 0 ? /* @__PURE__ */ jsx(List, { disablePadding: true, children: displayList.map((item, index) => {
        const isInvitation = item.type === "invitation";
        const member = isInvitation ? null : item.data;
        const invitation = isInvitation ? item.data : null;
        const assignedLangs = member ? project.team[member.id]?.languages || [] : invitation?.languages || [];
        const unassignedLangs = member ? project.languages.filter((lang) => !assignedLangs.includes(lang.code)) : [];
        return /* @__PURE__ */ jsxs(React.Fragment, { children: [
          /* @__PURE__ */ jsx(ListItem, { sx: { p: 2, bgcolor: "background.paper", ...isInvitation && { opacity: 0.75, fontStyle: "italic" } }, children: /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexWrap: "wrap", alignItems: "center", mx: -1, width: "100%" }, children: [
            /* @__PURE__ */ jsx(Box, { sx: { p: 1, width: { xs: "100%", md: "25%" } }, children: /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 2 }, children: [
              /* @__PURE__ */ jsx(Avatar, { sx: { bgcolor: isInvitation ? "grey.500" : "secondary.main" }, children: isInvitation ? "?" : member?.avatarInitials }),
              /* @__PURE__ */ jsx(
                ListItemText,
                {
                  primary: isInvitation ? invitation?.email : member?.name,
                  secondary: isInvitation ? `Invited as ${invitation?.role}` : member?.email,
                  primaryTypographyProps: { noWrap: true },
                  secondaryTypographyProps: { noWrap: true },
                  sx: { minWidth: 0 }
                }
              )
            ] }) }),
            /* @__PURE__ */ jsx(Box, { sx: { p: 1, width: { xs: "50%", md: "16.67%" } }, children: isInvitation ? /* @__PURE__ */ jsx(Chip, { label: invitation?.role, variant: "outlined", sx: { textTransform: "capitalize" } }) : /* @__PURE__ */ jsxs(
              Select,
              {
                value: project.team[member.id]?.role || "",
                onChange: (e) => projectStore.updateMemberRole(member.id, e.target.value),
                size: "small",
                sx: { width: "100%" },
                children: [
                  /* @__PURE__ */ jsx(MenuItem, { value: UserRole.Translator, children: "Translator" }),
                  /* @__PURE__ */ jsx(MenuItem, { value: UserRole.Editor, children: "Editor" }),
                  /* @__PURE__ */ jsx(MenuItem, { value: UserRole.Admin, children: "Admin" })
                ]
              }
            ) }),
            /* @__PURE__ */ jsx(Box, { sx: { p: 1, width: { xs: "100%", md: "50%" } }, children: /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { p: 1, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1, minHeight: "40px", bgcolor: isInvitation ? "action.disabledBackground" : "transparent" }, children: [
              assignedLangs.length === 0 && /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", sx: { pl: 1 }, children: "No languages assigned" }),
              assignedLangs.map((langCode) => {
                const lang = project.languages.find((l) => l.code === langCode);
                return /* @__PURE__ */ jsx(
                  Chip,
                  {
                    label: lang?.name || langCode,
                    onDelete: !isInvitation ? () => handleRemoveLanguage(member.id, langCode) : void 0
                  },
                  langCode
                );
              }),
              !isInvitation && unassignedLangs.length > 0 && /* @__PURE__ */ jsx(FormControl, { size: "small", sx: { minWidth: 120, ml: "auto" }, children: /* @__PURE__ */ jsxs(
                Select,
                {
                  value: "",
                  onChange: (e) => handleAddLanguage(member.id, e.target.value),
                  displayEmpty: true,
                  size: "small",
                  sx: { "& .MuiSelect-select": { py: 0.5, px: 1 }, "& .MuiOutlinedInput-notchedOutline": { border: "none" } },
                  children: [
                    /* @__PURE__ */ jsx(MenuItem, { value: "", disabled: true, children: /* @__PURE__ */ jsx("em", { children: "Add Language" }) }),
                    unassignedLangs.map((lang) => /* @__PURE__ */ jsx(MenuItem, { value: lang.code, children: lang.name }, lang.code))
                  ]
                }
              ) })
            ] }) }),
            /* @__PURE__ */ jsx(Box, { sx: { p: 1, width: { xs: "50%", md: "8.33%" }, textAlign: "right" }, children: /* @__PURE__ */ jsx(Tooltip, { title: isInvitation ? "Revoke invitation" : "Remove member", children: /* @__PURE__ */ jsx(
              IconButton,
              {
                onClick: () => isInvitation ? projectStore.revokeInvitation(invitation.id) : projectStore.removeMember(member.id),
                "aria-label": isInvitation ? "Revoke invitation" : "Remove member",
                children: /* @__PURE__ */ jsx(DeleteIcon, { color: isInvitation ? "error" : "inherit" })
              }
            ) }) })
          ] }) }),
          index < displayList.length - 1 && /* @__PURE__ */ jsx(Divider, { component: "li" })
        ] }, item.key);
      }) }) : /* @__PURE__ */ jsx(Box, { sx: { p: 2, bgcolor: "background.paper" }, children: /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No members yet. Invite someone!" }) })
    ] }),
    /* @__PURE__ */ jsxs(Box, { sx: { p: 2, borderTop: 1, borderColor: "divider" }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "subtitle1", gutterBottom: true, children: "Invite New Member" }),
      isMemberLimitReached && /* @__PURE__ */ jsxs(Alert, { severity: "warning", sx: { mb: 2 }, children: [
        "This project has reached the maximum of ",
        authStore.memberLimit,
        " team members."
      ] }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexWrap: "wrap", alignItems: "center", mx: -1 }, children: [
        /* @__PURE__ */ jsx(Box, { sx: { p: 1, width: { xs: "100%", md: "33.3333%" } }, children: /* @__PURE__ */ jsx(
          TextField,
          {
            label: "Email",
            variant: "outlined",
            size: "small",
            fullWidth: true,
            value: newMemberEmail,
            onChange: (e) => setNewMemberEmail(e.target.value),
            onKeyDown: (e) => e.key === "Enter" && handleAdd(),
            disabled: isMemberLimitReached
          }
        ) }),
        /* @__PURE__ */ jsx(Box, { sx: { p: 1, width: { xs: "50%", md: "16.6667%" } }, children: /* @__PURE__ */ jsxs(
          Select,
          {
            value: newMemberRole,
            onChange: (e) => setNewMemberRole(e.target.value),
            size: "small",
            fullWidth: true,
            disabled: isMemberLimitReached,
            children: [
              /* @__PURE__ */ jsx(MenuItem, { value: UserRole.Translator, children: "Translator" }),
              /* @__PURE__ */ jsx(MenuItem, { value: UserRole.Editor, children: "Editor" }),
              /* @__PURE__ */ jsx(MenuItem, { value: UserRole.Admin, children: "Admin" })
            ]
          }
        ) }),
        /* @__PURE__ */ jsx(Box, { sx: { p: 1, width: { xs: "50%", md: "25%" } }, children: /* @__PURE__ */ jsxs(FormControl, { size: "small", fullWidth: true, disabled: isMemberLimitReached, children: [
          /* @__PURE__ */ jsx(InputLabel, { children: "Languages" }),
          /* @__PURE__ */ jsx(
            Select,
            {
              multiple: true,
              value: newMemberLanguages,
              onChange: handleLanguageChange,
              input: /* @__PURE__ */ jsx(OutlinedInput, { label: "Languages" }),
              renderValue: (selected) => selected.map((code) => project.languages.find((l) => l.code === code)?.name || code).join(", "),
              children: project.languages.map((lang) => /* @__PURE__ */ jsxs(MenuItem, { value: lang.code, children: [
                /* @__PURE__ */ jsx(Checkbox, { checked: newMemberLanguages.includes(lang.code) }),
                /* @__PURE__ */ jsx(ListItemText, { primary: lang.name })
              ] }, lang.code))
            }
          )
        ] }) }),
        /* @__PURE__ */ jsx(Box, { sx: { p: 1, width: { xs: "100%", md: "25%" } }, children: /* @__PURE__ */ jsx(Button, { fullWidth: true, variant: "contained", color: "secondary", onClick: handleAdd, startIcon: /* @__PURE__ */ jsx(AddIcon, {}), disabled: isMemberLimitReached, children: "Invite Member" }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx(DialogActions, { children: /* @__PURE__ */ jsx(Button, { onClick: closeTeamManager, children: "Done" }) })
  ] });
});
var TeamManager_default = TeamManager;
export {
  TeamManager_default as default
};
