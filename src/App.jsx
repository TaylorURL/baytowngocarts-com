import { useEffect } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./components/routes/AppRoutes.jsx";
import ScrollToTop from "./components/shell/ScrollToTop.jsx";
import { ToastProvider } from "./context/toasts/ToastContext.jsx";
import { useCart } from "./hooks/carts/useCart.js";

export default function App() {
  // Rehydrate after the first commit, so hydration sees the same empty cart the
  // prerendered header was built with.
  useEffect(() => {
    useCart.persist.rehydrate();
  }, []);

  return (
    <Router>
      <ToastProvider>
        <ScrollToTop />
        <AppRoutes />
      </ToastProvider>
    </Router>
  );
}
