"use client";

import { Printer } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CancelBooking } from "@/components/cancel-booking";
import { Ticket, canCancel } from "@/components/ticket";
import { Button, LoadError, buttonClass } from "@/components/ui";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Reservation, Wrapped } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

function BookingDetails() {
  const { id } = useParams<{ id: string }>();
  const isNew = useSearchParams().has("new");
  const [canceling, setCanceling] = useState(false);
  const { data, error, reload } = useLoad(
    async () => (await api<Wrapped<Reservation>>(`reservations/reservation/${id}`)).data,
    id,
  );

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <div className="skeleton h-72" aria-busy="true" />;

  const active = canCancel(data);
  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="title text-5xl sm:text-6xl">{isNew && active ? "Your seats are booked" : "Ticket"}</h1>
      <p className="mt-3 text-soft">
        {active ? "Show this ticket at the theater. " : ""}Booked on {formatDate(data.createdAt)} by {data.user.username}.
      </p>
      <div className="mt-8">
        <Ticket reservation={data} />
      </div>
      <div className="mt-8 flex flex-wrap gap-3 print:hidden">
        <Link href="/bookings" className={buttonClass()}>
          See all my tickets
        </Link>
        {active && (
          <>
            <Button variant="secondary" onClick={() => window.print()}>
              <Printer className="size-4" aria-hidden />
              Print ticket
            </Button>
            <Button variant="quiet" onClick={() => setCanceling(true)}>
              Cancel booking
            </Button>
          </>
        )}
      </div>
      {canceling && <CancelBooking reservation={data} onClose={() => setCanceling(false)} onCanceled={reload} />}
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense>
      <BookingDetails />
    </Suspense>
  );
}
