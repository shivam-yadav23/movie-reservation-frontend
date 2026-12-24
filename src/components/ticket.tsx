import Link from "next/link";
import type { ReactNode } from "react";
import { formatDay, formatMoney, formatTime, nowLocal, seatSummary, ticketCode } from "@/lib/format";
import type { Reservation } from "@/lib/types";
import { Poster } from "./poster";
import { Badge } from "./ui";

export const canCancel = (reservation: Reservation) =>
  reservation.reservationStatus === "BOOKED" && reservation.show.startTime > nowLocal();

export function ReservationBadge({ reservation }: { reservation: Reservation }) {
  if (reservation.reservationStatus === "CANCELED") return <Badge tone="bad">Cancelled</Badge>;
  return canCancel(reservation) ? <Badge tone="good">Booked</Badge> : <Badge tone="plain">Past show</Badge>;
}

export function Ticket({ reservation, linked, children }: { reservation: Reservation; linked?: boolean; children?: ReactNode }) {
  const { show, seatsReserved } = reservation;
  const canceled = reservation.reservationStatus === "CANCELED";
  return (
    <article className={`flex overflow-hidden rounded-md ${canceled ? "bg-[#ebe5ea] text-soft" : "bg-stock"}`}>
      <Poster
        title={show.movie.movieName}
        genres={show.movie.genre}
        className={`w-24 shrink-0 self-start sm:w-32 ${canceled ? "grayscale" : ""}`}
      />
      <div className="flex min-w-0 flex-1 flex-col sm:flex-row">
        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <h2 className="title break-words text-2xl sm:text-3xl">
            {linked ? (
              <Link href={`/bookings/${reservation.id}`} className="hover:underline">
                {show.movie.movieName}
              </Link>
            ) : (
              show.movie.movieName
            )}
          </h2>
          <p className="mt-2 font-semibold">
            {formatDay(show.startTime)}, {formatTime(show.startTime)}
          </p>
          <p className="text-[0.9375rem]">
            {show.theater ? `${show.theater.name}, ${show.theater.location}` : "Theater to be announced"}
          </p>
          <p className="mt-2 text-[0.9375rem]">{seatSummary(seatsReserved)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 pb-4 sm:w-48 sm:shrink-0 sm:flex-col sm:items-start sm:justify-between sm:p-5 sm:perforated">
          <div className="flex items-center gap-3 sm:flex-col sm:items-start">
            <ReservationBadge reservation={reservation} />
            <p className="text-sm">{ticketCode(reservation.id)}</p>
          </div>
          <p className={`title text-2xl sm:text-3xl ${canceled ? "line-through" : ""}`}>{formatMoney(reservation.amountPaid)}</p>
          {children}
        </div>
      </div>
    </article>
  );
}
