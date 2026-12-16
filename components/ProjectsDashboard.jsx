import { jsx, jsxs } from "react/jsx-runtime";
import { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { Box, Typography, Button, Container, Tooltip } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useStores } from "../stores/StoreProvider";
import ProjectCard from "./ProjectCard";
import CreateProjectDialog from "./CreateProjectDialog";
import { UserRole } from "../types";
import { translate } from "../locale/index.js";
const ProjectsDashboard = observer(() => {
  const { uiStore, projectStore, authStore } = useStores();
  const { currentUser } = authStore;
  const t = (key) => translate(uiStore.uiLanguage, key);
  const adminProjectCount = useMemo(() => {
    if (!currentUser) return 0;
    return projectStore.projects.filter((p) => p.team[currentUser.id]?.role === UserRole.Admin).length;
  }, [projectStore.projects, currentUser]);
  const isProjectLimitReached = authStore.isUsageLimitsEnforced && adminProjectCount >= authStore.projectLimit;
  return /* @__PURE__ */ jsxs(Container, { maxWidth: "lg", sx: { pt: 4, pb: 4, flexGrow: 1, display: "flex", flexDirection: "column" }, children: [
    /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h4", component: "h1", sx: { fontWeight: "bold" }, children: t("app.projects") }),
      /* @__PURE__ */ jsx(Tooltip, { title: isProjectLimitReached ? `You have reached the maximum of ${authStore.projectLimit} projects.` : "", children: /* @__PURE__ */ jsxs("span", { children: [
        " ",
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "contained",
            startIcon: /* @__PURE__ */ jsx(AddIcon, {}),
            onClick: uiStore.openCreateProjectDialog,
            color: "secondary",
            disabled: isProjectLimitReached,
            children: t("app.newProject")
          }
        )
      ] }) })
    ] }),
    projectStore.projects.length > 0 ? (
      // FIX: Replaced MUI Grid with Box and flexbox for layout. The Grid component's props (`item`, `xs`, etc.) were causing TypeScript errors, possibly due to a type definition issue in the project's environment. This alternative achieves the same responsive layout. The spacing is replicated using negative margins on the container and padding on the items.
      /* @__PURE__ */ jsx(Box, { sx: { display: "flex", flexWrap: "wrap", mx: -2 }, children: projectStore.projects.map((project) => /* @__PURE__ */ jsx(Box, { sx: { width: { xs: "100%", sm: "50%", md: "33.3333%" }, p: 2 }, children: /* @__PURE__ */ jsx(ProjectCard, { project }) }, project.id)) })
    ) : /* @__PURE__ */ jsxs(Box, { sx: { flexGrow: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }, children: [
      /* @__PURE__ */ jsx(Typography, { variant: "h5", color: "text.secondary", children: t("app.noProjects") }),
      /* @__PURE__ */ jsx(Typography, { color: "text.secondary", sx: { mt: 1 }, children: t("app.noProjectsHint") })
    ] }),
    /* @__PURE__ */ jsx(CreateProjectDialog, {})
  ] });
});
var ProjectsDashboard_default = ProjectsDashboard;
export {
  ProjectsDashboard_default as default
};
