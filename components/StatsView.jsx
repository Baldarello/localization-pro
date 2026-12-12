import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { Box, Typography, Paper, Tooltip } from "@mui/material";
import { useStores } from "../stores/StoreProvider";
const calculateCommitChanges = (commit, parentCommit) => {
  const parentTerms = parentCommit?.terms || [];
  const currentTerms = commit.terms;
  const parentTermsMap = new Map(parentTerms.map((t) => [t.id, t]));
  const currentTermsMap = new Map(currentTerms.map((t) => [t.id, t]));
  let added = 0;
  let removed = 0;
  let modified = 0;
  const allTermIds = /* @__PURE__ */ new Set([...parentTerms.map((t) => t.id), ...currentTerms.map((t) => t.id)]);
  for (const termId of allTermIds) {
    const parentTerm = parentTermsMap.get(termId);
    const currentTerm = currentTermsMap.get(termId);
    if (currentTerm && !parentTerm) {
      added++;
    } else if (!currentTerm && parentTerm) {
      removed++;
    } else if (currentTerm && parentTerm) {
      let hasChanged = false;
      if (currentTerm.text !== parentTerm.text) hasChanged = true;
      if ((currentTerm.context || "") !== (parentTerm.context || "")) hasChanged = true;
      if (!hasChanged) {
        const allLangCodes = /* @__PURE__ */ new Set([...Object.keys(currentTerm.translations), ...Object.keys(parentTerm.translations)]);
        for (const langCode of allLangCodes) {
          if ((currentTerm.translations[langCode] || "") !== (parentTerm.translations[langCode] || "")) {
            hasChanged = true;
            break;
          }
        }
      }
      if (hasChanged) modified++;
    }
  }
  return { added, modified, removed };
};
const StatsView = observer(() => {
  const { projectStore } = useStores();
  const { currentBranch } = projectStore;
  const commitStats = useMemo(() => {
    if (!currentBranch || !currentBranch.commits || currentBranch.commits.length === 0) {
      return [];
    }
    const stats = [];
    for (let i = 0; i < currentBranch.commits.length; i++) {
      const commit = currentBranch.commits[i];
      const parentCommit = currentBranch.commits[i + 1] || null;
      const changes = calculateCommitChanges(commit, parentCommit);
      const totalChanges = changes.added + changes.modified + changes.removed;
      if (totalChanges > 0 || i === currentBranch.commits.length - 1) {
        stats.push({
          commit,
          changes,
          totalChanges
        });
      }
    }
    return stats.reverse();
  }, [currentBranch]);
  const maxChanges = useMemo(() => {
    if (commitStats.length === 0) return 1;
    return Math.max(1, ...commitStats.map((s) => s.totalChanges));
  }, [commitStats]);
  if (!currentBranch) {
    return /* @__PURE__ */ jsx(Box, { sx: { p: 3, display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }, children: /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No branch selected." }) });
  }
  if (commitStats.length === 0) {
    return /* @__PURE__ */ jsx(Box, { sx: { p: 3, display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }, children: /* @__PURE__ */ jsx(Typography, { color: "text.secondary", children: "No commit history with term changes to display for this branch." }) });
  }
  return /* @__PURE__ */ jsxs(Box, { sx: { p: 3, height: "100%", overflowY: "auto", display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ jsxs(Typography, { variant: "h5", gutterBottom: true, children: [
      'Commit Activity for "',
      currentBranch.name,
      '"'
    ] }),
    /* @__PURE__ */ jsxs(Paper, { variant: "outlined", sx: { p: 3, flexGrow: 1, display: "flex", flexDirection: "column", gap: 2 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "subtitle1", gutterBottom: true, children: "Changes per Commit" }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "flex-end", gap: "1px", width: "100%", height: "300px", borderBottom: 1, borderColor: "divider", position: "relative", pl: 5, pr: 2 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { position: "absolute", top: -8, left: 0, height: "calc(100% + 8px)", display: "flex", flexDirection: "column", justifyContent: "space-between", alignItems: "flex-end", width: 35 }, children: [
          /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", children: maxChanges }),
          /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", children: "0" })
        ] }),
        commitStats.map(({ commit, changes, totalChanges }) => {
          const barHeight = totalChanges / maxChanges * 100;
          const addedHeight = changes.added / totalChanges * 100 || 0;
          const modifiedHeight = changes.modified / totalChanges * 100 || 0;
          const tooltipContent = /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsx(Typography, { variant: "body2", sx: { fontWeight: "bold" }, children: commit.message.split("\n")[0] }),
            /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "inherit", children: new Date(commit.timestamp).toLocaleDateString() }),
            /* @__PURE__ */ jsxs(Box, { sx: { mt: 1 }, children: [
              /* @__PURE__ */ jsxs(Typography, { variant: "caption", sx: { color: "#66bb6a" }, display: "block", children: [
                "Added: ",
                changes.added
              ] }),
              /* @__PURE__ */ jsxs(Typography, { variant: "caption", sx: { color: "#ffa726" }, display: "block", children: [
                "Modified: ",
                changes.modified
              ] }),
              /* @__PURE__ */ jsxs(Typography, { variant: "caption", sx: { color: "#ef5350" }, display: "block", children: [
                "Removed: ",
                changes.removed
              ] })
            ] })
          ] });
          return /* @__PURE__ */ jsx(Tooltip, { title: tooltipContent, placement: "top", arrow: true, children: /* @__PURE__ */ jsxs(Box, { sx: { flex: 1, height: `${barHeight}%`, minWidth: "10px", display: "flex", flexDirection: "column", bgcolor: "action.hover", cursor: "pointer", "&:hover": { bgcolor: "action.selected" } }, children: [
            /* @__PURE__ */ jsx(Box, { sx: { height: `${addedHeight}%`, bgcolor: "success.main", width: "100%" } }),
            /* @__PURE__ */ jsx(Box, { sx: { height: `${modifiedHeight}%`, bgcolor: "warning.main", width: "100%" } }),
            /* @__PURE__ */ jsx(Box, { sx: { flexGrow: 1, bgcolor: "error.main", width: "100%" } })
          ] }) }, commit.id);
        })
      ] }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "space-between", pl: 5, pr: 2 }, children: [
        /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", children: commitStats.length > 0 ? new Date(commitStats[0].commit.timestamp).toLocaleDateString() : "" }),
        /* @__PURE__ */ jsx(Typography, { variant: "caption", color: "text.secondary", children: commitStats.length > 1 ? new Date(commitStats[commitStats.length - 1].commit.timestamp).toLocaleDateString() : "" })
      ] }),
      /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "center", gap: 2, mt: 2 }, children: [
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
          /* @__PURE__ */ jsx(Box, { sx: { width: 12, height: 12, bgcolor: "success.main", borderRadius: "2px" } }),
          /* @__PURE__ */ jsx(Typography, { variant: "caption", children: "Added" })
        ] }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
          /* @__PURE__ */ jsx(Box, { sx: { width: 12, height: 12, bgcolor: "warning.main", borderRadius: "2px" } }),
          /* @__PURE__ */ jsx(Typography, { variant: "caption", children: "Modified" })
        ] }),
        /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", alignItems: "center", gap: 0.5 }, children: [
          /* @__PURE__ */ jsx(Box, { sx: { width: 12, height: 12, bgcolor: "error.main", borderRadius: "2px" } }),
          /* @__PURE__ */ jsx(Typography, { variant: "caption", children: "Removed" })
        ] })
      ] })
    ] })
  ] });
});
var StatsView_default = StatsView;
export {
  StatsView_default as default
};
