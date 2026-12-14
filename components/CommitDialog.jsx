import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import {
  Button,
  TextField,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Box,
  Typography,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  IconButton,
  Tooltip,
  Paper,
  useMediaQuery
} from "@mui/material";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import EditIcon from "@mui/icons-material/Edit";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import UndoIcon from "@mui/icons-material/Undo";
import { useStores } from "../stores/StoreProvider";
const CommitDialog = observer(() => {
  const { uiStore, projectStore } = useStores();
  const { currentBranch, uncommittedChanges, commitChanges, discardChange } = projectStore;
  const [message, setMessage] = useState("");
  const [isCommitting, setIsCommitting] = useState(false);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const handleCommit = async () => {
    if (message.trim() && !isCommitting) {
      setIsCommitting(true);
      await commitChanges(message.trim());
      setIsCommitting(false);
      handleClose();
    }
  };
  const handleClose = () => {
    setMessage("");
    uiStore.closeCommitDialog();
  };
  const handleDiscardChange = (change) => {
    discardChange(change);
  };
  if (!currentBranch) return null;
  const renderChange = (change) => {
    let icon;
    let termText;
    let changeType;
    switch (change.type) {
      case "added":
        icon = /* @__PURE__ */ jsx(AddCircleOutlineIcon, { color: "success" });
        termText = change.term.text;
        changeType = "Added";
        break;
      case "removed":
        icon = /* @__PURE__ */ jsx(RemoveCircleOutlineIcon, { color: "error" });
        termText = change.originalTerm.text;
        changeType = "Removed";
        break;
      case "modified":
        icon = /* @__PURE__ */ jsx(EditIcon, { color: "warning" });
        termText = change.term.text;
        changeType = "Modified";
        break;
    }
    return /* @__PURE__ */ jsxs(
      ListItem,
      {
        secondaryAction: /* @__PURE__ */ jsx(Tooltip, { title: "Discard this change", children: /* @__PURE__ */ jsx(IconButton, { edge: "end", "aria-label": "discard", onClick: () => handleDiscardChange(change), children: /* @__PURE__ */ jsx(UndoIcon, {}) }) }),
        children: [
          /* @__PURE__ */ jsx(ListItemIcon, { children: icon }),
          /* @__PURE__ */ jsx(ListItemText, { primary: termText, secondary: changeType })
        ]
      },
      change.type === "removed" ? change.originalTerm.id : change.term.id
    );
  };
  return /* @__PURE__ */ jsxs(Dialog, { open: uiStore.isCommitDialogOpen, onClose: handleClose, fullWidth: true, maxWidth: "sm", fullScreen: isMobile, children: [
    /* @__PURE__ */ jsxs(DialogTitle, { children: [
      'Commit Changes to "',
      currentBranch.name,
      '"'
    ] }),
    /* @__PURE__ */ jsxs(DialogContent, { children: [
      /* @__PURE__ */ jsxs(DialogContentText, { sx: { mb: 2 }, children: [
        "You have ",
        /* @__PURE__ */ jsx(Typography, { component: "span", sx: { fontWeight: "bold" }, children: uncommittedChanges.length }),
        " uncommitted change(s). Provide a summary of your changes to create a new commit in the branch history."
      ] }),
      uncommittedChanges.length > 0 && /* @__PURE__ */ jsxs(Box, { sx: { mt: 2, mb: 2 }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", gutterBottom: true, children: "Changes:" }),
        /* @__PURE__ */ jsx(Paper, { variant: "outlined", sx: { maxHeight: 200, overflow: "auto" }, children: /* @__PURE__ */ jsx(List, { dense: true, children: uncommittedChanges.map(renderChange) }) })
      ] }),
      /* @__PURE__ */ jsx(
        TextField,
        {
          autoFocus: true,
          margin: "dense",
          id: "message",
          label: "Commit message",
          type: "text",
          fullWidth: true,
          multiline: true,
          rows: 3,
          variant: "outlined",
          value: message,
          onChange: (e) => setMessage(e.target.value),
          placeholder: "e.g., feat: Update welcome message for new users"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs(DialogActions, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: handleClose, children: "Cancel" }),
      /* @__PURE__ */ jsx(Button, { onClick: handleCommit, variant: "contained", disabled: !message.trim() || uncommittedChanges.length === 0 || isCommitting, children: isCommitting ? "Committing..." : "Commit" })
    ] })
  ] });
});
var CommitDialog_default = CommitDialog;
export {
  CommitDialog_default as default
};
