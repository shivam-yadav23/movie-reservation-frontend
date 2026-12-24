"use client";

import Link from "next/link";
import { useState } from "react";
import { CancelBooking } from "@/components/cancel-booking";
import { Ticket, canCancel } from "@/components/ticket";
import { Button, Empty, LoadError, Pagination, buttonClass } from "@/components/ui";
import { api, query } from "@/lib/api";
import type { Page, Reservation } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function BookingsPage() {
  const [page, setPage] = useState(0);
  const [canceling, setCanceling] = useState<Reservation>();
  const path = `reservations/user/all${query({ page, size: 10 })}`;
  const { data, error, reload } = useLoad(() => api<Page<Reservation>>(path), path);

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="title text-5xl sm:text-6xl">My tickets</h1>
      <div className="mt-8">
        {error ? (
          <LoadError message={error} onRetry={reload} />
        ) : !data ? (
          <div className="flex flex-col gap-5" aria-busy="true">
            {[0, 1, 2].map((index) => (
              <div key={index} className="skeleton h-44" />
            ))}
          </div>
        ) : data.currentPageData.length === 0 ? (
          <Empty
            title="No tickets yet"
            action={
              <Link href="/" className={buttonClass()}>
                Browse movies
              </Link>
            }
          >
            Seats you book show up here, newest first.
          </Empty>
        ) : (
          <>
            <ul className="flex flex-col gap-5">
              {data.currentPageData.map((reservation) => (
                <li key={reservation.id}>
                  <Ticket reservation={reservation} linked>
                    {canCancel(reservation) && (
                      <Button variant="quiet" small className="sm:-ml-3" onClick={() => setCanceling(reservation)}>
                        Cancel booking
                      </Button>
                    )}
                  </Ticket>
                </li>
              ))}
            </ul>
            <Pagination page={page} pages={data.totalPages} onChange={setPage} />
          </>
        )}
      </div>
      {canceling && (
        <CancelBooking reservation={canceling} onClose={() => setCanceling(undefined)} onCanceled={reload} />
      )}
    </div>
  );
}
