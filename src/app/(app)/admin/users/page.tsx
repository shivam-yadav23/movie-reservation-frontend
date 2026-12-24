"use client";

import { useState } from "react";
import { AdminHeader, TableFrame, TableSkeleton } from "@/components/admin";
import { useToast } from "@/components/toast";
import { Badge, Button, ConfirmDialog, Empty, LoadError, Pagination } from "@/components/ui";
import { useUser } from "@/components/user-context";
import { api, query } from "@/lib/api";
import type { Page, Role, User } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

type Action = "promote" | "demote" | "disable" | "enable";

const roles: Record<Role, string> = { USER: "Member", ADMIN: "Admin", SUPER_ADMIN: "Super admin" };

const wording: Record<Action, { title: string; button: string; done: string; explain: string; danger: boolean }> = {
  promote: {
    title: "Make this person an admin?",
    button: "Make admin",
    done: "is now an admin",
    explain: "can add and change movies, theaters and shows, and see and cancel everyone’s bookings.",
    danger: false,
  },
  demote: {
    title: "Remove admin access?",
    button: "Remove admin access",
    done: "is no longer an admin",
    explain: "keeps their account and tickets but can’t manage anything any more.",
    danger: true,
  },
  disable: {
    title: "Block this account?",
    button: "Block account",
    done: "is blocked",
    explain: "is signed out everywhere and can’t sign in until you unblock them. Their bookings stay.",
    danger: true,
  },
  enable: {
    title: "Unblock this account?",
    button: "Unblock account",
    done: "can sign in again",
    explain: "can sign in and book again.",
    danger: false,
  },
};

export default function PeoplePage() {
  const me = useUser();
  const toast = useToast();
  const [page, setPage] = useState(0);
  const [pending, setPending] = useState<{ action: Action; user: User }>();
  const allowed = me.role === "SUPER_ADMIN";
  const path = `users/all${query({ page, size: 20 })}`;
  const { data, error, reload } = useLoad(
    async () => (allowed ? api<Page<User>>(path) : { totalPages: 0, totalElements: 0, currentPageData: [], currentCount: 0 }),
    path,
  );

  if (!allowed) return <Empty title="Only super admins can manage people">You can still manage movies, theaters and shows.</Empty>;

  const words = pending && wording[pending.action];
  return (
    <>
      <AdminHeader title="People" />
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <TableSkeleton />
      ) : (
        <TableFrame label="People">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Access</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.currentPageData.map((user) => (
              <tr key={user.id}>
                <td>
                  <span className="font-bold">{[user.firstName, user.lastName].filter(Boolean).join(" ")}</span>
                  <br />
                  <span className="text-soft">{user.username}</span>
                </td>
                <td>{user.email}</td>
                <td>{user.enabled ? <Badge tone={user.role === "USER" ? "plain" : "good"}>{roles[user.role]}</Badge> : <Badge tone="bad">Blocked</Badge>}</td>
                <td className="whitespace-nowrap text-right">
                  {user.role !== "SUPER_ADMIN" && (
                    <>
                      {user.enabled && (
                        <Button
                          variant="quiet"
                          small
                          onClick={() => setPending({ action: user.role === "ADMIN" ? "demote" : "promote", user })}
                        >
                          {user.role === "ADMIN" ? "Remove admin access" : "Make admin"}
                        </Button>
                      )}
                      <Button variant="quiet" small onClick={() => setPending({ action: user.enabled ? "disable" : "enable", user })}>
                        {user.enabled ? "Block" : "Unblock"}
                      </Button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </TableFrame>
      )}
      <Pagination page={page} pages={data?.totalPages ?? 0} onChange={setPage} />
      {pending && words && (
        <ConfirmDialog
          title={words.title}
          action={words.button}
          danger={words.danger}
          onClose={() => setPending(undefined)}
          onConfirm={async () => {
            await api(`users/user/${pending.action}/${encodeURIComponent(pending.user.username)}`, "POST");
            toast(`${pending.user.username} ${words.done}`);
            setPending(undefined);
            await reload();
          }}
        >
          {pending.user.username} {words.explain}
        </ConfirmDialog>
      )}
    </>
  );
}
