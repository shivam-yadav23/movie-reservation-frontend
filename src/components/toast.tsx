"use client";

import { CircleAlert, CircleCheck, X } from "lucide-react";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type Toast = { id: number; text: string; bad: boolean };

const ToastContext = createContext<(text: string, bad?: boolean) => void>(() => {});

export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);

  const show = useCallback(
    (text: string, bad = false) => {
      const id = nextId.current++;
      setToasts((list) => [...list.slice(-2), { id, text, bad }]);
      setTimeout(() => dismiss(id), bad ? 8000 : 4500);
    },
    [dismiss],
  );

  return (
    <ToastContext value={show}>
      {children}
      <div aria-live="polite" className="fixed inset-x-4 top-20 z-50 flex flex-col items-end gap-2 sm:left-auto sm:w-96">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex w-full items-start gap-3 rounded-md border bg-white p-4 shadow-lg ${
              toast.bad ? "border-bad" : "border-good"
            }`}
          >
            {toast.bad ? (
              <CircleAlert className="size-5 shrink-0 text-bad" aria-hidden />
            ) : (
              <CircleCheck className="size-5 shrink-0 text-good" aria-hidden />
            )}
            <p className="flex-1 text-[0.9375rem]">{toast.text}</p>
            <button onClick={() => dismiss(toast.id)} aria-label="Dismiss" className="text-soft hover:text-ink">
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}
