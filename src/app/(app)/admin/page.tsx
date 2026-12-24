"use client";

import Link from "next/link";
import { AdminHeader } from "@/components/admin";
import { Empty, LoadError, buttonClass } from "@/components/ui";
import { api, fetchAll } from "@/lib/api";
import { dayLabel, formatMoney, formatTime, nowLocal } from "@/lib/format";
import type { Show, Stats } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function OverviewPage() {
  const { data, error, reload } = useLoad(async () => {
    const [stats, shows] = await Promise.all([api<Stats>("reservations/stats"), fetchAll<Show>("shows/all")]);
    const now = nowLocal();
    return { stats, upcoming: shows.filter((show) => show.startTime > now) };
  }, "overview");

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <div className="skeleton h-96" aria-busy="true" />;

  const { stats, upcoming } = data;
  return (
    <>
      <AdminHeader title="Overview" />
      <dl className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="bg-stock p-6">
          <dt>Ticket sales</dt>
          <dd className="title mt-2 text-5xl">{formatMoney(stats.revenue)}</dd>
        </div>
        <div className="bg-white p-6">
          <dt className="text-soft">Active bookings</dt>
          <dd className="title mt-2 text-5xl">{stats.bookedReservations}</dd>
        </div>
        <div className="bg-white p-6">
          <dt className="text-soft">Cancelled</dt>
          <dd className="title mt-2 text-5xl">{stats.canceledReservations}</dd>
          <dd className="mt-1 text-sm text-soft">worth {formatMoney(stats.canceledAmount)}</dd>
        </div>
      </dl>

      <div className="mb-4 mt-10 flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="title text-3xl">Next shows</h2>
        <Link href="/admin/shows" className="font-semibold text-plum underline underline-offset-4">
          See all shows
        </Link>
      </div>
      {upcoming.length ? (
        <ul className="divide-y divide-line rounded-lg border border-line bg-white">
          {upcoming.slice(0, 6).map((show) => (
            <li key={show.id} className="flex flex-wrap items-baseline gap-x-6 gap-y-1 px-5 py-4">
              <span className="w-44 font-semibold">
                {dayLabel(show.startTime)}, {formatTime(show.startTime)}
              </span>
              <Link href={`/shows/${show.id}`} className="min-w-40 flex-1 font-bold hover:text-plum hover:underline">
                {show.movie.movieName}
              </Link>
              <span className="text-soft">{show.theater?.name}</span>
            </li>
          ))}
        </ul>
      ) : (
        <Empty
          title="Nothing scheduled"
          action={
            <Link href="/admin/shows" className={buttonClass()}>
              Schedule a show
            </Link>
          }
        >
          You need at least one movie and one theater before you can schedule a show.
        </Empty>
      )}
    </>
  );
}
