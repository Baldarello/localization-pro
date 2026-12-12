import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo, useCallback } from "react";
import { observer } from "mobx-react-lite";
import { Box, Typography } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { useStores } from "../stores/StoreProvider";
import { UserRole } from "../types";
import { getFlagCode } from "../constants";
const ReviewView = observer(() => {
  const { projectStore, authStore } = useStores();
  const { selectedProject: project, updateTranslation, currentBranchTerms, isCurrentBranchLocked } = projectStore;
  const currentUser = authStore.currentUser;
  if (!project || !currentUser) return null;
  const userPermissions = useMemo(() => {
    const role = project.team[currentUser.id]?.role;
    if (role === UserRole.Admin) {
      return project.languages.map((l) => l.code);
    }
    return project.team[currentUser.id]?.languages || [];
  }, [project.team, project.languages, currentUser.id]);
  const languagesToDisplay = useMemo(() => {
    const role = project.team[currentUser.id]?.role;
    if (role === UserRole.Admin || role === UserRole.Editor) {
      return project.languages;
    }
    return project.languages.filter((lang) => userPermissions.includes(lang.code));
  }, [project.languages, project.team, currentUser.id, userPermissions]);
  const columns = useMemo(() => [
    {
      field: "termKey",
      headerName: "Term Key",
      width: 250,
      editable: false,
      renderCell: (params) => /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { fontWeight: 500 }, children: params.value })
    },
    ...languagesToDisplay.map((lang) => ({
      field: lang.code,
      headerName: lang.name,
      minWidth: 200,
      flex: 1,
      editable: userPermissions.includes(lang.code) && !isCurrentBranchLocked,
      renderHeader: (params) => /* @__PURE__ */ jsxs(Box, { component: "span", sx: { display: "flex", alignItems: "center", fontWeight: "bold" }, children: [
        /* @__PURE__ */ jsx(Box, { component: "span", className: `flag-icon flag-icon-${getFlagCode(lang.code)}`, sx: { mr: 1, mt: "-2px" } }),
        params.colDef.headerName
      ] })
    }))
  ], [languagesToDisplay, userPermissions, isCurrentBranchLocked]);
  const rows = useMemo(() => currentBranchTerms.map((term) => {
    const row = { id: term.id, termKey: term.text };
    project.languages.forEach((lang) => {
      row[lang.code] = term.translations[lang.code] || "";
    });
    return row;
  }), [currentBranchTerms, project.languages]);
  const processRowUpdate = useCallback((newRow, oldRow) => {
    for (const lang of project.languages) {
      if (newRow[lang.code] !== oldRow[lang.code]) {
        updateTranslation(project.id, newRow.id, lang.code, newRow[lang.code]);
      }
    }
    return newRow;
  }, [project.id, project.languages, updateTranslation]);
  const noRowsOverlay = useMemo(() => () => /* @__PURE__ */ jsx(Box, { sx: { height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No terms have been added to this project yet." }) }), []);
  const slots = useMemo(() => ({
    noRowsOverlay
  }), [noRowsOverlay]);
  const getRowHeight = useCallback(() => "auto", []);
  return /* @__PURE__ */ jsx(Box, { sx: { height: "100%", width: "100%", p: 2 }, children: /* @__PURE__ */ jsx(
    DataGrid,
    {
      rows,
      columns,
      getRowHeight,
      processRowUpdate,
      sx: {
        border: "none",
        "& .MuiDataGrid-cell--editable": {
          bgcolor: "action.hover"
        },
        // Vertically center content and allow text wrapping
        "& .MuiDataGrid-cell": {
          py: 1.5,
          display: "flex",
          alignItems: "center",
          lineHeight: 1.4,
          whiteSpace: "normal",
          wordBreak: "break-word"
        }
      },
      slots
    }
  ) });
});
var ReviewView_default = ReviewView;
export {
  ReviewView_default as default
};
