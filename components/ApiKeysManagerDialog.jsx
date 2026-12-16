import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import React, { useState } from "react";
import { observer } from "mobx-react-lite";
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
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
  Tooltip,
  Alert,
  useMediaQuery,
  FormControl,
  InputLabel,
  Paper
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import { useStores } from "../stores/StoreProvider";
import { ApiKeyPermissions } from "../types";
const getPermissionChipColor = (permission) => {
  switch (permission) {
    case ApiKeyPermissions.Admin:
      return "error";
    case ApiKeyPermissions.Edit:
      return "warning";
    case ApiKeyPermissions.ReadOnly:
      return "success";
    default:
      return "default";
  }
};
const CreateKeyDialog = ({ open, onClose, onCreate }) => {
  const [name, setName] = useState("");
  const [permissions, setPermissions] = useState(ApiKeyPermissions.ReadOnly);
  const handleSubmit = () => {
    if (name.trim()) {
      onCreate(name.trim(), permissions);
      onClose();
      setName("");
      setPermissions(ApiKeyPermissions.ReadOnly);
    }
  };
  return /* @__PURE__ */ jsxs(Dialog, { open, onClose, children: [
    /* @__PURE__ */ jsx(DialogTitle, { children: "Create New API Key" }),
    /* @__PURE__ */ jsxs(DialogContent, { children: [
      /* @__PURE__ */ jsx(
        TextField,
        {
          autoFocus: true,
          margin: "dense",
          label: "Key Name",
          type: "text",
          fullWidth: true,
          variant: "outlined",
          value: name,
          onChange: (e) => setName(e.target.value),
          placeholder: "e.g., CI/CD Pipeline Key",
          sx: { mt: 1 }
        }
      ),
      /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", children: [
        /* @__PURE__ */ jsx(InputLabel, { children: "Permissions" }),
        /* @__PURE__ */ jsxs(
          Select,
          {
            value: permissions,
            label: "Permissions",
            onChange: (e) => setPermissions(e.target.value),
            children: [
              /* @__PURE__ */ jsx(MenuItem, { value: ApiKeyPermissions.ReadOnly, children: "Read-Only" }),
              /* @__PURE__ */ jsx(MenuItem, { value: ApiKeyPermissions.Edit, children: "Edit" }),
              /* @__PURE__ */ jsx(MenuItem, { value: ApiKeyPermissions.Admin, children: "Admin" })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs(DialogActions, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: onClose, children: "Cancel" }),
      /* @__PURE__ */ jsx(Button, { onClick: handleSubmit, variant: "contained", disabled: !name.trim(), children: "Create" })
    ] })
  ] });
};
const ShowKeyDialog = ({ apiKey, onClose }) => {
  const [copied, setCopied] = useState(false);
  if (!apiKey || !apiKey.secret) return null;
  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey.secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  return /* @__PURE__ */ jsxs(Dialog, { open: !!apiKey, onClose, fullWidth: true, maxWidth: "sm", children: [
    /* @__PURE__ */ jsx(DialogTitle, { children: "API Key Created Successfully" }),
    /* @__PURE__ */ jsxs(DialogContent, { children: [
      /* @__PURE__ */ jsx(Alert, { severity: "warning", sx: { mb: 2 }, children: "Please copy this secret key and store it in a safe place. You will not be able to see it again." }),
      /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", sx: { mt: 3, mb: 1, fontWeight: "bold" }, children: "How to Use This Key" }),
      /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { p: 1.5, bgcolor: "action.hover", fontFamily: "monospace", fontSize: "0.875rem" }, children: [
        /* @__PURE__ */ jsx(Typography, { component: "code", sx: { display: "block", mb: 1 }, children: "# Include these two headers in your API requests:" }),
        /* @__PURE__ */ jsxs(Typography, { component: "code", sx: { display: "block" }, children: [
          "X-Api-Key-Prefix: ",
          apiKey.keyPrefix
        ] }),
        /* @__PURE__ */ jsxs(Typography, { component: "code", sx: { display: "block" }, children: [
          "Authorization: Bearer ",
          apiKey.secret
        ] })
      ] }),
      /* @__PURE__ */ jsxs(Typography, { gutterBottom: true, sx: { mt: 3 }, children: [
        /* @__PURE__ */ jsx("strong", { children: "Key Prefix:" }),
        " ",
        apiKey.keyPrefix
      ] }),
      /* @__PURE__ */ jsx(Typography, { gutterBottom: true, children: /* @__PURE__ */ jsx("strong", { children: "Secret:" }) }),
      /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { p: 1.5, bgcolor: "action.hover", position: "relative" }, children: [
        /* @__PURE__ */ jsx(Typography, { component: "code", sx: { wordBreak: "break-all", fontFamily: "monospace" }, children: apiKey.secret }),
        /* @__PURE__ */ jsx(Tooltip, { title: copied ? "Copied!" : "Copy to clipboard", children: /* @__PURE__ */ jsx(IconButton, { onClick: handleCopy, sx: { position: "absolute", top: 4, right: 4 }, children: copied ? /* @__PURE__ */ jsx(CheckIcon, { fontSize: "small", color: "success" }) : /* @__PURE__ */ jsx(ContentCopyIcon, { fontSize: "small" }) }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx(DialogActions, { children: /* @__PURE__ */ jsx(Button, { onClick: onClose, variant: "contained", children: "Done" }) })
  ] });
};
const ApiKeysManagerDialog = observer(() => {
  const { uiStore, projectStore } = useStores();
  const { isApiKeysManagerOpen, closeApiKeysManager } = uiStore;
  const project = projectStore.selectedProject;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState(null);
  const [keyToRevoke, setKeyToRevoke] = useState(null);
  const handleCreateKey = async (name, permissions) => {
    const newKey = await projectStore.createApiKey(name, permissions);
    if (newKey) {
      setNewlyCreatedKey(newKey);
    }
  };
  const handleRevoke = async () => {
    if (keyToRevoke) {
      await projectStore.deleteApiKey(keyToRevoke.id);
      setKeyToRevoke(null);
    }
  };
  if (!project) return null;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs(Dialog, { open: isApiKeysManagerOpen, onClose: closeApiKeysManager, fullWidth: true, maxWidth: "md", fullScreen: isMobile, children: [
      /* @__PURE__ */ jsxs(DialogTitle, { sx: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
          /* @__PURE__ */ jsx(VpnKeyIcon, {}),
          /* @__PURE__ */ jsxs(Typography, { variant: "h6", children: [
            'API Keys for "',
            project.name,
            '"'
          ] })
        ] }),
        /* @__PURE__ */ jsx(IconButton, { onClick: closeApiKeysManager, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
      ] }),
      /* @__PURE__ */ jsxs(DialogContent, { dividers: true, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }, children: [
          /* @__PURE__ */ jsx(Typography, { children: "Manage keys for programmatic access to this project." }),
          /* @__PURE__ */ jsx(Button, { variant: "contained", color: "secondary", onClick: () => setCreateOpen(true), startIcon: /* @__PURE__ */ jsx(AddIcon, {}), children: "Create New Key" })
        ] }),
        project.apiKeys && project.apiKeys.length > 0 ? /* @__PURE__ */ jsx(List, { children: project.apiKeys.map((key) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
          /* @__PURE__ */ jsx(
            ListItem,
            {
              secondaryAction: /* @__PURE__ */ jsx(Tooltip, { title: "Revoke Key", children: /* @__PURE__ */ jsx(IconButton, { edge: "end", onClick: () => setKeyToRevoke(key), children: /* @__PURE__ */ jsx(DeleteIcon, {}) }) }),
              children: /* @__PURE__ */ jsx(
                ListItemText,
                {
                  primary: key.name,
                  secondary: /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 2, mt: 0.5, flexWrap: "wrap" }, children: [
                    /* @__PURE__ */ jsx(
                      Chip,
                      {
                        label: typeof key.permissions === "string" ? key.permissions : "unknown",
                        color: getPermissionChipColor(key.permissions),
                        size: "small",
                        sx: { textTransform: "capitalize" }
                      }
                    ),
                    /* @__PURE__ */ jsx(Typography, { component: "span", variant: "body2", sx: { fontFamily: "monospace" }, children: key.keyPrefix }),
                    /* @__PURE__ */ jsxs(Typography, { component: "span", variant: "body2", color: "text.secondary", children: [
                      "Created: ",
                      new Date(key.createdAt).toLocaleDateString()
                    ] })
                  ] })
                }
              )
            }
          ),
          /* @__PURE__ */ jsx(Divider, { component: "li" })
        ] }, key.id)) }) : /* @__PURE__ */ jsx(Box, { sx: { height: 150, display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No API keys have been created for this project yet." }) })
      ] }),
      /* @__PURE__ */ jsx(DialogActions, { children: /* @__PURE__ */ jsx(Button, { onClick: closeApiKeysManager, children: "Done" }) })
    ] }),
    /* @__PURE__ */ jsx(CreateKeyDialog, { open: isCreateOpen, onClose: () => setCreateOpen(false), onCreate: handleCreateKey }),
    /* @__PURE__ */ jsx(ShowKeyDialog, { apiKey: newlyCreatedKey, onClose: () => setNewlyCreatedKey(null) }),
    /* @__PURE__ */ jsxs(Dialog, { open: !!keyToRevoke, onClose: () => setKeyToRevoke(null), children: [
      /* @__PURE__ */ jsx(DialogTitle, { children: "Confirm Revoke API Key" }),
      /* @__PURE__ */ jsx(DialogContent, { children: /* @__PURE__ */ jsxs(Alert, { severity: "warning", children: [
        'Are you sure you want to revoke the key "',
        /* @__PURE__ */ jsx("strong", { children: keyToRevoke?.name }),
        '"? This action cannot be undone, and any applications using this key will immediately lose access.'
      ] }) }),
      /* @__PURE__ */ jsxs(DialogActions, { children: [
        /* @__PURE__ */ jsx(Button, { onClick: () => setKeyToRevoke(null), children: "Cancel" }),
        /* @__PURE__ */ jsx(Button, { onClick: handleRevoke, color: "error", children: "Revoke Key" })
      ] })
    ] })
  ] });
});
var ApiKeysManagerDialog_default = ApiKeysManagerDialog;
export {
  ApiKeysManagerDialog_default as default
};
