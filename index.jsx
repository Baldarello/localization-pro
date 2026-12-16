import { jsx } from "react/jsx-runtime";
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { RootStore } from "./stores/RootStore";
import { StoreProvider } from "./stores/StoreProvider";
import "flag-icon-css/css/flag-icons.min.css";
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    setTimeout(() => {
      const swUrl = `${window.location.origin}/sw.js`;
      navigator.serviceWorker.register(swUrl).then((registration) => {
        console.log("Service Worker registered with scope:", registration.scope);
      }).catch((err) => {
        console.warn("Service Worker registration failed:", err);
      });
    }, 0);
  });
}
const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}
const rootStore = new RootStore();
const root = ReactDOM.createRoot(rootElement);
root.render(
  /* @__PURE__ */ jsx(React.StrictMode, { children: /* @__PURE__ */ jsx(StoreProvider, { store: rootStore, children: /* @__PURE__ */ jsx(App, {}) }) })
);
