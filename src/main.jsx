import "./i18n/i18n";
import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import App from "./App";

import { ThemeProvider } from "./Context/ThemeContext";
import AuthContextProvider from "./Context/AuthContext";
import { CartProvider } from "./Context/CartContext";
import { WishlistProvider } from "./Context/WishlistContext";
import { UIProvider } from "./Context/UIContext";
import ErrorBoundary from "./Components/ErrorBoundary/ErrorBoundary";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// نسخة واحدة من كل Provider هنا بس: Auth بره، وCart/Wishlist جواه
// عشان يقرأوا نفس جلسة الدخول اللي باقي الصفحات شايفاها
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60000, // 1 minute
      gcTime: 300000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider>
      <AuthContextProvider>
        <QueryClientProvider client={queryClient}>
          <CartProvider>
            <WishlistProvider>
              <UIProvider>
                <ErrorBoundary>
                  <App />
                </ErrorBoundary>
              </UIProvider>
            </WishlistProvider>
          </CartProvider>
        </QueryClientProvider>
      </AuthContextProvider>
    </ThemeProvider>
  </React.StrictMode>
);