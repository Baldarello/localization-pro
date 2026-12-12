import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { Box, Typography, Button, FormControl, InputLabel, Select, MenuItem, TextField, Paper, CircularProgress, Alert, Chip, IconButton, Tooltip, ListItemText, Divider } from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import { useStores } from "../stores/StoreProvider";
import { ApiKeyPermissions } from "../types";
const API_BASE_URL = "https://localizationpro-api.tnl.one/api/v1";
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
const ResponseBlock = ({ title, content, language = "json" }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  return /* @__PURE__ */ jsxs(Box, { sx: { mt: 2 }, children: [
    /* @__PURE__ */ jsx(Typography, { variant: "subtitle2", sx: { fontWeight: "bold", mb: 1 }, children: title }),
    /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { position: "relative" }, children: [
      /* @__PURE__ */ jsx(Tooltip, { title: copied ? "Copied!" : "Copy to clipboard", children: /* @__PURE__ */ jsx(IconButton, { onClick: handleCopy, sx: { position: "absolute", top: 4, right: 4, zIndex: 1 }, children: copied ? /* @__PURE__ */ jsx(CheckIcon, { fontSize: "small", color: "success" }) : /* @__PURE__ */ jsx(ContentCopyIcon, { fontSize: "small" }) }) }),
      /* @__PURE__ */ jsx(
        Box,
        {
          component: "pre",
          sx: {
            m: 0,
            p: 2,
            bgcolor: "action.hover",
            whiteSpace: "pre-wrap",
            wordBreak: "break-all",
            fontFamily: "monospace",
            fontSize: "0.8rem",
            lineHeight: 1.6,
            maxHeight: "300px",
            overflow: "auto"
          },
          children: /* @__PURE__ */ jsx("code", { children: content })
        }
      )
    ] })
  ] });
};
const ApiTryOutView = observer(() => {
  const { uiStore, projectStore } = useStores();
  const { selectedProject } = projectStore;
  const [selectedEndpoint, setSelectedEndpoint] = useState("read-all");
  const [selectedApiKeyPrefix, setSelectedApiKeyPrefix] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [selectedLocale, setSelectedLocale] = useState("");
  const [selectedBranch, setSelectedBranch] = useState("");
  const [termText, setTermText] = useState("");
  const [translationText, setTranslationText] = useState("");
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [curlCommand, setCurlCommand] = useState(null);
  if (!selectedProject) return null;
  const apiKeys = selectedProject.apiKeys || [];
  const endpointDetails = {
    "read-all": { title: "Fetch All Translations", path: `/read-all/${selectedProject.id}`, method: "GET" },
    "check-last-edit": { title: "Check for Updates", path: `/check-last-edit/${selectedProject.id}`, method: "GET" },
    "read-all-locales": { title: "Fetch All Available Locales", path: "/locale/read", method: "GET" },
    "get-project-locales": { title: "Fetch Project Locales", path: `/projects/${selectedProject.id}/locales`, method: "GET" },
    "add-term": { title: "Add a Term", path: `/projects/${selectedProject.id}/terms`, method: "POST" },
    "upsert-translation": { title: "Upsert Translation", path: `/projects/${selectedProject.id}/translations/upsert`, method: "PUT" }
  };
  const currentEndpoint = endpointDetails[selectedEndpoint];
  const currentMethod = currentEndpoint.method;
  const handleEndpointChange = (event) => {
    const newEndpoint = event.target.value;
    setSelectedEndpoint(newEndpoint);
    setResponse(null);
    setError(null);
    setCurlCommand(null);
    setSelectedLocale("");
    setSelectedBranch("");
    setTermText("");
    setTranslationText("");
  };
  const handleSendRequest = async () => {
    let isInvalid = false;
    if (!selectedApiKeyPrefix || !apiSecret) {
      isInvalid = true;
    } else if (selectedEndpoint === "read-all" || selectedEndpoint === "check-last-edit") {
      if (!selectedLocale || !selectedBranch) isInvalid = true;
    } else if (selectedEndpoint === "add-term") {
      if (!termText.trim()) isInvalid = true;
    } else if (selectedEndpoint === "upsert-translation") {
      if (!termText.trim() || !selectedLocale || !translationText.trim()) isInvalid = true;
    }
    if (isInvalid) {
      setError("Please fill in all required fields for this endpoint.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setResponse(null);
    setCurlCommand(null);
    let url = `${API_BASE_URL}${currentEndpoint.path}`;
    const headers = {
      "X-Api-Key-Prefix": selectedApiKeyPrefix,
      "Authorization": `Bearer ${apiSecret}`
    };
    const fetchOptions = { method: currentMethod, headers };
    let curl = `curl -X ${currentMethod} "${url}" \\
  -H "X-Api-Key-Prefix: ${selectedApiKeyPrefix}" \\
  -H "Authorization: Bearer ${apiSecret}"`;
    if (currentMethod === "GET") {
      const params = new URLSearchParams();
      if (selectedEndpoint === "read-all" || selectedEndpoint === "check-last-edit") {
        params.append("locale", selectedLocale);
        params.append("branch", selectedBranch);
      }
      if (params.toString()) {
        url = `${url}?${params.toString()}`;
      }
      fetchOptions.method = "GET";
      curl = `curl -X GET "${url}" \\
  -H "X-Api-Key-Prefix: ${selectedApiKeyPrefix}" \\
  -H "Authorization: Bearer ${apiSecret}"`;
    } else if (currentMethod === "POST" || currentMethod === "PUT") {
      headers["Content-Type"] = "application/json";
      let body = {};
      if (selectedEndpoint === "add-term") {
        body = { termText: termText.trim() };
      } else if (selectedEndpoint === "upsert-translation") {
        body = {
          termKey: termText.trim(),
          langCode: selectedLocale,
          translation: translationText.trim()
        };
      }
      fetchOptions.body = JSON.stringify(body);
      curl += ` \\
  -H "Content-Type: application/json" \\
  -d '${JSON.stringify(body)}'`;
    }
    setCurlCommand(curl);
    try {
      const res = await fetch(url, fetchOptions);
      const responseBody = await res.json();
      setResponse({
        status: res.status,
        statusText: res.statusText,
        body: responseBody
      });
    } catch (e) {
      setError(e.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  };
  const openKeyManager = () => {
    uiStore.closeApiSpecModal();
    uiStore.openApiKeysManager();
  };
  let isSendDisabled = isLoading || !selectedApiKeyPrefix || !apiSecret;
  if (selectedEndpoint === "read-all" || selectedEndpoint === "check-last-edit") {
    if (!selectedLocale || !selectedBranch) isSendDisabled = true;
  } else if (selectedEndpoint === "add-term") {
    if (!termText.trim()) isSendDisabled = true;
  } else if (selectedEndpoint === "upsert-translation") {
    if (!termText.trim() || !selectedLocale || !translationText.trim()) isSendDisabled = true;
  }
  return /* @__PURE__ */ jsx(Box, { sx: { p: { xs: 2, sm: 3 }, height: "100%", overflowY: "auto" }, children: apiKeys.length === 0 ? /* @__PURE__ */ jsx(Alert, { severity: "warning", action: /* @__PURE__ */ jsx(Button, { color: "inherit", size: "small", onClick: openKeyManager, children: "Create One" }), children: "No API keys found for this project. You need to create an API key to try out the endpoints." }) : /* @__PURE__ */ jsxs(Box, { children: [
    /* @__PURE__ */ jsx(Typography, { variant: "h6", gutterBottom: true, children: "Configuration" }),
    /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", children: [
      /* @__PURE__ */ jsx(InputLabel, { children: "API Key" }),
      /* @__PURE__ */ jsx(
        Select,
        {
          value: selectedApiKeyPrefix,
          label: "API Key",
          onChange: (e) => setSelectedApiKeyPrefix(e.target.value),
          renderValue: (value) => {
            const selectedKey = apiKeys.find((k) => k.keyPrefix === value);
            if (!selectedKey) return value;
            return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 2 }, children: [
              /* @__PURE__ */ jsx(Typography, { children: selectedKey.name }),
              /* @__PURE__ */ jsx(
                Chip,
                {
                  label: selectedKey.permissions,
                  color: getPermissionChipColor(selectedKey.permissions),
                  size: "small",
                  sx: { textTransform: "capitalize" }
                }
              ),
              /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { fontFamily: "monospace" }, children: selectedKey.keyPrefix })
            ] });
          },
          children: apiKeys.map((key) => /* @__PURE__ */ jsx(MenuItem, { value: key.keyPrefix, children: /* @__PURE__ */ jsx(ListItemText, { primary: key.name, secondary: key.keyPrefix }) }, key.id))
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      TextField,
      {
        fullWidth: true,
        margin: "normal",
        label: "API Secret",
        type: "password",
        value: apiSecret,
        onChange: (e) => setApiSecret(e.target.value),
        placeholder: "Paste your tnt_sec_... here",
        helperText: "Your secret is not stored and is only used for this browser session.",
        InputProps: { startAdornment: /* @__PURE__ */ jsx(VpnKeyIcon, { sx: { mr: 1, color: "action.active" } }) }
      }
    ),
    /* @__PURE__ */ jsx(Typography, { variant: "h6", gutterBottom: true, sx: { mt: 3 }, children: "Endpoint & Parameters" }),
    /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", children: [
      /* @__PURE__ */ jsx(InputLabel, { children: "Endpoint" }),
      /* @__PURE__ */ jsxs(Select, { value: selectedEndpoint, label: "Endpoint", onChange: handleEndpointChange, children: [
        /* @__PURE__ */ jsx(MenuItem, { value: "read-all", children: "[GET] Fetch All Translations" }),
        /* @__PURE__ */ jsx(MenuItem, { value: "check-last-edit", children: "[GET] Check for Updates" }),
        /* @__PURE__ */ jsx(MenuItem, { value: "read-all-locales", children: "[GET] Fetch All Available Locales" }),
        /* @__PURE__ */ jsx(MenuItem, { value: "get-project-locales", children: "[GET] Fetch Project Locales" }),
        /* @__PURE__ */ jsx(MenuItem, { value: "add-term", children: "[POST] Add a Term" }),
        /* @__PURE__ */ jsx(MenuItem, { value: "upsert-translation", children: "[PUT] Upsert Translation (By Key)" })
      ] })
    ] }),
    (selectedEndpoint === "read-all" || selectedEndpoint === "check-last-edit") && /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 2, flexWrap: { xs: "wrap", sm: "nowrap" } }, children: [
      /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", children: [
        /* @__PURE__ */ jsx(InputLabel, { children: "Locale" }),
        /* @__PURE__ */ jsx(Select, { value: selectedLocale, label: "Locale", onChange: (e) => setSelectedLocale(e.target.value), required: true, children: selectedProject.languages.map((lang) => /* @__PURE__ */ jsx(MenuItem, { value: lang.code, children: lang.name }, lang.code)) })
      ] }),
      /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", children: [
        /* @__PURE__ */ jsx(InputLabel, { children: "Branch" }),
        /* @__PURE__ */ jsx(Select, { value: selectedBranch, label: "Branch", onChange: (e) => setSelectedBranch(e.target.value), required: true, children: selectedProject.branches.map((branch) => /* @__PURE__ */ jsx(MenuItem, { value: branch.name, children: branch.name }, branch.name)) })
      ] })
    ] }),
    (selectedEndpoint === "add-term" || selectedEndpoint === "upsert-translation") && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        TextField,
        {
          fullWidth: true,
          margin: "normal",
          label: "Term Key",
          value: termText,
          onChange: (e) => setTermText(e.target.value),
          placeholder: "e.g., common.submit_button",
          required: true
        }
      ),
      /* @__PURE__ */ jsxs(Alert, { severity: "info", sx: { mt: 1 }, children: [
        "Note: Terms are added to the project's currently active branch (",
        selectedProject.currentBranchName,
        ")."
      ] })
    ] }),
    selectedEndpoint === "upsert-translation" && /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", gap: 2, flexWrap: { xs: "wrap", sm: "nowrap" }, mt: 1 }, children: [
      /* @__PURE__ */ jsxs(FormControl, { fullWidth: true, margin: "normal", children: [
        /* @__PURE__ */ jsx(InputLabel, { children: "Locale" }),
        /* @__PURE__ */ jsx(Select, { value: selectedLocale, label: "Locale", onChange: (e) => setSelectedLocale(e.target.value), required: true, children: selectedProject.languages.map((lang) => /* @__PURE__ */ jsx(MenuItem, { value: lang.code, children: lang.name }, lang.code)) })
      ] }),
      /* @__PURE__ */ jsx(
        TextField,
        {
          fullWidth: true,
          margin: "normal",
          label: "Translation Value",
          value: translationText,
          onChange: (e) => setTranslationText(e.target.value),
          placeholder: "e.g., Invia",
          required: true
        }
      )
    ] }),
    /* @__PURE__ */ jsx(
      Button,
      {
        variant: "contained",
        onClick: handleSendRequest,
        disabled: isSendDisabled,
        startIcon: isLoading ? /* @__PURE__ */ jsx(CircularProgress, { size: 20, color: "inherit" }) : /* @__PURE__ */ jsx(SendIcon, {}),
        sx: { mt: 2 },
        children: "Send Request"
      }
    ),
    /* @__PURE__ */ jsx(Divider, { sx: { my: 3 } }),
    /* @__PURE__ */ jsx(Typography, { variant: "h6", gutterBottom: true, children: "Result" }),
    isLoading && /* @__PURE__ */ jsx(Box, { sx: { display: "flex", justifyContent: "center", p: 4 }, children: /* @__PURE__ */ jsx(CircularProgress, {}) }),
    curlCommand && /* @__PURE__ */ jsx(ResponseBlock, { title: "cURL Command", content: curlCommand, language: "bash" }),
    error && /* @__PURE__ */ jsx(Alert, { severity: "error", sx: { mt: 2 }, children: error }),
    response && /* @__PURE__ */ jsxs(Box, { children: [
      /* @__PURE__ */ jsxs(Typography, { sx: { mt: 2 }, children: [
        "Status: ",
        /* @__PURE__ */ jsx(Chip, { label: `${response.status} ${response.statusText}`, color: response.status >= 200 && response.status < 300 ? "success" : "error", size: "small" })
      ] }),
      /* @__PURE__ */ jsx(ResponseBlock, { title: "Response Body", content: JSON.stringify(response.body, null, 2) })
    ] })
  ] }) });
});
var ApiTryOutView_default = ApiTryOutView;
export {
  ApiTryOutView_default as default
};
