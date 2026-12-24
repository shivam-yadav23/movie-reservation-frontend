"use client";

import { useState, type FormEvent } from "react";
import { Button, Notice, PasswordField } from "@/components/ui";
import { useUser } from "@/components/user-context";
import { ApiError, api, session } from "@/lib/api";
import type { Role } from "@/lib/types";

const roles: Record<Role, string> = { USER: "Member", ADMIN: "Admin", SUPER_ADMIN: "Super admin" };

export default function AccountPage() {
  const user = useUser();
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
      await api("users/user/change-password", "POST", {
        currentPassword: form.get("currentPassword"),
        newPassword: form.get("newPassword"),
      });
      await session("logout").catch(() => {});
      window.location.assign("/login?changed=1");
    } catch (reason) {
      const found = reason instanceof ApiError ? reason.fieldErrors : {};
      setFields(found);
      if (!Object.keys(found).length) setError(reason instanceof Error ? reason.message : "Couldn’t change the password.");
      setBusy(false);
    }
  }

  const facts = [
    ["Name", [user.firstName, user.lastName].filter(Boolean).join(" ")],
    ["Username", user.username],
    ["Email", user.email],
    ["Account type", roles[user.role]],
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="title text-5xl sm:text-6xl">Account</h1>
      <div className="mt-8 grid items-start gap-8 md:grid-cols-2">
        <dl className="divide-y divide-line rounded-lg border border-line bg-white px-6">
          {facts.map(([label, value]) => (
            <div key={label} className="py-4">
              <dt className="text-sm text-soft">{label}</dt>
              <dd className="break-words font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <form onSubmit={submit} method="post" className="flex flex-col gap-5 rounded-lg border border-line bg-white p-6">
          <h2 className="title text-3xl">Change password</h2>
          <PasswordField
            label="Current password"
            name="currentPassword"
            autoComplete="current-password"
            required
            error={fields.currentPassword}
          />
          <PasswordField
            label="New password"
            name="newPassword"
            autoComplete="new-password"
            minLength={8}
            maxLength={72}
            required
            hint="At least 8 characters, with a letter and a digit"
            error={fields.newPassword}
          />
          {error && <Notice>{error}</Notice>}
          <p className="text-sm text-soft">You’ll be signed out on every device and can sign in with the new password.</p>
          <Button type="submit" busy={busy}>
            Change password
          </Button>
        </form>
      </div>
    </div>
  );
}
