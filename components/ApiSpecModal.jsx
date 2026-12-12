import { jsx, jsxs } from "react/jsx-runtime";
import { useState, useMemo, useEffect } from "react";
import { observer } from "mobx-react-lite";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  DialogActions,
  Button,
  Tabs,
  Tab,
  Chip,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  CircularProgress,
  TextField,
  InputAdornment,
  useMediaQuery
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CodeIcon from "@mui/icons-material/Code";
import SearchIcon from "@mui/icons-material/Search";
import { useStores } from "../stores/StoreProvider";
import ApiCodeSnippets from "./ApiCodeSnippets";
import ApiExamplePanel from "./ApiExamplePanel";
import ApiTryOutView from "./ApiTryOutView";
const PROD_API_BASE_URL = "https://localizationpro-api.tnl.one";
const getMethodColor = (method) => {
  switch (method.toUpperCase()) {
    case "GET":
      return "success";
    case "POST":
      return "primary";
    case "PUT":
      return "warning";
    case "DELETE":
      return "error";
    default:
      return "default";
  }
};
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return /* @__PURE__ */ jsx("div", { role: "tabpanel", hidden: value !== index, id: `spec-tabpanel-${index}`, "aria-labelledby": `spec-tab-${index}`, style: { height: "100%" }, ...other, children: value === index && /* @__PURE__ */ jsx(Box, { sx: { height: "100%", overflow: "hidden", ...props.sx }, children }) });
}
const EndpointContent = ({ path, method, details, spec }) => {
  return /* @__PURE__ */ jsxs(Box, { children: [
    /* @__PURE__ */ jsxs(Box, { sx: { mb: 3 }, children: [
      /* @__PURE__ */ jsx(Chip, { label: method.toUpperCase(), color: getMethodColor(method), sx: { fontWeight: "bold", mb: 1 } }),
      /* @__PURE__ */ jsx(Typography, { variant: "h4", component: "h2", sx: { fontFamily: "monospace", wordBreak: "break-all" }, children: path }),
      /* @__PURE__ */ jsx(Typography, { variant: "h6", component: "h3", color: "text.secondary", sx: { mt: 1 }, children: details.summary })
    ] }),
    details.parameters && /* @__PURE__ */ jsxs(Box, { sx: { mb: 3 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h6", gutterBottom: true, sx: { fontWeight: "bold" }, children: "Parameters" }),
      /* @__PURE__ */ jsx(TableContainer, { component: Paper, variant: "outlined", children: /* @__PURE__ */ jsxs(Table, { size: "small", children: [
        /* @__PURE__ */ jsx(TableHead, { children: /* @__PURE__ */ jsxs(TableRow, { children: [
          /* @__PURE__ */ jsx(TableCell, { children: "Name" }),
          /* @__PURE__ */ jsx(TableCell, { children: "In" }),
          /* @__PURE__ */ jsx(TableCell, { children: "Required" }),
          /* @__PURE__ */ jsx(TableCell, { children: "Type" })
        ] }) }),
        /* @__PURE__ */ jsx(TableBody, { children: details.parameters.map((param) => /* @__PURE__ */ jsxs(TableRow, { children: [
          /* @__PURE__ */ jsx(TableCell, { sx: { fontFamily: "monospace" }, children: param.name }),
          /* @__PURE__ */ jsx(TableCell, { children: param.in }),
          /* @__PURE__ */ jsx(TableCell, { children: param.required ? "Yes" : "No" }),
          /* @__PURE__ */ jsx(TableCell, { sx: { fontFamily: "monospace" }, children: param.schema.type })
        ] }, param.name)) })
      ] }) })
    ] }),
    details.responses && /* @__PURE__ */ jsxs(Box, { sx: { mb: 3 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h6", gutterBottom: true, sx: { fontWeight: "bold" }, children: "Responses" }),
      /* @__PURE__ */ jsx(TableContainer, { component: Paper, variant: "outlined", children: /* @__PURE__ */ jsxs(Table, { size: "small", children: [
        /* @__PURE__ */ jsx(TableHead, { children: /* @__PURE__ */ jsxs(TableRow, { children: [
          /* @__PURE__ */ jsx(TableCell, { children: "Code" }),
          /* @__PURE__ */ jsx(TableCell, { children: "Description" })
        ] }) }),
        /* @__PURE__ */ jsx(TableBody, { children: Object.entries(details.responses).map(([code, response]) => /* @__PURE__ */ jsxs(TableRow, { children: [
          /* @__PURE__ */ jsx(TableCell, { children: code }),
          /* @__PURE__ */ jsx(TableCell, { children: response.description })
        ] }, code)) })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexWrap: "wrap", mx: -1.5 }, children: [
      /* @__PURE__ */ jsx(Box, { sx: { width: { xs: "100%", lg: "50%" }, p: 1.5 }, children: /* @__PURE__ */ jsx(ApiCodeSnippets, { path, method, details, spec }) }),
      /* @__PURE__ */ jsx(Box, { sx: { width: { xs: "100%", lg: "50%" }, p: 1.5 }, children: /* @__PURE__ */ jsx(ApiExamplePanel, { details, spec }) })
    ] })
  ] });
};
const ApiReferenceView = () => {
  const [spec, setSpec] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  useEffect(() => {
    const fetchSpec = async () => {
      try {
        const specUrl = `${PROD_API_BASE_URL}/openapi.json`;
        const response = await fetch(specUrl);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        setSpec(data);
      } catch (e) {
        console.error("Failed to load API spec:", e);
        setError("Could not load API specification. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSpec();
  }, []);
  const groupedPaths = useMemo(() => {
    if (!spec) return {};
    const groups = {};
    for (const [path, methods] of Object.entries(spec.paths)) {
      for (const [method, details] of Object.entries(methods)) {
        const tag = details.tags?.[0] || "Default";
        if (!groups[tag]) groups[tag] = [];
        groups[tag].push({ path, method, details });
      }
    }
    return groups;
  }, [spec]);
  const filteredTags = useMemo(() => {
    if (!spec) return [];
    if (!searchTerm.trim()) return spec.tags;
    const lowerCaseSearch = searchTerm.toLowerCase();
    const visibleEndpoints = /* @__PURE__ */ new Set();
    Object.values(groupedPaths).flat().forEach(({ path, method, details }) => {
      if (path.toLowerCase().includes(lowerCaseSearch) || (details.summary || "").toLowerCase().includes(lowerCaseSearch)) {
        visibleEndpoints.add(`${method}-${path}`);
      }
    });
    return spec.tags.filter(
      (tag) => groupedPaths[tag.name]?.some(({ path, method }) => visibleEndpoints.has(`${method}-${path}`))
    );
  }, [spec, searchTerm, groupedPaths]);
  if (isLoading) {
    return /* @__PURE__ */ jsx(Box, { sx: { display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }, children: /* @__PURE__ */ jsx(CircularProgress, {}) });
  }
  if (error) {
    return /* @__PURE__ */ jsx(Box, { sx: { p: 3 }, children: /* @__PURE__ */ jsx(Typography, { color: "error", children: error }) });
  }
  if (!spec) return null;
  const currentEndpointDetails = selectedEndpoint ? spec.paths[selectedEndpoint.path]?.[selectedEndpoint.method] : null;
  return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", height: "100%", flexDirection: { xs: "column", sm: "row" } }, children: [
    /* @__PURE__ */ jsxs(Box, { sx: { width: { xs: "100%", sm: 320 }, flexShrink: 0, borderRight: { sm: 1 }, borderBottom: { xs: 1, sm: "none" }, borderColor: "divider", display: "flex", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsx(Box, { sx: { p: 2, borderBottom: 1, borderColor: "divider" }, children: /* @__PURE__ */ jsx(
        TextField,
        {
          fullWidth: true,
          size: "small",
          placeholder: "Search endpoints...",
          value: searchTerm,
          onChange: (e) => setSearchTerm(e.target.value),
          InputProps: { startAdornment: /* @__PURE__ */ jsx(InputAdornment, { position: "start", children: /* @__PURE__ */ jsx(SearchIcon, {}) }) }
        }
      ) }),
      /* @__PURE__ */ jsx(Box, { sx: { overflow: "auto" }, children: /* @__PURE__ */ jsx(List, { dense: true, children: filteredTags.map((tag) => {
        const endpoints = groupedPaths[tag.name]?.filter(
          ({ path, details }) => !searchTerm || path.toLowerCase().includes(searchTerm.toLowerCase()) || (details.summary || "").toLowerCase().includes(searchTerm.toLowerCase())
        );
        if (!endpoints || endpoints.length === 0) return null;
        return /* @__PURE__ */ jsxs("li", { children: [
          /* @__PURE__ */ jsx(ListSubheader, { sx: { bgcolor: "background.paper", py: 1, textTransform: "uppercase", letterSpacing: "1px" }, children: tag.name }),
          endpoints.map(({ path, method, details }) => /* @__PURE__ */ jsxs(
            ListItemButton,
            {
              selected: selectedEndpoint?.path === path && selectedEndpoint?.method === method,
              onClick: () => setSelectedEndpoint({ path, method }),
              sx: { pl: 4 },
              children: [
                /* @__PURE__ */ jsx(Chip, { label: method.toUpperCase(), color: getMethodColor(method), size: "small", sx: { width: 60, mr: 1.5, fontWeight: "bold", fontSize: "0.7rem" } }),
                /* @__PURE__ */ jsx(ListItemText, { primary: details.summary, primaryTypographyProps: { sx: { fontSize: "0.875rem", whiteSpace: "nowrap" } } })
              ]
            },
            `${method}-${path}`
          ))
        ] }, tag.name);
      }) }) })
    ] }),
    /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1, p: { xs: 2, sm: 3 }, overflowY: "auto" }, children: currentEndpointDetails ? /* @__PURE__ */ jsx(EndpointContent, { details: currentEndpointDetails, path: selectedEndpoint.path, method: selectedEndpoint.method, spec }) : /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "center", alignItems: "center", height: "100%", flexDirection: "column", textAlign: "center" }, children: [
      /* @__PURE__ */ jsx(CodeIcon, { sx: { fontSize: 60, color: "text.disabled", mb: 2 } }),
      /* @__PURE__ */ jsx(Typography, { variant: "h6", color: "text.secondary", children: "Select an endpoint from the menu" }),
      /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "API details and code examples will be displayed here." })
    ] }) })
  ] });
};
const RawSpecView = () => {
  const [rawSpec, setRawSpec] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const specUrl = `${PROD_API_BASE_URL}/openapi.json`;
    fetch(specUrl).then((res) => res.json()).then((data) => {
      const formattedSpec = JSON.stringify(data, null, 2);
      setRawSpec(formattedSpec);
    }).catch((e) => console.error("Failed to load raw JSON spec:", e)).finally(() => setIsLoading(false));
  }, []);
  return /* @__PURE__ */ jsx(Box, { sx: { height: "100%", overflow: "auto", bgcolor: "background.default" }, children: isLoading ? /* @__PURE__ */ jsx(Box, { sx: { display: "flex", justifyContent: "center", p: 4 }, children: /* @__PURE__ */ jsx(CircularProgress, {}) }) : /* @__PURE__ */ jsx(Box, { component: "pre", sx: { p: 2, m: 0, whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: "0.8rem", lineHeight: 1.5 }, children: rawSpec.trim() }) });
};
const ApiSpecModal = observer(() => {
  const { uiStore } = useStores();
  const [tab, setTab] = useState(0);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  return /* @__PURE__ */ jsxs(Dialog, { open: uiStore.isApiSpecModalOpen, onClose: uiStore.closeApiSpecModal, fullWidth: true, maxWidth: "xl", scroll: "paper", fullScreen: isMobile, sx: { "& .MuiDialog-paper": { height: isMobile ? "100%" : "90vh" } }, children: [
    /* @__PURE__ */ jsxs(DialogTitle, { sx: { display: "flex", justifyContent: "space-between", alignItems: "center" }, children: [
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 1 }, children: [
        /* @__PURE__ */ jsx(CodeIcon, {}),
        /* @__PURE__ */ jsx(Typography, { variant: "h6", children: "API Specification (OpenAPI 3.0)" })
      ] }),
      /* @__PURE__ */ jsx(IconButton, { onClick: uiStore.closeApiSpecModal, children: /* @__PURE__ */ jsx(CloseIcon, {}) })
    ] }),
    /* @__PURE__ */ jsxs(DialogContent, { dividers: true, sx: { p: 0, display: "flex", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsx(Box, { sx: { borderBottom: 1, borderColor: "divider", px: 3, flexShrink: 0 }, children: /* @__PURE__ */ jsxs(Tabs, { value: tab, onChange: (e, v) => setTab(v), "aria-label": "api spec tabs", children: [
        /* @__PURE__ */ jsx(Tab, { label: "API Reference", id: "spec-tab-0", "aria-controls": "spec-tabpanel-0" }),
        /* @__PURE__ */ jsx(Tab, { label: "Try It Out", id: "spec-tab-1", "aria-controls": "spec-tabpanel-1" }),
        /* @__PURE__ */ jsx(Tab, { label: "Raw Spec (JSON)", id: "spec-tab-2", "aria-controls": "spec-tabpanel-2" })
      ] }) }),
      /* @__PURE__ */ jsxs(Box, { sx: { flexGrow: 1, overflow: "hidden" }, children: [
        /* @__PURE__ */ jsx(TabPanel, { value: tab, index: 0, children: /* @__PURE__ */ jsx(ApiReferenceView, {}) }),
        /* @__PURE__ */ jsx(TabPanel, { value: tab, index: 1, children: /* @__PURE__ */ jsx(ApiTryOutView, {}) }),
        /* @__PURE__ */ jsx(TabPanel, { value: tab, index: 2, children: /* @__PURE__ */ jsx(RawSpecView, {}) })
      ] })
    ] }),
    /* @__PURE__ */ jsx(DialogActions, { children: /* @__PURE__ */ jsx(Button, { onClick: uiStore.closeApiSpecModal, children: "Close" }) })
  ] });
});
var ApiSpecModal_default = ApiSpecModal;
export {
  ApiSpecModal_default as default
};
