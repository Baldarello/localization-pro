import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { Card, CardActionArea, CardContent, Typography, Box, LinearProgress, Avatar, AvatarGroup, Tooltip, IconButton, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Button } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { UserRole } from "../types";
import { useStores } from "../stores/StoreProvider";
const ProjectCard = observer(({ project }) => {
  const { projectStore, authStore } = useStores();
  const completion = projectStore.getProjectCompletion(project);
  const mainBranchLatestCommitTerms = project.branches.find((b) => b.name === "main")?.commits[0]?.terms || [];
  const teamMemberIds = Object.keys(project.team);
  const teamMembers = teamMemberIds.map((id) => projectStore.allUsers.find((u) => u.id === id)).filter((u) => !!u);
  const currentUser = authStore.currentUser;
  const isProjectAdmin = currentUser && project.team[currentUser.id]?.role === UserRole.Admin;
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const handleDeleteClick = (e) => {
    e.stopPropagation();
    setDeleteDialogOpen(true);
  };
  const handleConfirmDelete = async () => {
    await projectStore.deleteProject(project.id);
    setDeleteDialogOpen(false);
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(Card, { sx: {
      display: "flex",
      flexDirection: "column",
      transition: "box-shadow 0.3s ease-in-out, transform 0.2s ease-in-out",
      position: "relative",
      "&:hover": {
        transform: "translateY(-4px)",
        boxShadow: 6
      }
    }, children: [
      isProjectAdmin && /* @__PURE__ */ jsx(Box, { sx: { position: "absolute", top: 8, right: 8, zIndex: 10 }, children: /* @__PURE__ */ jsx(Tooltip, { title: "Delete Project", children: /* @__PURE__ */ jsx(
        IconButton,
        {
          size: "small",
          onClick: handleDeleteClick,
          sx: {
            bgcolor: "background.paper",
            color: "text.secondary",
            boxShadow: 1,
            "&:hover": {
              bgcolor: "background.paper",
              color: "error.main"
            }
          },
          children: /* @__PURE__ */ jsx(DeleteIcon, { fontSize: "small" })
        }
      ) }) }),
      /* @__PURE__ */ jsx(CardActionArea, { onClick: () => projectStore.selectProject(project.id), sx: { flexGrow: 1, display: "flex", flexDirection: "column", alignItems: "stretch" }, children: /* @__PURE__ */ jsxs(CardContent, { sx: { flexGrow: 1, display: "flex", flexDirection: "column" }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h2", gutterBottom: true, sx: { fontWeight: "bold", pr: 4 }, children: project.name }),
        /* @__PURE__ */ jsxs(Typography, { variant: "body2", color: "text.secondary", children: [
          mainBranchLatestCommitTerms.length,
          " terms \u2022 ",
          project.languages.length,
          " languages"
        ] }),
        /* @__PURE__ */ jsx(Box, { sx: { width: "100%", mt: 2, mb: 2 }, children: /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", mb: 0.5 }, children: [
          /* @__PURE__ */ jsx(Box, { sx: { width: "100%", mr: 1 }, children: /* @__PURE__ */ jsx(LinearProgress, { variant: "determinate", value: completion, color: "secondary", sx: { height: 8, borderRadius: 4 } }) }),
          /* @__PURE__ */ jsx(Box, { sx: { minWidth: 35 }, children: /* @__PURE__ */ jsx(Typography, { variant: "body2", color: "text.secondary", children: `${Math.round(completion)}%` }) })
        ] }) }),
        /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1 } }),
        /* @__PURE__ */ jsx(Box, { sx: { display: "flex", justifyContent: "flex-start", mt: 2 }, children: /* @__PURE__ */ jsx(
          AvatarGroup,
          {
            max: 4,
            sx: {
              "& .MuiAvatar-root": { width: 32, height: 32, fontSize: "0.8rem" }
            },
            children: teamMembers.map((member) => /* @__PURE__ */ jsx(Tooltip, { title: member.name, children: /* @__PURE__ */ jsx(Avatar, { sx: { bgcolor: "primary.main" }, children: member.avatarInitials }) }, member.id))
          }
        ) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs(
      Dialog,
      {
        open: deleteDialogOpen,
        onClose: () => setDeleteDialogOpen(false),
        children: [
          /* @__PURE__ */ jsxs(DialogTitle, { children: [
            'Delete Project "',
            project.name,
            '"?'
          ] }),
          /* @__PURE__ */ jsx(DialogContent, { children: /* @__PURE__ */ jsx(DialogContentText, { children: "Are you sure you want to delete this project? This action cannot be undone and will remove all terms, branches, translations, and commit history." }) }),
          /* @__PURE__ */ jsxs(DialogActions, { children: [
            /* @__PURE__ */ jsx(Button, { onClick: () => setDeleteDialogOpen(false), children: "Cancel" }),
            /* @__PURE__ */ jsx(Button, { onClick: handleConfirmDelete, color: "error", variant: "contained", children: "Delete" })
          ] })
        ]
      }
    )
  ] });
});
var ProjectCard_default = ProjectCard;
export {
  ProjectCard_default as default
};
