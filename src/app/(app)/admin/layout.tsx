"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Empty, buttonClass } from "@/components/ui";
import { isAdmin, useUser } from "@/components/user-context";

const sections = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/shows", label: "Shows" },
  { href: "/admin/movies", label: "Movies" },
  { href: "/admin/theaters", label: "Theaters" },
  { href: "/admin/reservations", label: "Bookings" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const user = useUser();
  const pathname = usePathname();

  if (!isAdmin(user)) {
    return (
      <Empty
        title="This area is for admins"
        action={
          <Link href="/" className={buttonClass()}>
            Browse movies
          </Link>
        }
      >
        Ask a super admin to give your account access.
      </Empty>
    );
  }

  const links = user.role === "SUPER_ADMIN" ? [...sections, { href: "/admin/users", label: "People" }] : sections;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-10">
      <nav aria-label="Manage" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:px-0">
        {links.map(({ href, label }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-md px-3 py-2.5 font-semibold ${
                active ? "bg-plum/12 text-plum" : "text-soft hover:text-ink"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
