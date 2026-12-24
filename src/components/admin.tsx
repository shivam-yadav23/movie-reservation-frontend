"use client";

import type { ReactNode } from "react";
import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { Button, Dialog, Notice } from "./ui";

export function AdminHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="title text-5xl">{title}</h1>
      {children}
    </div>
  );
}

export function TableFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative overflow-x-auto rounded-lg border border-line bg-white" tabIndex={0} role="region" aria-label={label}>
      <table className="table">{children}</table>
    </div>
  );
}

export function TableSkeleton() {
  return <div className="skeleton h-80" aria-busy="true" />;
}

export function FormDialog({
  title,
  action,
  onClose,
  onSave,
  children,
}: {
  title: string;
  action: string;
  onClose: () => void;
  onSave: (form: FormData) => Promise<void>;
  children: (errors: Record<string, string>) => ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(undefined);
    setFields({});
    try {
      await onSave(form);
    } catch (reason) {
      const found = reason instanceof ApiError ? reason.fieldErrors : {};
      setFields(found);
      setError(
        Object.keys(found).length
          ? `Check these details: ${Object.values(found).join("; ")}.`
          : reason instanceof Error
            ? reason.message
            : "Couldn’t save.",
      );
      setBusy(false);
    }
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5">
        {children(fields)}
        {error && <Notice>{error}</Notice>}
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Close
          </Button>
          <Button type="submit" busy={busy}>
            {action}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
