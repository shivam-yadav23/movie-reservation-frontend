"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { AdminHeader, FormDialog, TableFrame, TableSkeleton } from "@/components/admin";
import { useToast } from "@/components/toast";
import { Button, ConfirmDialog, Empty, Field, LoadError, Pagination } from "@/components/ui";
import { api, query } from "@/lib/api";
import { formatDate, formatLength, genreName } from "@/lib/format";
import { GENRES, type Movie, type Page } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

function MovieForm({ movie, onClose, onSaved }: { movie?: Movie; onClose: () => void; onSaved: () => void }) {
  const toast = useToast();
  return (
    <FormDialog
      title={movie ? "Edit movie" : "Add a movie"}
      action={movie ? "Save changes" : "Add movie"}
      onClose={onClose}
      onSave={async (form) => {
        const body = {
          movieName: String(form.get("movieName")).trim(),
          genre: form.getAll("genre"),
          movieLength: Number(form.get("movieLength")),
          movieLanguage: String(form.get("movieLanguage")).trim(),
          releaseDate: form.get("releaseDate"),
        };
        if (!body.genre.length) throw new Error("Pick at least one genre.");
        if (movie) await api(`movies/movie/update/${movie.id}`, "PUT", body);
        else await api("movies/create", "POST", body);
        toast(movie ? "Changes saved" : "Movie added");
        onSaved();
      }}
    >
      {(errors) => (
        <>
          <Field label="Name" name="movieName" defaultValue={movie?.movieName} maxLength={255} required error={errors.movieName} />
          <fieldset>
            <legend className="text-sm font-semibold">Genres</legend>
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
              {GENRES.map((genre) => (
                <label key={genre} className="flex min-h-8 items-center gap-2">
                  <input
                    type="checkbox"
                    name="genre"
                    value={genre}
                    defaultChecked={movie?.genre.includes(genre)}
                    className="size-4 accent-plum"
                  />
                  {genreName(genre)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-5 sm:grid-cols-3">
            <Field
              label="Length in minutes"
              name="movieLength"
              type="number"
              min={1}
              max={1000}
              defaultValue={movie?.movieLength}
              required
              error={errors.movieLength}
            />
            <Field label="Language" name="movieLanguage" defaultValue={movie?.movieLanguage} maxLength={255} required error={errors.movieLanguage} />
            <Field label="Release date" name="releaseDate" type="date" defaultValue={movie?.releaseDate} required error={errors.releaseDate} />
          </div>
        </>
      )}
    </FormDialog>
  );
}

export default function AdminMoviesPage() {
  const toast = useToast();
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Movie | "new">();
  const [deleting, setDeleting] = useState<Movie>();
  const path = `movies/filter${query({ page, size: 20 })}`;
  const { data, error, reload } = useLoad(() => api<Page<Movie>>(path), path);

  return (
    <>
      <AdminHeader title="Movies">
        <Button onClick={() => setEditing("new")}>
          <Plus className="size-5" aria-hidden />
          Add a movie
        </Button>
      </AdminHeader>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.currentPageData.length === 0 && page === 0 ? (
        <Empty title="No movies yet">Add the first one to start scheduling shows.</Empty>
      ) : (
        <TableFrame label="Movies">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Genres</th>
              <th scope="col">Language</th>
              <th scope="col">Length</th>
              <th scope="col">Released</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.currentPageData.map((movie) => (
              <tr key={movie.id}>
                <td className="min-w-40 font-bold">{movie.movieName}</td>
                <td className="min-w-32">{movie.genre.map(genreName).join(", ")}</td>
                <td>{movie.movieLanguage}</td>
                <td className="whitespace-nowrap">{formatLength(movie.movieLength)}</td>
                <td className="whitespace-nowrap">{formatDate(movie.releaseDate)}</td>
                <td className="whitespace-nowrap text-right">
                  <Button variant="quiet" small onClick={() => setEditing(movie)} aria-label={`Edit ${movie.movieName}`}>
                    Edit
                  </Button>
                  <Button variant="quiet" small onClick={() => setDeleting(movie)} aria-label={`Delete ${movie.movieName}`}>
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </TableFrame>
      )}
      <Pagination page={page} pages={data?.totalPages ?? 0} onChange={setPage} />
      {editing && (
        <MovieForm
          movie={editing === "new" ? undefined : editing}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            void reload();
          }}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this movie?"
          action="Delete movie"
          onClose={() => setDeleting(undefined)}
          onConfirm={async () => {
            await api(`movies/movie/delete/${deleting.id}`, "DELETE");
            toast("Movie deleted");
            setDeleting(undefined);
            await reload();
          }}
        >
          {deleting.movieName} will be removed for good. Movies that still have shows can’t be deleted.
        </ConfirmDialog>
      )}
    </>
  );
}
