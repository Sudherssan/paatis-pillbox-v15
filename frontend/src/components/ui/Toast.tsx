
"use client";

/* ============================================================
   PAATI'S PILLBOX
   FILE 15: TOAST NOTIFICATIONS

   Location:
   src/components/ui/Toast.tsx

   PURPOSE:
   Reusable notification component for the application.

   FEATURES:
   - Success, error, warning and info variants
   - Automatic dismissal
   - Manual dismissal
   - Tamil and English
   - Accessible announcements
   - Optional action button
   - Responsive notification layout
   - Multiple toast support through ToastContainer

   USAGE:
   <Toast
     type="success"
     message="Medicine added successfully."
     onClose={() => setVisible(false)}
   />
   ============================================================ */

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";

import type { Language } from "@/types";

// ============================================================
// TYPES
// ============================================================

export type ToastType =
  | "success"
  | "error"
  | "warning"
  | "info";

export interface ToastProps {
  id?: string;
  type?: ToastType;
  title?: string;
  message: string;
  duration?: number;
  language?: Language;
  onClose?: () => void;
  actionLabel?: string;
  onAction?: () => void;
  dismissible?: boolean;
  className?: string;
}

export interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
}

export interface ToastContainerProps {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
  position?:
    | "top-right"
    | "top-left"
    | "bottom-right"
    | "bottom-left"
    | "top-center"
    | "bottom-center";
  language?: Language;
}

// ============================================================
// TRANSLATIONS
// ============================================================

const TOAST_LABELS = {
  en: {
    success: "Success",
    error: "Something went wrong",
    warning: "Attention",
    info: "Information",
    close: "Close notification",
    action: "View",
  },
  ta: {
    success: "வெற்றி",
    error: "பிழை ஏற்பட்டது",
    warning: "கவனம்",
    info: "தகவல்",
    close: "அறிவிப்பை மூடவும்",
    action: "பார்க்கவும்",
  },
} as const;

// ============================================================
// STYLES
// ============================================================

const TOAST_STYLES = {
  success: {
    container: "border-emerald-200 bg-white",
    icon: "bg-emerald-100 text-emerald-700",
    title: "text-emerald-900",
    message: "text-slate-600",
    progress: "bg-emerald-500",
    Icon: CheckCircle2,
  },
  error: {
    container: "border-red-200 bg-white",
    icon: "bg-red-100 text-red-700",
    title: "text-red-900",
    message: "text-slate-600",
    progress: "bg-red-500",
    Icon: XCircle,
  },
  warning: {
    container: "border-amber-200 bg-white",
    icon: "bg-amber-100 text-amber-700",
    title: "text-amber-900",
    message: "text-slate-600",
    progress: "bg-amber-500",
    Icon: AlertCircle,
  },
  info: {
    container: "border-sky-200 bg-white",
    icon: "bg-sky-100 text-sky-700",
    title: "text-sky-900",
    message: "text-slate-600",
    progress: "bg-sky-500",
    Icon: Info,
  },
} as const;

// ============================================================
// DEFAULT TITLES
// ============================================================

function getDefaultTitle(
  type: ToastType,
  language: Language
): string {
  return TOAST_LABELS[language][type];
}

// ============================================================
// SINGLE TOAST
// ============================================================

