"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/toast";
import { Button, LoadError, Notice, buttonClass } from "@/components/ui";
import { ApiError, api } from "@/lib/api";
import { MAX_SEATS } from "@/lib/config";
import { formatFullDay, formatMoney, formatTime, nowLocal, plural, seatSummary, totalPrice } from "@/lib/format";
import type { Reservation, Seat, Show, Wrapped } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

function SeatArea({
  area,
  seats,
  chosen,
  onToggle,
}: {
  area: string;
  seats: Seat[];
  chosen: Set<number>;
  onToggle: (seat: Seat) => void;
}) {
  const free = seats.filter((seat) => seat.status === "UNBOOKED").length;
  return (
    <fieldset className="mt-8 first:mt-0">
      <legend className="flex w-full flex-wrap items-baseline justify-between gap-x-4 border-b border-line pb-2">
        <span className="font-bold">{area}</span>
        <span className="text-sm text-soft">
          {formatMoney(seats[0].price)} each, {free ? `${free} left` : "sold out"}
        </span>
      </legend>
      <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-2">
        {seats.map((seat) => {
          const booked = seat.status === "BOOKED";
          const selected = chosen.has(seat.id);
          return (
            <button
              key={seat.id}
              type="button"
              disabled={booked}
              aria-pressed={booked ? undefined : selected}
              aria-label={`${area} seat ${seat.number}${booked ? ", taken" : ""}`}
              onClick={() => onToggle(seat)}
              className={`h-10 rounded-b-[4px] rounded-t-[12px] border-2 text-sm font-bold tabular-nums ${
                booked
                  ? "border-transparent bg-[#e5dfe4] text-[#8b7d87]"
                  : selected
                    ? "border-[#c98f00] bg-marigold text-velvet"
                    : "border-plum/45 bg-white text-plum hover:border-plum hover:bg-plum/10"
              }`}
            >
              {seat.number}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function ShowPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const [chosen, setChosen] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const { data: show, error, reload } = useLoad(async () => (await api<Wrapped<Show>>(`shows/show/${id}`)).data, id);

  if (error && !show) return <LoadError message={error} onRetry={reload} />;
  if (!show) return <div className="skeleton h-96" aria-busy="true" />;

  const seats = show.seats ?? [];
  const areas = [...new Set(seats.map((seat) => seat.area))];
  const picked = seats.filter((seat) => chosen.has(seat.id) && seat.status === "UNBOOKED");
  const total = totalPrice(picked);
  const started = show.startTime <= nowLocal();

  function toggle(seat: Seat) {
    setProblem(undefined);
    if (!chosen.has(seat.id) && picked.length >= MAX_SEATS) {
      toast(`You can book up to ${MAX_SEATS} seats at a time.`, true);
      return;
    }
    const next = new Set(picked.map((item) => item.id));
    if (!next.delete(seat.id)) next.add(seat.id);
    setChosen(next);
  }

  async function book() {
    setBusy(true);
    setProblem(undefined);
    try {
      const result = await api<Wrapped<Reservation>>("reservations/reserve", "POST", {
        showId: show!.id,
        seatIdsToReserve: picked.map((seat) => seat.id),
        amount: total,
      });
      router.push(`/bookings/${result.data.id}?new=1`);
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 409) {
        setProblem("Someone just took one of those seats. The map is up to date again, so pick another.");
        await reload();
      } else {
        setProblem(reason instanceof Error ? reason.message : "Couldn’t book these seats.");
      }
      setBusy(false);
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="min-w-0">
        <h1 className="title break-words text-4xl sm:text-5xl">
          <Link href={`/movies/${show.movie.id}`} className="hover:text-plum">
            {show.movie.movieName}
          </Link>
        </h1>
        <p className="mt-3 text-lg">
          {formatFullDay(show.startTime)}, {formatTime(show.startTime)} to {formatTime(show.endTime)}
        </p>
        {show.theater && (
          <p className="text-soft">
            {show.theater.name}, {show.theater.location}
          </p>
        )}

        <div className="mt-8 rounded-lg border border-line bg-white p-4 sm:p-8">
          <div aria-hidden className="mx-auto mb-10 max-w-xl text-center text-sm text-soft">
            <svg viewBox="0 0 400 34" className="w-full">
              <path d="M6 30Q200 -14 394 30" fill="none" stroke="#6d1b56" strokeWidth="5" strokeLinecap="round" />
            </svg>
            Screen this way
          </div>
          {areas.map((area) => (
            <SeatArea
              key={area}
              area={area}
              seats={seats.filter((seat) => seat.area === area)}
              chosen={new Set(picked.map((seat) => seat.id))}
              onToggle={toggle}
            />
          ))}
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-soft">
            <li className="flex items-center gap-2">
              <span className="size-4 rounded-b-[2px] rounded-t-[5px] border-2 border-plum/45 bg-white" /> Free
            </li>
            <li className="flex items-center gap-2">
              <span className="size-4 rounded-b-[2px] rounded-t-[5px] border-2 border-[#c98f00] bg-marigold" /> Your pick
            </li>
            <li className="flex items-center gap-2">
              <span className="size-4 rounded-b-[2px] rounded-t-[5px] bg-[#e5dfe4]" /> Taken
            </li>
          </ul>
        </div>
      </div>

      <aside className="sticky bottom-0 z-10 -mx-4 self-start border-t border-line bg-stock px-4 py-4 sm:-mx-6 sm:px-6 lg:top-6 lg:mx-0 lg:rounded-lg lg:border-0 lg:p-6">
        <h2 className="title hidden text-3xl lg:block">Your seats</h2>
        {started ? (
          <>
            <p className="lg:mt-3">This show has already started, so it can’t be booked.</p>
            <Link href={`/movies/${show.movie.id}`} className={`${buttonClass("secondary")} mt-4 w-full`}>
              See other showtimes
            </Link>
          </>
        ) : (
          <>
            <div aria-live="polite" className="flex items-end justify-between gap-4 lg:mt-3 lg:block">
              <p className="min-w-0 max-lg:line-clamp-2">
                {picked.length ? seatSummary(picked) : "Pick a seat on the map to start."}
              </p>
              {picked.length > 0 && (
                <p className="shrink-0 text-right lg:mt-5 lg:flex lg:items-baseline lg:justify-between lg:border-t-2 lg:border-dashed lg:border-plum/30 lg:pt-5">
                  <span className="block text-sm text-soft lg:text-base">{plural(picked.length, "seat")}</span>
                  <span className="title text-3xl lg:text-4xl">{formatMoney(total)}</span>
                </p>
              )}
            </div>
            {problem && <Notice className="mt-4">{problem}</Notice>}
            <Button className="mt-4 w-full" disabled={!picked.length} busy={busy} onClick={book}>
              {picked.length ? `Book ${plural(picked.length, "seat")}` : "Book seats"}
            </Button>
          </>
        )}
      </aside>
    </div>
  );
}
