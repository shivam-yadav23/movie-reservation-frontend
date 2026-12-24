"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminHeader, TableFrame, TableSkeleton } from "@/components/admin";
import { CancelBooking } from "@/components/cancel-booking";
import { ReservationBadge, canCancel } from "@/components/ticket";
import { Button, Empty, Field, LoadError, Pagination, SelectField } from "@/components/ui";
import { api, fetchAll, query } from "@/lib/api";
import { formatDay, formatMoney, formatTime, seatSummary, ticketCode } from "@/lib/format";
import type { Movie, Page, Reservation, Stats, Theater } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function AdminReservationsPage() {
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({ reservationStatus: "BOOKED", movieId: "", theaterId: "", createdDate: "" });
  const [canceling, setCanceling] = useState<Reservation>();
  const path = `reservations/filter${query({ ...filters, page, size: 20 })}`;
  const statsPath = `reservations/stats${query({ movieId: filters.movieId, theaterId: filters.theaterId })}`;
  const { data, error, reload } = useLoad(() => api<Page<Reservation>>(path), path);
  const stats = useLoad(() => api<Stats>(statsPath), statsPath);
  const options = useLoad(async () => {
    const [movies, theaters] = await Promise.all([fetchAll<Movie>("movies/all"), fetchAll<Theater>("theaters/all")]);
    return { movies, theaters };
  }, "options");

  function filter(change: Partial<typeof filters>) {
    setFilters({ ...filters, ...change });
    setPage(0);
  }

  return (
    <>
      <AdminHeader title="Bookings">
        {stats.data && (
          <p className="text-soft">
            <strong className="text-ink">{formatMoney(stats.data.revenue)}</strong> from {stats.data.bookedReservations} active,{" "}
            {stats.data.canceledReservations} cancelled
          </p>
        )}
      </AdminHeader>
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SelectField
          label="Status"
          value={filters.reservationStatus}
          onChange={(event) => filter({ reservationStatus: event.target.value })}
        >
          <option value="BOOKED">Booked</option>
          <option value="CANCELED">Cancelled</option>
        </SelectField>
        <SelectField label="Movie" value={filters.movieId} onChange={(event) => filter({ movieId: event.target.value })}>
          <option value="">All movies</option>
          {options.data?.movies.map((movie) => (
            <option key={movie.id} value={movie.id}>
              {movie.movieName}
            </option>
          ))}
        </SelectField>
        <SelectField label="Theater" value={filters.theaterId} onChange={(event) => filter({ theaterId: event.target.value })}>
          <option value="">All theaters</option>
          {options.data?.theaters.map((theater) => (
            <option key={theater.id} value={theater.id}>
              {theater.name}
            </option>
          ))}
        </SelectField>
        <Field label="Booked on" type="date" value={filters.createdDate} onChange={(event) => filter({ createdDate: event.target.value })} />
      </div>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.currentPageData.length === 0 ? (
        <Empty title="No bookings here">Nothing matches these filters.</Empty>
      ) : (
        <TableFrame label="Bookings">
          <thead>
            <tr>
              <th scope="col">Ticket</th>
              <th scope="col">Booked by</th>
              <th scope="col">Show</th>
              <th scope="col">Seats</th>
              <th scope="col">Paid</th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.currentPageData.map((reservation) => (
              <tr key={reservation.id}>
                <td>
                  <Link href={`/bookings/${reservation.id}`} className="font-semibold text-plum underline underline-offset-4">
                    {ticketCode(reservation.id)}
                  </Link>
                </td>
                <td>{reservation.user.username}</td>
                <td className="min-w-52">
                  <span className="font-bold">{reservation.show.movie.movieName}</span>
                  <br />
                  {formatDay(reservation.show.startTime)}, {formatTime(reservation.show.startTime)}
                </td>
                <td className="min-w-32">{seatSummary(reservation.seatsReserved)}</td>
                <td className="whitespace-nowrap">{formatMoney(reservation.amountPaid)}</td>
                <td>
                  <ReservationBadge reservation={reservation} />
                </td>
                <td className="text-right">
                  {canCancel(reservation) && (
                    <Button variant="quiet" small onClick={() => setCanceling(reservation)}>
                      Cancel
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </TableFrame>
      )}
      <Pagination page={page} pages={data?.totalPages ?? 0} onChange={setPage} />
      {canceling && (
        <CancelBooking
          reservation={canceling}
          onClose={() => setCanceling(undefined)}
          onCanceled={() => {
            void reload();
            void stats.reload();
          }}
        />
      )}
    </>
  );
}
