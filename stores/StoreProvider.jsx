import { jsx } from "react/jsx-runtime";
import React from "react";
const StoreContext = React.createContext(void 0);
const StoreProvider = ({ children, store }) => {
  return /* @__PURE__ */ jsx(StoreContext.Provider, { value: store, children });
};
const useStores = () => {
  const context = React.useContext(StoreContext);
  if (context === void 0) {
    throw new Error("useStores must be used within a StoreProvider");
  }
  return context;
};
export {
  StoreContext,
  StoreProvider,
  useStores
};
