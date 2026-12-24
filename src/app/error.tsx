"use client";

import { Button } from "@/components/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6">
      <h1 className="title text-5xl">This page couldn’t load</h1>
      <p className="text-soft">Something broke while showing it. Loading it again usually helps.</p>
      <div>
        <Button onClick={reset}>Load again</Button>
      </div>
    </main>
  );
}
