"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Poster } from "@/components/poster";
import { Empty, LoadError, buttonClass } from "@/components/ui";
import { isAdmin, useUser } from "@/components/user-context";
import { api, fetchAll } from "@/lib/api";
import { dayLabel, formatDate, formatLength, formatTime, genreName, nowLocal } from "@/lib/format";
import type { Movie, Show, Wrapped } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function MoviePage() {
  const { id } = useParams<{ id: string }>();
  const user = useUser();
  const [chosenDay, setChosenDay] = useState<string>();
  const { data, error, reload } = useLoad(async () => {
    const [movie, shows] = await Promise.all([
      api<Wrapped<Movie>>(`movies/movie/${id}`),
      fetchAll<Show>("shows/filter", { movieId: id }),
    ]);
    const now = nowLocal();
    return { movie: movie.data, shows: shows.filter((show) => show.startTime > now) };
  }, id);

  if (error) return <LoadError message={error} onRetry={reload} />;
  if (!data) return <div className="skeleton h-96" aria-busy="true" />;

  const { movie, shows } = data;
  const days = [...new Set(shows.map((show) => show.startTime.slice(0, 10)))];
  const day = chosenDay && days.includes(chosenDay) ? chosenDay : days[0];
  const theaters = new Map<number, { name: string; location: string; shows: Show[] }>();
  for (const show of shows.filter((item) => item.startTime.startsWith(day))) {
    const key = show.theater?.id ?? 0;
    const entry = theaters.get(key) ?? {
      name: show.theater?.name ?? "Theater to be announced",
      location: show.theater?.location ?? "",
      shows: [],
    };
    entry.shows.push(show);
    theaters.set(key, entry);
  }

  const facts = [
    ["Genre", movie.genre.map(genreName).join(", ")],
    ["Language", movie.movieLanguage],
    ["Length", formatLength(movie.movieLength)],
    ["Released", formatDate(movie.releaseDate)],
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-12">
      <Poster title={movie.movieName} genres={movie.genre} className="hidden self-start rounded-sm md:block" />
      <div className="min-w-0">
        <div className="flex gap-4">
          <Poster title={movie.movieName} genres={movie.genre} className="w-24 shrink-0 self-start rounded-sm md:hidden" />
          <h1 className="title break-words text-5xl sm:text-6xl lg:text-7xl">{movie.movieName}</h1>
        </div>
        <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-4 sm:flex sm:flex-wrap">
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-soft">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-10" aria-labelledby="showtimes">
          <h2 id="showtimes" className="title text-3xl">
            Showtimes
          </h2>
          {days.length === 0 ? (
            <div className="mt-4">
              <Empty
                title="No upcoming shows"
                action={
                  isAdmin(user) ? (
                    <Link href="/admin/shows" className={buttonClass()}>
                      Schedule a show
                    </Link>
                  ) : (
                    <Link href="/" className={buttonClass("secondary")}>
                      Browse other movies
                    </Link>
                  )
                }
              >
                This movie isn’t scheduled in any theater right now.
              </Empty>
            </div>
          ) : (
            <>
              <div role="group" aria-label="Day" className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
                {days.map((item) => (
                  <button
                    key={item}
                    aria-pressed={item === day}
                    onClick={() => setChosenDay(item)}
                    className={`min-h-11 whitespace-nowrap rounded-md border px-4 font-semibold ${
                      item === day ? "border-velvet bg-velvet text-white" : "border-line bg-white hover:border-plum hover:text-plum"
                    }`}
                  >
                    {dayLabel(`${item}T00:00`)}
                  </button>
                ))}
              </div>
              <ul className="mt-5 divide-y divide-line rounded-lg border border-line bg-white">
                {[...theaters.values()].map((theater) => (
                  <li key={theater.name + theater.location} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="sm:w-56 sm:shrink-0">
                      <h3 className="font-bold">{theater.name}</h3>
                      <p className="text-sm text-soft">{theater.location}</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {theater.shows.map((show) => (
                        <Link
                          key={show.id}
                          href={`/shows/${show.id}`}
                          className="rounded-md border border-plum px-4 py-2 font-bold text-plum hover:bg-plum hover:text-white"
                        >
                          <span className="sr-only">Pick seats for </span>
                          {formatTime(show.startTime)}
                        </Link>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
