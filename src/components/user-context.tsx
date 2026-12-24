"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { User } from "@/lib/types";

const UserContext = createContext<User | null>(null);

export function useUser() {
  const user = useContext(UserContext);
  if (!user) throw new Error("useUser needs a signed-in page");
  return user;
}

export const isAdmin = (user: User) => user.role === "ADMIN" || user.role === "SUPER_ADMIN";

export function UserProvider({ user, children }: { user: User; children: ReactNode }) {
  return <UserContext value={user}>{children}</UserContext>;
}
