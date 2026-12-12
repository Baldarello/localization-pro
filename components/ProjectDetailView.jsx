import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { observer } from "mobx-react-lite";
import { Box, Tabs, Tab, Paper, useMediaQuery } from "@mui/material";
import { useStores } from "../stores/StoreProvider";
import { UserRole } from "../types";
import TeamManager from "./TeamManager";
import TermList from "./TermList";
import TranslationPanel from "./TranslationPanel";
import ReviewView from "./ReviewView";
import BranchManagerDialog from "./BranchManagerDialog";
import HistoryView from "./HistoryView";
import StatsView from "./StatsView";
import TranslateIcon from "@mui/icons-material/Translate";
import TableChartOutlinedIcon from "@mui/icons-material/TableChartOutlined";
import HistoryIcon from "@mui/icons-material/History";
import BarChartIcon from "@mui/icons-material/BarChart";
function TabPanel(props) {
  const { children, value, index, ...other } = props;
  return /* @__PURE__ */ jsx(
    "div",
    {
      role: "tabpanel",
      hidden: value !== index,
      id: `view-tabpanel-${index}`,
      "aria-labelledby": `view-tab-${index}`,
      style: { height: "100%" },
      ...other,
      children: value === index && /* @__PURE__ */ jsx(Box, { sx: { height: "100%", display: "flex", flexDirection: "column" }, children })
    }
  );
}
const ProjectDetailView = observer(() => {
  const { projectStore } = useStores();
  const [tabValue, setTabValue] = useState(0);
  const isMobile = useMediaQuery((theme) => theme.breakpoints.down("sm"));
  const { selectedProject: project, currentUserRole, selectedTermId } = projectStore;
  useEffect(() => {
    if (tabValue === 2) {
      projectStore.refreshCurrentProject();
    }
  }, [tabValue, projectStore]);
  if (!project) return null;
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };
  const renderTranslateView = () => {
    if (isMobile) {
      return selectedTermId ? /* @__PURE__ */ jsx(TranslationPanel, {}) : /* @__PURE__ */ jsx(TermList, {});
    }
    return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", flexGrow: 1, overflow: "hidden" }, children: [
      /* @__PURE__ */ jsx(TermList, {}),
      /* @__PURE__ */ jsx(TranslationPanel, {})
    ] });
  };
  return /* @__PURE__ */ jsxs(Box, { sx: { display: "flex", height: "100%", overflow: "hidden" }, children: [
    /* @__PURE__ */ jsxs(Box, { component: "main", sx: { flexGrow: 1, display: "flex", flexDirection: "column", overflow: "hidden" }, children: [
      /* @__PURE__ */ jsx(Paper, { square: true, elevation: 0, sx: { borderBottom: 1, borderColor: "divider", flexShrink: 0 }, children: /* @__PURE__ */ jsxs(Tabs, { value: tabValue, onChange: handleTabChange, "aria-label": "project view tabs", variant: isMobile ? "scrollable" : "fullWidth", scrollButtons: "auto", allowScrollButtonsMobile: true, children: [
        /* @__PURE__ */ jsx(Tab, { icon: /* @__PURE__ */ jsx(TranslateIcon, {}), iconPosition: "start", label: "Translate", id: "view-tab-0", "aria-controls": "view-tabpanel-0", sx: { py: 2 }, title: "Focused view for one term at a time." }),
        /* @__PURE__ */ jsx(Tab, { icon: /* @__PURE__ */ jsx(TableChartOutlinedIcon, {}), iconPosition: "start", label: "Simple Grid", id: "view-tab-1", "aria-controls": "view-tabpanel-1", sx: { py: 2 }, title: "Quickly edit all translations in a simple grid." }),
        /* @__PURE__ */ jsx(Tab, { icon: /* @__PURE__ */ jsx(HistoryIcon, {}), iconPosition: "start", label: "History", id: "view-tab-2", "aria-controls": "view-tabpanel-2", sx: { py: 2 }, title: "View commit history for this branch." }),
        /* @__PURE__ */ jsx(Tab, { icon: /* @__PURE__ */ jsx(BarChartIcon, {}), iconPosition: "start", label: "Stats", id: "view-tab-3", "aria-controls": "view-tabpanel-3", sx: { py: 2 }, title: "View project statistics and commit activity." })
      ] }) }),
      /* @__PURE__ */ jsxs(Box, { sx: { flexGrow: 1, overflow: "hidden" }, children: [
        /* @__PURE__ */ jsx(TabPanel, { value: tabValue, index: 0, children: renderTranslateView() }),
        /* @__PURE__ */ jsx(TabPanel, { value: tabValue, index: 1, children: /* @__PURE__ */ jsx(ReviewView, {}) }),
        /* @__PURE__ */ jsx(TabPanel, { value: tabValue, index: 2, children: /* @__PURE__ */ jsx(HistoryView, {}) }),
        /* @__PURE__ */ jsx(TabPanel, { value: tabValue, index: 3, children: /* @__PURE__ */ jsx(StatsView, {}) })
      ] })
    ] }),
    projectStore.selectedProject && currentUserRole === UserRole.Admin && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(TeamManager, {}),
      /* @__PURE__ */ jsx(BranchManagerDialog, {})
    ] })
  ] });
});
var ProjectDetailView_default = ProjectDetailView;
export {
  ProjectDetailView_default as default
};
