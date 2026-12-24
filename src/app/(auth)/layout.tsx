import type { ReactNode } from "react";
import { Brand } from "@/components/brand";
import { Poster } from "@/components/poster";
import { genreName } from "@/lib/format";
import { GENRES } from "@/lib/types";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="relative hidden overflow-hidden bg-velvet lg:block">
        <div className="absolute -inset-x-16 -top-24 grid rotate-[-7deg] grid-cols-3 gap-4 xl:grid-cols-4">
          {[...GENRES, ...GENRES.slice(3), ...GENRES.slice(0, 3)].map((genre, index) => (
            <Poster key={index} title={genreName(genre)} genres={[genre]} className="rounded-sm" />
          ))}
        </div>
      </div>
      <div className="flex flex-col bg-white">
        <div className="bg-velvet px-6 py-4 lg:bg-transparent lg:px-12 lg:pt-10 lg:[&_span]:text-velvet">
          <Brand href="/login" />
        </div>
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-10">{children}</main>
      </div>
    </div>
  );
}