export default function Toast({
  id,
  type = "info",
  title,
  message,
  duration = 4000,
  language = "en",
  onClose,
  actionLabel,
  onAction,
  dismissible = true,
  className = "",
}: ToastProps) {
  const [visible, setVisible] = useState(true);
  const [remaining, setRemaining] = useState(duration);

  const style = TOAST_STYLES[type];
  const Icon = style.Icon;

  // ----------------------------------------------------------
  // DISMISS
  // ----------------------------------------------------------

  const dismiss = useCallback(() => {
    if (!visible) return;

    setVisible(false);
    onClose?.();
  }, [visible, onClose]);

  // ----------------------------------------------------------
  // AUTO DISMISS
  // ----------------------------------------------------------

  useEffect(() => {
    if (!visible || duration <= 0) return;

    const startedAt = Date.now();

    const timeout = window.setTimeout(() => {
      dismiss();
    }, duration);

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;

      setRemaining(
        Math.max(0, duration - elapsed)
      );
    }, 100);

    return () => {
      window.clearTimeout(timeout);
      window.clearInterval(interval);
    };
  }, [visible, duration, dismiss]);

  // ----------------------------------------------------------
  // HIDDEN STATE
  // ----------------------------------------------------------

  if (!visible) return null;

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return (
    <div
      id={id}
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      aria-atomic="true"
      className={[
        "pointer-events-auto relative w-full max-w-sm",
        "overflow-hidden rounded-2xl border shadow-xl",
        "shadow-slate-900/10",
        "animate-in fade-in slide-in-from-top-2 duration-200",
        style.container,
        className,
      ].join(" ")}
    >
      <div className="flex items-start gap-3 p-4">
        {/* ICON */}

        <div
          className={[
            "flex h-10 w-10 shrink-0 items-center justify-center",
            "rounded-xl",
            style.icon,
          ].join(" ")}
        >
          <Icon size={20} />
        </div>

        {/* CONTENT */}

        <div className="min-w-0 flex-1">
          <h4
            className={[
              "text-sm font-extrabold",
              style.title,
            ].join(" ")}
          >
            {title ?? getDefaultTitle(type, language)}
          </h4>

          <p
            className={[
              "mt-1 text-xs leading-relaxed",
              style.message,
            ].join(" ")}
          >
            {message}
          </p>

          {/* OPTIONAL ACTION */}

          {actionLabel && onAction && (
            <button
              type="button"
              onClick={() => {
                onAction();
                dismiss();
              }}
              className="mt-3 text-xs font-extrabold text-emerald-700 hover:text-emerald-900"
            >
              {actionLabel}
            </button>
          )}
        </div>

        {/* CLOSE */}

        {dismissible && (
          <button
            type="button"
            onClick={dismiss}
            aria-label={TOAST_LABELS[language].close}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* AUTO-DISMISS PROGRESS */}

      {duration > 0 && (
        <div className="h-1 w-full bg-slate-100">
          <div
            className={[
              "h-full transition-[width] duration-100",
              style.progress,
            ].join(" ")}
            style={{
              width: `${Math.max(
                0,
                Math.min(100, (remaining / duration) * 100)
              )}%`,
            }}
          />
        </div>
      )}
    </div>
  );
}

// ============================================================
// TOAST CONTAINER
// ============================================================

export function ToastContainer({
  toasts,
  onRemove,
  position = "top-right",
  language = "en",
}: ToastContainerProps) {
  const positions = {
    "top-right": "right-4 top-4 sm:right-6 sm:top-6",
    "top-left": "left-4 top-4 sm:left-6 sm:top-6",
    "bottom-right": "right-4 bottom-4 sm:right-6 sm:bottom-6",
    "bottom-left": "left-4 bottom-4 sm:left-6 sm:bottom-6",
    "top-center": "left-1/2 top-4 -translate-x-1/2 sm:top-6",
    "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 sm:bottom-6",
  };

  if (toasts.length === 0) return null;

  return (
    <div
      aria-label="Notifications"
      className={[
        "pointer-events-none fixed z-[100] flex",
        "w-[calc(100%-2rem)] max-w-sm flex-col gap-3",
        positions[position],
      ].join(" ")}
    >
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          type={toast.type}
          title={toast.title}
          message={toast.message}
          duration={toast.duration ?? 4000}
          language={language}
          actionLabel={toast.actionLabel}
          onAction={toast.onAction}
          onClose={() => onRemove(toast.id)}
        />
      ))}
    </div>
  );
}

// ============================================================
// TOAST HOOK
// ============================================================

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((previous) =>
      previous.filter((toast) => toast.id !== id)
    );
  }, []);

  const addToast = useCallback(
    (
      input: Omit<ToastItem, "id">
    ) => {
      const id =
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `toast-${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 8)}`;

      setToasts((previous) => [
        ...previous,
        {
          ...input,
          id,
        },
      ]);

      return id;
    },
    []
  );

  const success = useCallback(
    (message: string, title?: string) =>
      addToast({
        type: "success",
        message,
        title,
      }),
    [addToast]
  );

  const error = useCallback(
    (message: string, title?: string) =>
      addToast({
        type: "error",
        message,
        title,
        duration: 6000,
      }),
    [addToast]
  );

  const warning = useCallback(
    (message: string, title?: string) =>
      addToast({
        type: "warning",
        message,
        title,
        duration: 5000,
      }),
    [addToast]
  );

  const info = useCallback(
    (message: string, title?: string) =>
      addToast({
        type: "info",
        message,
        title,
      }),
    [addToast]
  );

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    warning,
    info,
    clearAll,
  };
}
