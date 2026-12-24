import Link from "next/link";
import { buttonClass } from "@/lib/button-class";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6">
      <h1 className="title text-5xl">This page doesn’t exist</h1>
      <p className="text-soft">The link may be old, or the address may have a typo.</p>
      <div>
        <Link href="/" className={buttonClass()}>
          Browse movies
        </Link>
      </div>
    </main>
  );
}
