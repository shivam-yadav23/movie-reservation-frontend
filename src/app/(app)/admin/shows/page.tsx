"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AdminHeader, TableFrame, TableSkeleton } from "@/components/admin";
import { useToast } from "@/components/toast";
import { Badge, Button, ConfirmDialog, Empty, Field, LoadError, Pagination, SelectField, buttonClass } from "@/components/ui";
import { api, fetchAll, query } from "@/lib/api";
import { formatDay, formatTime, nowLocal } from "@/lib/format";
import type { Movie, Page, Show, Theater } from "@/lib/types";
import { useLoad } from "@/lib/use-load";
import { ShowForm } from "./show-form";

export default function AdminShowsPage() {
  const toast = useToast();
  const [page, setPage] = useState(0);
  const [filters, setFilters] = useState({ movieId: "", theaterId: "", showDate: "" });
  const [editing, setEditing] = useState<Show | "new">();
  const [deleting, setDeleting] = useState<Show>();
  const path = `shows/filter${query({ ...filters, page, size: 20 })}`;
  const { data, error, reload } = useLoad(() => api<Page<Show>>(path), path);
  const options = useLoad(async () => {
    const [movies, theaters] = await Promise.all([fetchAll<Movie>("movies/all"), fetchAll<Theater>("theaters/all")]);
    return { movies, theaters };
  }, "options");

  const movies = options.data?.movies ?? [];
  const theaters = options.data?.theaters ?? [];
  const ready = movies.length > 0 && theaters.length > 0;
  const now = nowLocal();

  function filter(change: Partial<typeof filters>) {
    setFilters({ ...filters, ...change });
    setPage(0);
  }

  return (
    <>
      <AdminHeader title="Shows">
        <Button onClick={() => setEditing("new")} disabled={!ready}>
          <Plus className="size-5" aria-hidden />
          Schedule a show
        </Button>
      </AdminHeader>
      {options.error && <LoadError message={options.error} onRetry={options.reload} />}
      {options.data && !ready ? (
        <Empty
          title="Add a movie and a theater first"
          action={
            <Link href={movies.length ? "/admin/theaters" : "/admin/movies"} className={buttonClass()}>
              {movies.length ? "Go to theaters" : "Go to movies"}
            </Link>
          }
        >
          A show puts one movie in one theater at a set time.
        </Empty>
      ) : (
        <>
          <div className="mb-5 grid gap-4 sm:grid-cols-3">
            <SelectField label="Movie" value={filters.movieId} onChange={(event) => filter({ movieId: event.target.value })}>
              <option value="">All movies</option>
              {movies.map((movie) => (
                <option key={movie.id} value={movie.id}>
                  {movie.movieName}
                </option>
              ))}
            </SelectField>
            <SelectField label="Theater" value={filters.theaterId} onChange={(event) => filter({ theaterId: event.target.value })}>
              <option value="">All theaters</option>
              {theaters.map((theater) => (
                <option key={theater.id} value={theater.id}>
                  {theater.name}
                </option>
              ))}
            </SelectField>
            <Field label="Date" type="date" value={filters.showDate} onChange={(event) => filter({ showDate: event.target.value })} />
          </div>
          {error ? (
            <LoadError message={error} onRetry={reload} />
          ) : !data ? (
            <TableSkeleton />
          ) : data.currentPageData.length === 0 ? (
            <Empty title="No shows here">Schedule one, or change the filters above.</Empty>
          ) : (
            <TableFrame label="Shows">
              <thead>
                <tr>
                  <th scope="col">When</th>
                  <th scope="col">Movie</th>
                  <th scope="col">Theater</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.currentPageData.map((show) => {
                  const past = show.startTime <= now;
                  return (
                    <tr key={show.id}>
                      <td className="whitespace-nowrap">
                        <span className="font-semibold">{formatDay(show.startTime)}</span>
                        <br />
                        {formatTime(show.startTime)} to {formatTime(show.endTime)}
                      </td>
                      <td className="min-w-40 font-bold">{show.movie.movieName}</td>
                      <td className="min-w-32">{show.theater?.name}</td>
                      <td className="whitespace-nowrap text-right">
                        {past ? (
                          <Badge tone="plain">Past show</Badge>
                        ) : (
                          <Link href={`/shows/${show.id}`} className={buttonClass("quiet", true)}>
                            Seats
                          </Link>
                        )}
                        {!past && (
                          <Button variant="quiet" small onClick={() => setEditing(show)}>
                            Edit
                          </Button>
                        )}
                        <Button variant="quiet" small onClick={() => setDeleting(show)}>
                          Delete
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </TableFrame>
          )}
          <Pagination page={page} pages={data?.totalPages ?? 0} onChange={setPage} />
        </>
      )}
      {editing && (
        <ShowForm
          show={editing === "new" ? undefined : editing}
          movies={movies}
          theaters={theaters}
          onClose={() => {
            setEditing(undefined);
            void reload();
          }}
          onSaved={() => {
            setEditing(undefined);
            void reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this show?"
          action="Delete show"
          onClose={() => setDeleting(undefined)}
          onConfirm={async () => {
            await api(`shows/show/delete/${deleting.id}`, "DELETE");
            toast("Show deleted");
            setDeleting(undefined);
            await reload();
          }}
        >
          {deleting.movie.movieName} on {formatDay(deleting.startTime)} at {formatTime(deleting.startTime)} and its seats
          will be removed. Shows that have ever been booked can’t be deleted.
        </ConfirmDialog>
      )}
    </>
  );
}
