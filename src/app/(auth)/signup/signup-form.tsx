"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, Field, Notice, PasswordField, SlowNotice } from "@/components/ui";
import { ApiError, session } from "@/lib/api";
import { safeNext } from "@/lib/next-path";

export function SignupForm() {
  const next = safeNext(useSearchParams().get("next"));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [fields, setFields] = useState<Record<string, string>>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name)).trim();
    setBusy(true);
    setError(undefined);
    setFields({});
    try {
      await session("signup", {
        firstName: text("firstName"),
        lastName: text("lastName"),
        username: text("username"),
        email: text("email"),
        password: form.get("password"),
      });
      window.location.assign(next);
    } catch (reason) {
      const found = reason instanceof ApiError ? reason.fieldErrors : {};
      setFields(found);
      if (!Object.keys(found).length) setError(reason instanceof Error ? reason.message : "Couldn’t create the account.");
      setBusy(false);
    }
  }

  return (
    <>
      <h1 className="title text-5xl">Create an account</h1>
      <form onSubmit={submit} method="post" className="mt-8 flex flex-col gap-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" name="firstName" autoComplete="given-name" maxLength={100} required error={fields.firstName} autoFocus />
          <Field label="Last name (optional)" name="lastName" autoComplete="family-name" maxLength={100} error={fields.lastName} />
        </div>
        <Field label="Email" name="email" type="email" autoComplete="email" maxLength={255} required error={fields.email} />
        <Field
          label="Username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          minLength={3}
          maxLength={50}
          required
          hint="Letters, digits, dots, dashes and underscores"
          error={fields.username}
        />
        <PasswordField
          label="Password"
          name="password"
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          required
          hint="At least 8 characters, with a letter and a digit"
          error={fields.password}
        />
        {error && <Notice>{error}</Notice>}
        {busy && <SlowNotice />}
        <Button type="submit" busy={busy}>
          Create account
        </Button>
      </form>
      <p className="mt-8 text-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-plum underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </>
  );
}
