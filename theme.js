import { createTheme, lighten } from "@mui/material/styles";
const themes = {
  default: {
    primary: { main: "#1976d2" },
    secondary: { main: "#f50057" }
  },
  teal: {
    primary: { main: "#009688" },
    secondary: { main: "#ffc107" }
  },
  purple: {
    primary: { main: "#673ab7" },
    secondary: { main: "#ff9800" }
  },
  green: {
    primary: { main: "#4caf50" },
    secondary: { main: "#3f51b5" }
  },
  red: {
    primary: { main: "#f44336" },
    secondary: { main: "#607d8b" }
  },
  cyan: {
    primary: { main: "#00bcd4" },
    secondary: { main: "#cddc39" }
  }
};
// WCAG AA: testo bianco sul colore serve contrasto >= 4.5:1 (L <= 0.1833), altrimenti nero.
const luminance = (hex) => {
  const c = hex.replace("#", "");
  const rgb = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
};
const withContrastText = (color) => ({ main: color.main, contrastText: luminance(color.main) > 0.179 ? "rgba(0,0,0,0.87)" : "#fff" });
const createAppTheme = (mode, themeName) => {
  const t = themes[themeName] || themes.default;
  // In dark mode i colori brand scuri (es. #1976d2, #f50057) hanno poco contrasto sullo sfondo:
  // si usa una variante schiarita, cosi' AppBar/bottoni/progress restano leggibili.
  const dark = mode === "dark";
  return createTheme({
  palette: {
    mode,
    primary: withContrastText({ main: dark ? lighten(t.primary.main, 0.45) : t.primary.main }),
    secondary: withContrastText({ main: dark ? lighten(t.secondary.main, 0.45) : t.secondary.main }),
    ...dark ? {
      background: {
        default: "#121212",
        paper: "#1e1e1e"
      },
      text: {
        primary: "rgba(255,255,255,0.95)",
        secondary: "rgba(255,255,255,0.72)"
      },
      divider: "rgba(255,255,255,0.14)",
      action: {
        hover: "rgba(255,255,255,0.08)",
        selected: "rgba(255,255,255,0.16)"
      }
    } : {
      background: {
        default: "#f5f5f5",
        // grey[100]
        paper: "#ffffff"
      }
    }
  },
  typography: {
    fontFamily: "Roboto, sans-serif"
  },
  components: {
    MuiAppBar: {
      styleOverrides: {
        root: {
          borderRadius: 0
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12
        }
      }
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          borderRight: "none"
        }
      }
    }
  }
  });
};
export {
  createAppTheme,
  themes
};
