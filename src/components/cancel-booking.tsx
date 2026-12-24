"use client";

import { api } from "@/lib/api";
import { formatDay, formatTime, plural } from "@/lib/format";
import type { Reservation } from "@/lib/types";
import { useToast } from "./toast";
import { ConfirmDialog } from "./ui";

export function CancelBooking({
  reservation,
  onClose,
  onCanceled,
}: {
  reservation: Reservation;
  onClose: () => void;
  onCanceled: () => void;
}) {
  const toast = useToast();
  return (
    <ConfirmDialog
      title="Cancel this booking?"
      action="Cancel booking"
      dismiss="Keep it"
      onClose={onClose}
      onConfirm={async () => {
        await api(`reservations/cancel/${reservation.id}`, "POST");
        toast("Booking cancelled");
        onClose();
        onCanceled();
      }}
    >
      {plural(reservation.seatsReserved.length, "seat")} for {reservation.show.movie.movieName} on{" "}
      {formatDay(reservation.show.startTime)} at {formatTime(reservation.show.startTime)} will open up for other people.
      You can’t undo this.
    </ConfirmDialog>
  );
}
