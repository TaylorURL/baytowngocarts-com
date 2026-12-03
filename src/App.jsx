import { useEffect } from "react";
import { BrowserRouter as Router } from "react-router-dom";
import AppRoutes from "./components/routes/AppRoutes.jsx";
import ScrollToTop from "./components/shell/ScrollToTop.jsx";
import { ToastProvider } from "./context/toasts/ToastContext.jsx";
import { useCart } from "./hooks/carts/useCart.js";

export default function App() {
  // After the first commit, so the render that attaches to a prerendered page
  // sees the same empty cart its header was built with.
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
