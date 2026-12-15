import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { Button, Menu, MenuItem, ListItemIcon, ListItemText, Tooltip, Box } from "@mui/material";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import CheckIcon from "@mui/icons-material/Check";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import LockIcon from "@mui/icons-material/Lock";
import { useStores } from "../stores/StoreProvider";
const BranchSelector = observer(() => {
  const { projectStore } = useStores();
  const { selectedProject: project, switchBranch, currentBranch, isContributorOnly } = projectStore;
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  if (!project) return null;
  const handleSwitchBranch = (branchName) => {
    switchBranch(branchName);
    setAnchorEl(null);
  };
  if (isContributorOnly) {
    return /* @__PURE__ */ jsx(Tooltip, { title: "As a contributor you can only work on your own contribution branch", children: /* @__PURE__ */ jsx("span", { children: /* @__PURE__ */ jsx(
      Button,
      {
        color: "inherit",
        disabled: true,
        startIcon: /* @__PURE__ */ jsx(AccountTreeIcon, {}),
        sx: { textTransform: "none", fontSize: "1rem" },
        children: currentBranch?.name || project.currentBranchName
      }
    ) }) });
  }
  return /* @__PURE__ */ jsxs("div", { children: [
    /* @__PURE__ */ jsx(Tooltip, { title: "Switch branch", children: /* @__PURE__ */ jsxs(
      Button,
      {
        id: "branch-selector-button",
        "aria-controls": open ? "branch-menu" : void 0,
        "aria-haspopup": "true",
        "aria-expanded": open ? "true" : void 0,
        color: "inherit",
        onClick: (event) => setAnchorEl(event.currentTarget),
        startIcon: /* @__PURE__ */ jsx(AccountTreeIcon, {}),
        endIcon: /* @__PURE__ */ jsx(ExpandMoreIcon, {}),
        sx: {
          textTransform: "none",
          fontSize: "1rem",
          "&:hover": {
            backgroundColor: "rgba(255, 255, 255, 0.08)"
          }
        },
        children: [
          currentBranch?.isProtected && /* @__PURE__ */ jsx(LockIcon, { fontSize: "small", sx: { mr: 0.5 } }),
          project.currentBranchName
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(
      Menu,
      {
        id: "branch-menu",
        anchorEl,
        open,
        onClose: () => setAnchorEl(null),
        MenuListProps: { "aria-labelledby": "branch-selector-button" },
        PaperProps: { style: { minWidth: 220 } },
        children: project.branches.map((branch) => /* @__PURE__ */ jsxs(
          MenuItem,
          {
            selected: branch.name === project.currentBranchName,
            onClick: () => handleSwitchBranch(branch.name),
            children: [
              branch.name === project.currentBranchName && /* @__PURE__ */ jsx(ListItemIcon, { children: /* @__PURE__ */ jsx(CheckIcon, { fontSize: "small" }) }),
              /* @__PURE__ */ jsx(ListItemText, { inset: branch.name !== project.currentBranchName, children: /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center" }, children: [
                branch.isProtected && /* @__PURE__ */ jsx(LockIcon, { fontSize: "small", sx: { mr: 1, color: "text.secondary" } }),
                branch.name
              ] }) })
            ]
          },
          branch.name
        ))
      }
    )
  ] });
});
var BranchSelector_src_default = BranchSelector;
export {
  BranchSelector_src_default as default
};
