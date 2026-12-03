import { useContext } from "react";
import { ToastContext } from "../../context/toasts/ToastContext.jsx";

/** Raises a toast: notify(text, "success" | "error"). */
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast was called outside ToastProvider");
  }
  return ctx;
}
