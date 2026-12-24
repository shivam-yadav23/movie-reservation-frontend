import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { REFRESH_COOKIE } from "@/lib/server/backend";

export default async function AppLayout({ children }: { children: ReactNode }) {
  if (!(await cookies()).has(REFRESH_COOKIE)) redirect("/login");
  return <AppShell>{children}</AppShell>;
}
