import { jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { Button, TextField, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";
import { useStores } from "../stores/StoreProvider";
const CreateProjectDialog = observer(() => {
  const { uiStore, projectStore } = useStores();
  const [name, setName] = useState("");
  const handleCreate = () => {
    if (name.trim()) {
      projectStore.addProject(name.trim());
      handleClose();
    }
  };
  const handleClose = () => {
    setName("");
    uiStore.closeCreateProjectDialog();
  };
  return /* @__PURE__ */ jsxs(Dialog, { open: uiStore.isCreateProjectDialogOpen, onClose: handleClose, children: [
    /* @__PURE__ */ jsx(DialogTitle, { children: "Create New Project" }),
    /* @__PURE__ */ jsxs(DialogContent, { children: [
      /* @__PURE__ */ jsx(DialogContentText, { sx: { mb: 2 }, children: "Give your new project a name to get started. You can add languages and team members later." }),
      /* @__PURE__ */ jsx(
        TextField,
        {
          autoFocus: true,
          margin: "dense",
          id: "name",
          label: "Project Name",
          type: "text",
          fullWidth: true,
          variant: "outlined",
          value: name,
          onChange: (e) => setName(e.target.value),
          onKeyDown: (e) => e.key === "Enter" && handleCreate()
        }
      )
    ] }),
    /* @__PURE__ */ jsxs(DialogActions, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: handleClose, children: "Cancel" }),
      /* @__PURE__ */ jsx(Button, { onClick: handleCreate, variant: "contained", disabled: !name.trim(), children: "Create" })
    ] })
  ] });
});
var CreateProjectDialog_default = CreateProjectDialog;
export {
  CreateProjectDialog_default as default
};
