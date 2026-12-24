import Link from "next/link";
import { APP_NAME } from "@/lib/config";

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 text-white">
      <svg viewBox="0 0 34 22" className="h-6 w-auto" aria-hidden>
        <path d="M2 1h30v6a4 4 0 0 0 0 8v6H2v-6a4 4 0 0 0 0-8z" fill="#f5b301" />
        <path d="M23 3v16" stroke="#3a0d2e" strokeWidth="2" strokeDasharray="2.6 2" />
      </svg>
      <span className="title text-2xl">{APP_NAME}</span>
    </Link>
  );
}
