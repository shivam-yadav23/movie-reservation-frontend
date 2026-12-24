"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Poster } from "@/components/poster";
import { Button, Empty, LoadError, Pagination, buttonClass } from "@/components/ui";
import { isAdmin, useUser } from "@/components/user-context";
import { api, query } from "@/lib/api";
import { formatLength, genreName } from "@/lib/format";
import { GENRES, type Genre, type Movie, type Page } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export function MovieBrowser() {
  const user = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const name = params.get("name") ?? "";
  const language = params.get("language") ?? "";
  const genre = GENRES.find((item) => item === params.get("genre")) ?? "";
  const page = Math.max(0, Number.parseInt(params.get("page") ?? "1", 10) - 1 || 0);
  const [nameText, setNameText] = useState(name);
  const [languageText, setLanguageText] = useState(language);

  const path = `movies/filter${query({ name, genre, language, page, size: 20 })}`;
  const { data, error, loading, reload } = useLoad(() => api<Page<Movie>>(path), path);

  function update(changes: { name?: string; genre?: Genre | ""; language?: string; page?: number }) {
    const merged = { name, genre, language, page: 0, ...changes };
    const search = query({ ...merged, page: merged.page ? merged.page + 1 : "" });
    router.replace(pathname + search, { scroll: false });
  }

  useEffect(() => {
    if (nameText.trim() === name && languageText.trim() === language) return;
    const timer = setTimeout(() => update({ name: nameText.trim(), language: languageText.trim() }), 350);
    return () => clearTimeout(timer);
  });

  const filtered = Boolean(name || genre || language);

  function clear() {
    setNameText("");
    setLanguageText("");
    router.replace(pathname, { scroll: false });
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="title text-5xl sm:text-6xl">What do you want to watch?</h1>
        <div className="flex w-full gap-3 sm:w-auto">
          <label className="relative flex-1 sm:w-64">
            <span className="sr-only">Search by movie name</span>
            <Search className="pointer-events-none absolute left-3 top-3 size-5 text-soft" aria-hidden />
            <input
              type="search"
              value={nameText}
              onChange={(event) => setNameText(event.target.value)}
              placeholder="Movie name"
              className="control !pl-10"
            />
          </label>
          <label className="w-32 sm:w-40">
            <span className="sr-only">Language</span>
            <input
              type="search"
              value={languageText}
              onChange={(event) => setLanguageText(event.target.value)}
              placeholder="Language"
              className="control"
            />
          </label>
        </div>
      </div>

      <div role="group" aria-label="Genre" className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {(["", ...GENRES] as const).map((item) => (
          <button
            key={item}
            aria-pressed={genre === item}
            onClick={() => update({ genre: item })}
            className={`min-h-10 whitespace-nowrap rounded-md border px-4 font-semibold ${
              genre === item ? "border-velvet bg-velvet text-white" : "border-line bg-white hover:border-plum hover:text-plum"
            }`}
          >
            {item ? genreName(item) : "All genres"}
          </button>
        ))}
      </div>

      <section aria-label="Movies" aria-busy={loading} className="mt-8">
        {error ? (
          <LoadError message={error} onRetry={reload} />
        ) : !data ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
            {Array.from({ length: 10 }, (_, index) => (
              <div key={index} className="skeleton aspect-[2/3]" />
            ))}
          </div>
        ) : data.currentPageData.length === 0 ? (
          filtered ? (
            <Empty title="No movies match" action={<Button variant="secondary" onClick={clear}>Clear filters</Button>}>
              Try part of the name, or a different genre or language.
            </Empty>
          ) : (
            <Empty
              title="No movies yet"
              action={
                isAdmin(user) && (
                  <Link href="/admin/movies" className={buttonClass()}>
                    Add a movie
                  </Link>
                )
              }
            >
              {isAdmin(user)
                ? "Add a movie, then a theater and a show, and people can start booking."
                : "Movies will appear here as soon as they are added."}
            </Empty>
          )
        ) : (
          <>
            <ul className={`grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5 ${loading ? "opacity-60" : ""}`}>
              {data.currentPageData.map((movie) => (
                <li key={movie.id}>
                  <Link href={`/movies/${movie.id}`} className="group block">
                    <Poster title={movie.movieName} genres={movie.genre} className="rounded-sm" />
                    <h2 className="mt-3 font-bold leading-snug group-hover:text-plum group-hover:underline">{movie.movieName}</h2>
                    <p className="mt-0.5 text-sm text-soft">
                      {movie.movieLanguage}, {formatLength(movie.movieLength)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
            <Pagination page={page} pages={data.totalPages} onChange={(value) => update({ page: value })} />
          </>
        )}
      </section>
    </>
  );
}
