"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { AdminHeader, FormDialog, TableFrame, TableSkeleton } from "@/components/admin";
import { useToast } from "@/components/toast";
import { Button, ConfirmDialog, Empty, Field, LoadError, Pagination } from "@/components/ui";
import { api, query } from "@/lib/api";
import type { Page, Theater } from "@/lib/types";
import { useLoad } from "@/lib/use-load";

export default function AdminTheatersPage() {
  const toast = useToast();
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Theater | "new">();
  const [deleting, setDeleting] = useState<Theater>();
  const path = `theaters/all${query({ page, size: 20 })}`;
  const { data, error, reload } = useLoad(() => api<Page<Theater>>(path), path);
  const current = editing === "new" ? undefined : editing;

  return (
    <>
      <AdminHeader title="Theaters">
        <Button onClick={() => setEditing("new")}>
          <Plus className="size-5" aria-hidden />
          Add a theater
        </Button>
      </AdminHeader>
      {error ? (
        <LoadError message={error} onRetry={reload} />
      ) : !data ? (
        <TableSkeleton />
      ) : data.currentPageData.length === 0 && page === 0 ? (
        <Empty title="No theaters yet">Add the places where you screen movies.</Empty>
      ) : (
        <TableFrame label="Theaters">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Location</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.currentPageData.map((theater) => (
              <tr key={theater.id}>
                <td className="font-bold">{theater.name}</td>
                <td>{theater.location}</td>
                <td className="whitespace-nowrap text-right">
                  <Button variant="quiet" small onClick={() => setEditing(theater)} aria-label={`Edit ${theater.name}`}>
                    Edit
                  </Button>
                  <Button variant="quiet" small onClick={() => setDeleting(theater)} aria-label={`Delete ${theater.name}`}>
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
        <FormDialog
          title={current ? "Edit theater" : "Add a theater"}
          action={current ? "Save changes" : "Add theater"}
          onClose={() => setEditing(undefined)}
          onSave={async (form) => {
            const body = { name: String(form.get("name")).trim(), location: String(form.get("location")).trim() };
            if (current) await api(`theaters/theater/update/${current.id}`, "PUT", body);
            else await api("theaters/theater/create", "POST", body);
            toast(current ? "Changes saved" : "Theater added");
            setEditing(undefined);
            await reload();
          }}
        >
          {(errors) => (
            <>
              <Field label="Name" name="name" defaultValue={current?.name} maxLength={255} required error={errors.name} />
              <Field
                label="Location"
                name="location"
                defaultValue={current?.location}
                maxLength={255}
                required
                hint="City or neighbourhood, as people should see it"
                error={errors.location}
              />
            </>
          )}
        </FormDialog>
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this theater?"
          action="Delete theater"
          onClose={() => setDeleting(undefined)}
          onConfirm={async () => {
            await api(`theaters/theater/delete/${deleting.id}`, "DELETE");
            toast("Theater deleted");
            setDeleting(undefined);
            await reload();
          }}
        >
          {deleting.name} will be removed for good. Theaters that still have shows can’t be deleted.
        </ConfirmDialog>
      )}
    </>
  );
}
