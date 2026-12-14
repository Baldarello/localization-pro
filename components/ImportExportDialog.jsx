import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useMemo } from "react";
import { observer } from "mobx-react-lite";
import { useStores } from "../stores/StoreProvider";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
  Typography,
  Box,
  Tabs,
  Tab,
  Select,
  MenuItem,
  Checkbox,
  FormControl,
  InputLabel,
  ListItemText,
  OutlinedInput,
  FormControlLabel,
  Alert,
  Chip,
  useMediaQuery
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ImportExportIcon from "@mui/icons-material/ImportExport";
import UploadFileIcon from "@mui/icons-material/UploadFile";
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "tabpanel",
      hidden: value !== index,
      id: `import-export-tabpanel-${index}`,
      "aria-labelledby": `import-export-tab-${index}`,
      ...other,
      children: value === index && /* @__PURE__ */ jsx(Box, { sx: { p: 3 }, children })
    }
  );
}
const ImportExportDialog = observer(() => {
  const { uiStore, projectStore } = useStores();
  const { isImportExportDialogOpen, closeImportExportDialog } = uiStore;
  const project = projectStore.selectedProject;
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const [tabIndex, setTabIndex] = useState(0);
  const [exportFormat, setExportFormat] = useState("json");
  const [exportLangs, setExportLangs] = useState([]);
  const [importFile, setImportFile] = useState(null);
  const [importLang, setImportLang] = useState("");
  const [createMissing, setCreateMissing] = useState(true);
  const [overwriteExisting, setOverwriteExisting] = useState(false);
  const handleClose = () => {
    setTabIndex(0);
    setExportFormat("json");
    setExportLangs([]);
    setImportFile(null);
    setImportLang("");
    setCreateMissing(true);
    setOverwriteExisting(true);
    closeImportExportDialog();
  };
  const handleExportLangsChange = (event) => {
    const { target: { value } } = event;
    const selectedValue = typeof value === "string" ? value.split(",") : value;
    if (exportFormat === "json") {
      setExportLangs(selectedValue.length > 0 ? [selectedValue[selectedValue.length - 1]] : []);
    } else {
      setExportLangs(selectedValue);
    }
  };
  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setImportFile(event.target.files[0]);
    }
  };
  const isExportButtonDisabled = exportLangs.length === 0;
  const handleExport = () => {
    projectStore.exportTranslations(exportLangs, exportFormat);
  };
  const isImportButtonDisabled = !importFile || importFile.name.endsWith(".json") && !importLang;
  const handleImport = async () => {
    if (importFile) {
      await projectStore.importTranslations(importFile, {
        createNew: createMissing,
        overwrite: overwriteExisting,
        langCode: importLang
      });
      handleClose();
    }
  };
  const isJsonImport = useMemo(() => importFile?.name.endsWith(".json"), [importFile]);
  const isCsvImport = useMemo(() => importFile?.name.endsWith(".csv"), [importFile]);
  if (!project) return null;
  return /* @__PURE__ */ jsxs(Dialog, { open: isImportExportDialogOpen, onClose: handleClose, fullWidth: true, maxWidth: "sm", fullScreen: isMobile, children: [
    /* @__PURE__ */ jsxs(DialogTitle, { sx: { display: "flex", alignItems: "center", justifyContent: "space-between" }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
        /* @__PURE__ */ jsx(ImportExportIcon, {}),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", children: "Import / Export Translations" })
      ] }),
      /* @__PURE__ */ jsx(IconButton, { onClick: handleClose, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
    ] }),
    /* @__PURE__ */ jsxs(DialogContent, { dividers: true, sx: { p: 0 }, children: [
      /* @__PURE__ */ jsx(Box, { sx: { borderBottom: 1, borderColor: "divider" }, children: /* @__PURE__ */ jsxs(Tabs, { value: tabIndex, onChange: (e, newValue) => setTabIndex(newValue), variant: "fullWidth", children: [
        /* @__PURE__ */ jsx(Tab, { label: "Export", id: "import-export-tab-0", "aria-controls": "import-export-tabpanel-0" }),
        /* @__PURE__ */ jsx(Tab, { label: "Import", id: "import-export-tab-1", "aria-controls": "import-export-tabpanel-1" })
      ] }) }),
      /* @__PURE__ */ jsxs(TabPanel, { value: tabIndex, index: 0, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "subtitle1", gutterBottom: true, children: "Export translations from the current working branch." }),
        /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", children: [
          /* @__PURE__ */ jsx(InputLabel, { id: "format-select-label", children: "Format" }),
          /* @__PURE__ */ jsxs(
            Select,
            {
              labelId: "format-select-label",
              value: exportFormat,
              label: "Format",
              onChange: (e) => {
                setExportFormat(e.target.value);
                setExportLangs([]);
              },
              children: [
                /* @__PURE__ */ jsx(MenuItem, { value: "json", children: "JSON (Single Language)" }),
                /* @__PURE__ */ jsx(MenuItem, { value: "csv", children: "CSV (Multiple Languages)" })
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", children: [
          /* @__PURE__ */ jsx(InputLabel, { id: "languages-select-label", children: "Languages" }),
          /* @__PURE__ */ jsx(
            Select,
            {
              labelId: "languages-select-label",
              multiple: exportFormat === "csv",
              value: exportFormat === "csv" ? exportLangs : exportLangs[0] || "",
              onChange: handleExportLangsChange,
              input: /* @__PURE__ */ jsx(OutlinedInput, { label: "Languages" }),
              renderValue: (selected) => {
                const values = Array.isArray(selected) ? selected : selected ? [selected] : [];
                return /* @__PURE__ */ jsx(Box, { sx: { display: "flex", flexWrap: "wrap", gap: 0.5 }, children: values.map((code) => {
                  const langName = project.languages.find((l) => l.code === code)?.name || code;
                  return /* @__PURE__ */ jsx(Chip, { label: langName }, code);
                }) });
              },
              children: project.languages.map((lang) => /* @__PURE__ */ jsxs(MenuItem, { value: lang.code, children: [
                exportFormat === "csv" && /* @__PURE__ */ jsx(Checkbox, { checked: exportLangs.indexOf(lang.code) > -1 }),
                /* @__PURE__ */ jsx(ListItemText, { primary: lang.name })
              ] }, lang.code))
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsxs(TabPanel, { value: tabIndex, index: 1, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "subtitle1", gutterBottom: true, children: "Import translations into the current working branch." }),
        /* @__PURE__ */ jsxs(
          Button,
          {
            component: "label",
            variant: "outlined",
            fullWidth: true,
            startIcon: /* @__PURE__ */ jsx(UploadFileIcon, {}),
            sx: { mt: 2, mb: 2 },
            children: [
              importFile ? importFile.name : "Select File (.json or .csv)",
              /* @__PURE__ */ jsx("input", { type: "file", hidden: true, accept: ".json,.csv", onChange: handleFileChange })
            ]
          }
        ),
        isJsonImport && /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", required: true, children: [
          /* @__PURE__ */ jsx(InputLabel, { id: "import-lang-label", children: "Language of JSON file" }),
          /* @__PURE__ */ jsx(
            Select,
            {
              labelId: "import-lang-label",
              value: importLang,
              label: "Language of JSON file",
              onChange: (e) => setImportLang(e.target.value),
              children: project.languages.map((lang) => /* @__PURE__ */ jsx(MenuItem, { value: lang.code, children: lang.name }, lang.code))
            }
          )
        ] }),
        isCsvImport && /* @__PURE__ */ jsx(Alert, { severity: "info", children: "Languages will be detected from the CSV header row." }),
        /* @__PURE__ */ jsxs(Box, { sx: { mt: 2, display: "flex", flexDirection: "column" }, children: [
          /* @__PURE__ */ jsx(
            FormControlLabel,
            {
              control: /* @__PURE__ */ jsx(Checkbox, { checked: overwriteExisting, onChange: (e) => setOverwriteExisting(e.target.checked) }),
              label: "Overwrite existing translations"
            }
          ),
          /* @__PURE__ */ jsx(
            FormControlLabel,
            {
              control: /* @__PURE__ */ jsx(Checkbox, { checked: createMissing, onChange: (e) => setCreateMissing(e.target.checked) }),
              label: "Create new terms if they don't exist in the project"
            }
          )
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(DialogActions, { children: [
      /* @__PURE__ */ jsx(Button, { onClick: handleClose, children: "Cancel" }),
      tabIndex === 0 && /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: handleExport, disabled: isExportButtonDisabled, children: "Export" }),
      tabIndex === 1 && /* @__PURE__ */ jsx(Button, { variant: "contained", onClick: handleImport, disabled: isImportButtonDisabled, children: "Import" })
    ] })
  ] });
});
var ImportExportDialog_default = ImportExportDialog;
export {
  ImportExportDialog_default as default
};
