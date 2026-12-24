"use client";

import { ChevronLeft, ChevronRight, LoaderCircle, X } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { buttonClass, type Variant } from "@/lib/button-class";

export { buttonClass };

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; small?: boolean; busy?: boolean };

export function Button({ variant, small, busy, children, className = "", disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || busy} className={`${buttonClass(variant, small)} ${className}`} {...rest}>
      {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

function FieldFrame({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${id}-note`} className={`text-sm ${error ? "text-bad" : "text-soft"}`}>
          {error ? error.charAt(0).toUpperCase() + error.slice(1) : hint}
        </p>
      )}
    </div>
  );
}

type Extra = { label: string; hint?: string; error?: string };

export function Field({ label, hint, error, ...rest }: InputHTMLAttributes<HTMLInputElement> & Extra) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        className="control"
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        {...rest}
      />
    </FieldFrame>
  );
}

export function SelectField({ label, hint, error, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & Extra) {
  const id = useId();
  return (
    <FieldFrame id={id} label={label} hint={hint} error={error}>
      <select
        id={id}
        className="control"
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-note` : undefined}
        {...rest}
      >
        {children}
      </select>
    </FieldFrame>
  );
}

export function PasswordField(props: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & Extra) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Field {...props} type={visible ? "text" : "password"} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        className="absolute right-0 top-0 text-sm font-semibold text-plum hover:underline"
      >
        {visible ? "Hide" : "Show"}
        <span className="sr-only"> {props.label.toLowerCase()}</span>
      </button>
    </div>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-lg bg-white p-6 text-ink"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 id={titleId} className="title text-3xl">
          {title}
        </h2>
        <button onClick={onClose} aria-label="Close" className="-m-2 rounded-md p-2 text-soft hover:text-ink">
          <X className="size-5" />
        </button>
      </div>
      {children}
    </dialog>
  );
}

export function ConfirmDialog({
  title,
  children,
  action,
  dismiss = "Go back",
  danger = true,
  onConfirm,
  onClose,
}: {
  title: string;
  children: ReactNode;
  action: string;
  dismiss?: string;
  danger?: boolean;
  onConfirm: () => Promise<void>;
  onClose: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function confirm() {
    setBusy(true);
    setError(undefined);
    try {
      await onConfirm();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <div className="text-soft">{children}</div>
      {error && <Notice className="mt-4">{error}</Notice>}
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="secondary" onClick={onClose} disabled={busy}>
          {dismiss}
        </Button>
        <Button variant={danger ? "danger" : "primary"} onClick={confirm} busy={busy}>
          {action}
        </Button>
      </div>
    </Dialog>
  );
}

export function Notice({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p role="alert" className={`rounded-md bg-bad-bg px-4 py-3 text-[0.9375rem] text-bad ${className}`}>
      {children}
    </p>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4 rounded-lg border border-line bg-white p-6">
      <p>{message}</p>
      <Button variant="secondary" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-lg border border-dashed border-[#c6bac3] p-8">
      <h2 className="title text-3xl">{title}</h2>
      <p className="max-w-prose text-soft">{children}</p>
      {action}
    </div>
  );
}

export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
      <Button variant="secondary" small disabled={page === 0} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="size-4" aria-hidden />
        Previous
      </Button>
      <span className="text-sm text-soft">
        Page {page + 1} of {pages}
      </span>
      <Button variant="secondary" small disabled={page + 1 >= pages} onClick={() => onChange(page + 1)}>
        Next
        <ChevronRight className="size-4" aria-hidden />
      </Button>
    </nav>
  );
}

export function Badge({ tone, children }: { tone: "good" | "bad" | "plain"; children: ReactNode }) {
  const tones = { good: "bg-good-bg text-good", bad: "bg-bad-bg text-bad", plain: "bg-plum/10 text-plum" };
  return (
    <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-sm font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function SlowNotice() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);
  return slow ? (
    <p role="status" className="mb-5 text-soft">
      Waking the booking server up. The first visit after a quiet spell can take up to a minute.
    </p>
  ) : null;
}
