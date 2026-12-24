"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Notice, PasswordField, SlowNotice } from "@/components/ui";
import { session } from "@/lib/api";
import { safeNext } from "@/lib/next-path";

export function LoginForm() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(undefined);
    try {
      await session("login", { username: String(form.get("username")).trim(), password: form.get("password") });
      window.location.assign(next);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Couldn’t sign in.");
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="title text-5xl">Sign in to book your seats</h1>
      {params.get("changed") && (
        <p role="status" className="mt-5 rounded-md bg-good-bg px-4 py-3 text-good">
          Password changed. Sign in with the new one.
        </p>
      )}
      <form onSubmit={submit} method="post" className="mt-8 flex flex-col gap-5">
        <Field label="Username" name="username" autoComplete="username" autoCapitalize="none" required autoFocus />
        <PasswordField label="Password" name="password" autoComplete="current-password" required />
        {error && <Notice>{error}</Notice>}
        {busy && <SlowNotice />}
        <Button type="submit" busy={busy}>
          Sign in
        </Button>
      </form>
      <p className="mt-8 text-soft">
        New here?{" "}
        <Link
          href={next === "/" ? "/signup" : `/signup?next=${encodeURIComponent(next)}`}
          className="font-semibold text-plum underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </>
  );
}
