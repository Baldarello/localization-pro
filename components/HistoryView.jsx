import { jsx, jsxs } from "react/jsx-runtime";
import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { Box, Typography, List, ListItemText, Avatar, Divider, ListItemButton, ListItemAvatar } from "@mui/material";
import { useStores } from "../stores/StoreProvider";
import CommitDetailDialog from "./CommitDetailDialog";
const HistoryView = observer(() => {
  const { projectStore } = useStores();
  const { currentBranch, allUsers, isCurrentBranchLocked } = projectStore;
  const [selectedCommit, setSelectedCommit] = useState(null);
  if (!currentBranch) {
    return /* @__PURE__ */ jsx(Box, { sx: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }, children: /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "Please select a project and branch first." }) });
  }
  const getUser = (userId) => {
    return allUsers.find((u) => u.id === userId);
  };
  const handleOpenDialog = (commit) => {
    setSelectedCommit(commit);
  };
  const handleCloseDialog = () => {
    setSelectedCommit(null);
  };
  return /* @__PURE__ */ jsxs(Box, { sx: { height: "100%", width: "100%", display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ jsx(Box, { sx: { p: 2, flexShrink: 0 }, children: /* @__PURE__ */ jsxs(Typography, { variant: "h5", children: [
      'Commit History for "',
      currentBranch.name,
      '"'
    ] }) }),
    /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1, overflowY: "auto" }, children: currentBranch.commits.length > 0 ? /* @__PURE__ */ jsx(List, { sx: { bgcolor: "background.paper", p: 0 }, children: currentBranch.commits.map((commit, index) => {
      const author = getUser(commit.authorId);
      const commitDate = new Date(commit.timestamp);
      const [summary] = commit.message.split("\n");
      return /* @__PURE__ */ jsxs(React.Fragment, { children: [
        /* @__PURE__ */ jsxs(ListItemButton, { onClick: () => handleOpenDialog(commit), sx: { p: 2 }, children: [
          /* @__PURE__ */ jsx(ListItemAvatar, { children: /* @__PURE__ */ jsx(Avatar, { sx: { bgcolor: "secondary.main" }, children: author?.avatarInitials || "U" }) }),
          /* @__PURE__ */ jsx(
            ListItemText,
            {
              primary: /* @__PURE__ */ jsx(Typography, { variant: "body1", sx: { fontWeight: 500, wordBreak: "break-word" }, children: summary }),
              secondary: /* @__PURE__ */ jsxs(Box, { component: "span", sx: { display: "flex", alignItems: "center", mt: 0.5, gap: 1, flexWrap: "wrap" }, children: [
                /* @__PURE__ */ jsx(Typography, { component: "span", variant: "body2", color: "text.secondary", sx: { fontWeight: "bold" }, children: author?.name || "Unknown User" }),
                /* @__PURE__ */ jsxs(Typography, { component: "span", variant: "body2", color: "text.secondary", children: [
                  "committed on ",
                  commitDate.toLocaleDateString(),
                  " at ",
                  commitDate.toLocaleTimeString()
                ] })
              ] })
            }
          )
        ] }),
        index < currentBranch.commits.length - 1 && /* @__PURE__ */ jsx(Divider, { component: "li" })
      ] }, commit.id);
    }) }) : /* @__PURE__ */ jsx(Box, { sx: { height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No commit history for this branch yet." }) }) }),
    selectedCommit && /* @__PURE__ */ jsx(
      CommitDetailDialog,
      {
        commit: selectedCommit,
        parentCommit: currentBranch.commits[currentBranch.commits.findIndex((c) => c.id === selectedCommit.id) + 1] || null,
        isLatest: currentBranch.commits[0].id === selectedCommit.id,
        isBranchLocked: isCurrentBranchLocked,
        open: !!selectedCommit,
        onClose: handleCloseDialog
      }
    )
  ] });
});
var HistoryView_default = HistoryView;
export {
  HistoryView_default as default
};
