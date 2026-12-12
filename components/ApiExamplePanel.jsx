import { jsx, jsxs } from "react/jsx-runtime";
import React, { useMemo } from "react";
import { Box, Paper, Typography, Tooltip, IconButton } from "@mui/material";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
import { generateExampleFromSchema } from "./apiSpecUtils";
const JsonBlock = ({ title, data }) => {
  const [copied, setCopied] = React.useState(false);
  if (!data) {
    return null;
  }
  const textToCopy = JSON.stringify(data, null, 2);
  const handleCopy = () => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2e3);
  };
  return /* @__PURE__ */ jsxs(Box, { children: [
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
            maxHeight: "400px",
            overflow: "auto"
          },
          children: /* @__PURE__ */ jsx("code", { children: textToCopy })
        }
      )
    ] })
  ] });
};
const ApiExamplePanel = ({ details, spec }) => {
  const requestBodyExample = useMemo(() => {
    const schema = details.requestBody?.content?.["application/json"]?.schema;
    return schema ? generateExampleFromSchema(schema, spec) : null;
  }, [details, spec]);
  const responseExample = useMemo(() => {
    const successResponse = details.responses?.["200"] || details.responses?.["201"];
    const schema = successResponse?.content?.["application/json"]?.schema;
    return schema ? generateExampleFromSchema(schema, spec) : null;
  }, [details, spec]);
  return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexDirection: "column", gap: 2, height: "100%" }, children: [
    /* @__PURE__ */ jsx(JsonBlock, { title: "Request Body Example", data: requestBodyExample }),
    /* @__PURE__ */ jsx(JsonBlock, { title: "Response Example (Success)", data: responseExample })
  ] });
};
var ApiExamplePanel_default = ApiExamplePanel;
export {
  ApiExamplePanel_default as default
};
