import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "../LanguageContext";
import { ToastContext } from "./ToastContext";

interface ToastState {
  id: number;
  message: string;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const { locale } = useLanguage();
  const [toast, setToast] = useState<ToastState | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const idRef = useRef(0);

  const notify = useCallback((message: string) => {
    idRef.current += 1;
    setToast({ id: idRef.current, message });
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const api = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext value={api}>
      {children}
      <div
        dir="ltr"
        className="pointer-events-none fixed inset-x-4 bottom-20 z-30 flex justify-center font-ui min-[920px]:bottom-4 min-[920px]:justify-start print:hidden"
        aria-live="polite"
        aria-atomic="true"
      >
        {toast && (
          <div
            key={toast.id}
            dir={locale.dir}
            className="toast-enter sel-paper flex items-center gap-2 rounded-full bg-paper px-4 py-2.5 text-sm font-semibold text-ink shadow-[0_8px_24px_rgb(0_0_0/0.3)]"
          >
            <svg
              className="size-4 text-accent"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            {toast.message}
          </div>
        )}
      </div>
    </ToastContext>
  );
}
