import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Icon from "../../components/ui/Icon.jsx";

/* Toasts report the result of an action without shifting the page.
   Errors are announced at once and stay longer; successes are polite and clear sooner. */

export const ToastContext = createContext(null);

/* Long enough for the exit transition to finish before the row is removed. */
const EXIT_MS = 220;

const TONES = {
  success: {
    icon: "check",
    ground: "bg-asphalt-900",
    accent: "text-green-500",
    edge: "border-green-500",
    life: 4000,
    live: "polite",
    role: "status",
  },
  error: {
    icon: "alert-circle",
    ground: "bg-asphalt-900",
    accent: "text-race-400",
    edge: "border-race-500",
    life: 6500,
    live: "assertive",
    role: "alert",
  },
};

const ToastRow = ({ toast, onDone }) => {
  const tone = TONES[toast.tone] || TONES.success;
  const [leaving, setLeaving] = useState(false);
  // Two timers, so a dismiss can reset either one alone.
  const exitTimer = useRef(0);
  const removeTimer = useRef(0);

  useEffect(() => {
    exitTimer.current = setTimeout(() => setLeaving(true), tone.life);
    removeTimer.current = setTimeout(
      () => onDone(toast.id),
      tone.life + EXIT_MS,
    );
    return () => {
      clearTimeout(exitTimer.current);
      clearTimeout(removeTimer.current);
    };
  }, [toast.id, tone.life, onDone]);

  const leave = () => {
    clearTimeout(exitTimer.current);
    clearTimeout(removeTimer.current);
    setLeaving(true);
    removeTimer.current = setTimeout(() => onDone(toast.id), EXIT_MS);
  };

  return (
    <div
      role={tone.role}
      aria-live={tone.live}
      className={`pointer-events-auto flex items-start gap-3 rounded-md border-2 ${tone.edge} ${tone.ground} px-4 py-3 shadow-lift transition-[transform,opacity] duration-base ease-snap motion-reduce:transition-none ${
        leaving
          ? "translate-y-2 opacity-0"
          : "translate-y-0 opacity-100 toast-in"
      }`}
    >
      <Icon
        name={tone.icon}
        className={`mt-0.5 h-5 w-5 flex-none ${tone.accent}`}
      />
      <p className="text-base leading-snug text-chalk">{toast.text}</p>
      <button
        type="button"
        onClick={leave}
        aria-label="Dismiss"
        className="-my-1 -mr-2 ml-auto flex h-8 w-8 flex-none items-center justify-center text-asphalt-300 transition-colors duration-base hover:text-chalk"
      >
        <Icon name="close" className="h-4 w-4" />
      </button>
    </div>
  );
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const next = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((rows) => rows.filter((row) => row.id !== id));
  }, []);

  const notify = useCallback((text, tone = "success") => {
    const id = (next.current += 1);
    // More than three in the corner stops being readable, so the oldest goes.
    setToasts((rows) => [...rows, { id, text, tone }].slice(-3));
    return id;
  }, []);

  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] right-[calc(1rem+env(safe-area-inset-right,0px))] z-toast flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2"
        aria-live="off"
      >
        {toasts.map((toast) => (
          <ToastRow key={toast.id} toast={toast} onDone={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};
