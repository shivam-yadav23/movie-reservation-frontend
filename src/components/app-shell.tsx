"use client";

import { LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { api, session } from "@/lib/api";
import type { User } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { Brand } from "./brand";
import { useToast } from "./toast";
import { LoadError, SlowNotice } from "./ui";
import { UserProvider, isAdmin } from "./user-context";

function NavLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex h-16 items-center border-b-[3px] pt-[3px] font-semibold ${
        active ? "border-marigold text-white" : "border-transparent text-white/75 hover:text-white"
      }`}
    >
      {children}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const toast = useToast();
  const [leaving, setLeaving] = useState(false);
  const { data: user, error, reload } = useLoad(() => api<User>("users/user/me"), "me");

  async function signOut() {
    setLeaving(true);
    try {
      await session("logout");
      window.location.assign("/login");
    } catch (reason) {
      toast(reason instanceof Error ? reason.message : "Couldn’t sign out.", true);
      setLeaving(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        Skip to content
      </a>
      <header className="bg-velvet text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 px-4 sm:px-6">
          <div className="flex h-16 items-center">
            <Brand />
          </div>
          <nav aria-label="Main" className="order-3 -mt-2 flex w-full gap-6 sm:order-none sm:mt-0 sm:w-auto">
            <NavLink href="/" active={pathname === "/" || pathname.startsWith("/movies") || pathname.startsWith("/shows")}>
              Movies
            </NavLink>
            <NavLink href="/bookings" active={pathname.startsWith("/bookings")}>
              My tickets
            </NavLink>
            {user && isAdmin(user) && (
              <NavLink href="/admin" active={pathname.startsWith("/admin")}>
                Manage
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <Link
              href="/account"
              className="flex min-h-11 items-center gap-2 rounded-md px-2 font-semibold text-white/85 hover:text-white"
            >
              <UserRound className="size-5" aria-hidden />
              <span className="max-w-32 truncate max-sm:sr-only">{user?.firstName ?? "Account"}</span>
            </Link>
            <button
              onClick={signOut}
              disabled={leaving}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-md p-3 text-white/75 hover:text-white"
            >
              <LogOut className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <main id="content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {user ? (
          <UserProvider user={user}>{children}</UserProvider>
        ) : error ? (
          <LoadError message={error} onRetry={reload} />
        ) : (
          <div aria-busy="true">
            <SlowNotice />
            <div className="skeleton h-12 w-64" />
            <div className="skeleton mt-8 h-72 w-full" />
          </div>
        )}
      </main>
    </div>
  );
}
