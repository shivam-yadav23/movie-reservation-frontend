"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { FormDialog } from "@/components/admin";
import { useToast } from "@/components/toast";
import { Button, Field, SelectField } from "@/components/ui";
import { api } from "@/lib/api";
import { addMinutes, nowLocal, plural } from "@/lib/format";
import type { Movie, Show, Theater } from "@/lib/types";

type Area = { key: number; area: string; seatCount: string; seatPrice: string };

const starterAreas: Area[] = [
  { key: 1, area: "Regular", seatCount: "40", seatPrice: "180" },
  { key: 2, area: "Recliner", seatCount: "12", seatPrice: "420" },
];

export function ShowForm({
  show,
  movies,
  theaters,
  onClose,
  onSaved,
}: {
  show?: Show;
  movies: Movie[];
  theaters: Theater[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [movieId, setMovieId] = useState(String(show?.movie.id ?? ""));
  const [start, setStart] = useState(show?.startTime.slice(0, 16) ?? "");
  const [end, setEnd] = useState(show?.endTime.slice(0, 16) ?? "");
  const [areas, setAreas] = useState(starterAreas);

  function suggestEnd(nextMovie: string, nextStart: string) {
    const movie = movies.find((item) => String(item.id) === nextMovie);
    if (movie && nextStart) setEnd(addMinutes(nextStart, movie.movieLength));
  }

  const setArea = (key: number, change: Partial<Area>) =>
    setAreas((list) => list.map((item) => (item.key === key ? { ...item, ...change } : item)));

  async function save(form: FormData) {
    const theaterId = Number(form.get("theaterId"));
    if (end <= start) throw new Error("The show has to end after it starts.");
    if (!show) {
      const seats = areas.map((item) => ({
        area: item.area.trim(),
        seatCount: Number(item.seatCount),
        seatPrice: Number(item.seatPrice),
      }));
      if (new Set(seats.map((item) => item.area)).size !== seats.length) throw new Error("Give each seating area its own name.");
      await api("shows/show/create", "POST", { movieId: Number(movieId), theaterId, startTime: start, endTime: end, seats });
      toast("Show scheduled");
    } else {
      if (start !== show.startTime.slice(0, 16) || end !== show.endTime.slice(0, 16)) {
        await api(`shows/show/update/timings/${show.id}`, "PATCH", { startTime: start, endTime: end });
      }
      if (theaterId !== show.theater?.id) await api(`shows/show/update/theatre/${show.id}`, "PATCH", { theaterId });
      if (Number(movieId) !== show.movie.id) {
        await api(`shows/show/update/movie/${show.id}`, "PATCH", { movieId: Number(movieId) });
      }
      toast("Changes saved");
    }
    onSaved();
  }

  return (
    <FormDialog title={show ? "Edit show" : "Schedule a show"} action={show ? "Save changes" : "Schedule show"} onClose={onClose} onSave={save}>
      {(errors) => (
        <>
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              label="Movie"
              name="movieId"
              value={movieId}
              required
              error={errors.movieId}
              onChange={(event) => {
                setMovieId(event.target.value);
                suggestEnd(event.target.value, start);
              }}
            >
              <option value="">Choose a movie</option>
              {movies.map((movie) => (
                <option key={movie.id} value={movie.id}>
                  {movie.movieName}
                </option>
              ))}
            </SelectField>
            <SelectField label="Theater" name="theaterId" defaultValue={show?.theater?.id ?? ""} required error={errors.theaterId}>
              <option value="">Choose a theater</option>
              {theaters.map((theater) => (
                <option key={theater.id} value={theater.id}>
                  {theater.name}, {theater.location}
                </option>
              ))}
            </SelectField>
            <Field
              label="Starts"
              type="datetime-local"
              value={start}
              min={nowLocal().slice(0, 16)}
              required
              error={errors.startTime}
              onChange={(event) => {
                setStart(event.target.value);
                suggestEnd(movieId, event.target.value);
              }}
            />
            <Field
              label="Ends"
              type="datetime-local"
              value={end}
              min={start}
              required
              hint="Filled in from the movie’s length"
              error={errors.endTime}
              onChange={(event) => setEnd(event.target.value)}
            />
          </div>
          {!show && (
            <fieldset className="border-t border-line pt-5">
              <legend className="sr-only">Seating areas</legend>
              <p className="font-bold">
                Seating areas{" "}
                <span className="font-normal text-soft">
                  ({plural(areas.reduce((sum, item) => sum + (Number(item.seatCount) || 0), 0), "seat")})
                </span>
              </p>
              <div className="mt-3 flex flex-col gap-4">
                {areas.map((item) => (
                  <div key={item.key} className="grid grid-cols-[minmax(0,1fr)_4.5rem_5.5rem_2.5rem] items-end gap-2">
                    <Field label="Name" value={item.area} maxLength={255} required onChange={(event) => setArea(item.key, { area: event.target.value })} />
                    <Field label="Seats" type="number" min={1} max={1000} value={item.seatCount} required onChange={(event) => setArea(item.key, { seatCount: event.target.value })} />
                    <Field label="Price (₹)" type="number" min={0} max={999999.99} step="0.01" value={item.seatPrice} required onChange={(event) => setArea(item.key, { seatPrice: event.target.value })} />
                    <button
                      type="button"
                      disabled={areas.length === 1}
                      onClick={() => setAreas((list) => list.filter((other) => other.key !== item.key))}
                      aria-label={`Remove ${item.area || "area"}`}
                      className="grid h-11 place-items-center rounded-md text-soft hover:text-bad disabled:opacity-30"
                    >
                      <Trash2 className="size-5" />
                    </button>
                  </div>
                ))}
              </div>
              <Button
                variant="quiet"
                small
                className="mt-3"
                disabled={areas.length >= 20}
                onClick={() =>
                  setAreas((list) => [
                    ...list,
                    { key: Math.max(...list.map((item) => item.key)) + 1, area: "", seatCount: "20", seatPrice: "" },
                  ])
                }
              >
                <Plus className="size-4" aria-hidden />
                Add an area
              </Button>
            </fieldset>
          )}
        </>
      )}
    </FormDialog>
  );
}
