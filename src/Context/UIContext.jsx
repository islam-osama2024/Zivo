import { createContext, useCallback, useContext, useMemo, useState } from "react";

// حالة واجهة مشتركة: درج السلة بيفتح من النافبار والتوست والتنقل السفلي
export const UIContext = createContext({ cartDrawerOpen: false, openCartDrawer: () => {}, closeCartDrawer: () => {} });

export function UIProvider({ children }) {
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const openCartDrawer = useCallback(() => setCartDrawerOpen(true), []);
  const closeCartDrawer = useCallback(() => setCartDrawerOpen(false), []);
  const value = useMemo(
    () => ({ cartDrawerOpen, openCartDrawer, closeCartDrawer }),
    [cartDrawerOpen, openCartDrawer, closeCartDrawer]);
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const useUI = () => useContext(UIContext);
