import type { Metadata } from "next";
import { Suspense } from "react";
import { MovieBrowser } from "./movie-browser";

export const metadata: Metadata = { title: "Movies" };

export default function MoviesPage() {
  return (
    <Suspense>
      <MovieBrowser />
    </Suspense>
  );
}
