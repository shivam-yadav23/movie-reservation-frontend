import type { ReactNode } from "react";
import type { Genre } from "@/lib/types";

type Style = { ground: string; shape: string; second: string; text: string; art: ReactNode };

const lines = (count: number, draw: (index: number) => ReactNode) => Array.from({ length: count }, (_, index) => draw(index));

const styles: Record<Genre, Style> = {
  ACTION: {
    ground: "#d8391f",
    shape: "#ffd9a0",
    second: "#8f1d10",
    text: "#fff4e2",
    art: (
      <>
        <path d="M-10 150 210 -20v52L-10 210z" fill="var(--second)" />
        <path d="M-10 176 210 30v14L-10 196z" fill="var(--shape)" />
        <path d="M-10 214 210 84v7L-10 226z" fill="var(--shape)" />
      </>
    ),
  },
  THRILLER: {
    ground: "#123a5e",
    shape: "#f2644b",
    second: "#0a2440",
    text: "#f0f6fb",
    art: (
      <>
        {lines(6, (index) => (
          <circle key={index} cx={128 - index * 5} cy={86 + index * 3} r={92 - index * 15} fill={index % 2 ? "var(--ground)" : "var(--second)"} />
        ))}
        <circle cx="100" cy="102" r="11" fill="var(--shape)" />
      </>
    ),
  },
  HORROR: {
    ground: "#1d3b30",
    shape: "#d5e8a8",
    second: "#0e211a",
    text: "#eef6da",
    art: (
      <>
        <path d="M0 0h200v64l-18 62-16-50-20 84-22-78-20 48-24-62-18 92-24-84-18 40L0 84z" fill="var(--second)" />
        <ellipse cx="72" cy="42" rx="17" ry="9" fill="var(--shape)" />
        <ellipse cx="130" cy="42" rx="17" ry="9" fill="var(--shape)" />
        <ellipse cx="72" cy="42" rx="3" ry="9" fill="var(--second)" />
        <ellipse cx="130" cy="42" rx="3" ry="9" fill="var(--second)" />
      </>
    ),
  },
  COMEDY: {
    ground: "#f5b301",
    shape: "#d9417a",
    second: "#fff3c9",
    text: "#3a0d2e",
    art: (
      <>
        <circle cx="54" cy="58" r="36" fill="var(--second)" />
        <circle cx="146" cy="58" r="36" fill="var(--second)" />
        <circle cx="64" cy="66" r="14" fill="#3a0d2e" />
        <circle cx="136" cy="50" r="14" fill="#3a0d2e" />
        <path d="M36 116h128a64 52 0 0 1-128 0z" fill="var(--shape)" />
      </>
    ),
  },
  SUSPENSE: {
    ground: "#4b3c92",
    shape: "#f7c948",
    second: "#2b2160",
    text: "#f5f1ff",
    art: (
      <>
        {lines(8, (index) => (
          <rect key={index} x={index * 25} y={168 - index * 20} width="25.5" height="200" fill="var(--second)" />
        ))}
        <circle cx="52" cy="54" r="24" fill="var(--shape)" />
        <path d="M157 8h11v20h-11z" fill="var(--shape)" />
      </>
    ),
  },
  DRAMA: {
    ground: "#84264a",
    shape: "#f3c6b5",
    second: "#5d1431",
    text: "#fff0ea",
    art: (
      <>
        {lines(5, (index) => (
          <rect key={index} x={index * 44 - 4} y="-10" width="22" height="330" fill="var(--second)" />
        ))}
        <path d="M100 26c36 0 54 26 54 62 0 38-22 64-54 64S46 126 46 88c0-36 18-62 54-62z" fill="var(--shape)" />
        <path d="M66 78c8-9 18-9 26 0M108 78c8-9 18-9 26 0M78 122c14-14 30-14 44 0" fill="none" stroke="var(--second)" strokeWidth="6" strokeLinecap="round" />
      </>
    ),
  },
  ROMANCE: {
    ground: "#f2a0b5",
    shape: "#c42a55",
    second: "#fff0f3",
    text: "#5b0e2b",
    art: (
      <>
        <circle cx="72" cy="92" r="54" fill="var(--shape)" />
        <circle cx="128" cy="92" r="54" fill="var(--second)" />
        <path d="M100 46a54 54 0 0 1 0 92 54 54 0 0 1 0-92z" fill="#f5b301" />
      </>
    ),
  },
  SCIENCE_FICTION: {
    ground: "#0c6e78",
    shape: "#ffb68a",
    second: "#07444c",
    text: "#e9fbf8",
    art: (
      <>
        <path d="M0 150h200v170H0z" fill="var(--second)" />
        <circle cx="100" cy="92" r="50" fill="var(--shape)" />
        <ellipse cx="100" cy="92" rx="88" ry="17" fill="none" stroke="var(--text)" strokeWidth="6" transform="rotate(-16 100 92)" />
        <path d="M55 70a50 50 0 0 1 90 0l-94 26z" fill="var(--shape)" />
      </>
    ),
  },
};

const posterOrder: Genre[] = [
  "SCIENCE_FICTION",
  "HORROR",
  "ROMANCE",
  "COMEDY",
  "SUSPENSE",
  "THRILLER",
  "ACTION",
  "DRAMA",
];

export function Poster({ title, genres, className = "" }: { title: string; genres: Genre[]; className?: string }) {
  const style = styles[posterOrder.find((genre) => genres.includes(genre)) ?? "DRAMA"];
  const longest = Math.max(...title.split(/\s+/).map((word) => word.length), 1);
  const size = Math.min(146 / longest, title.length > 26 ? 15 : title.length > 14 ? 20 : 27);
  return (
    <div
      aria-hidden
      className={`relative aspect-[2/3] overflow-hidden ${className}`}
      style={
        {
          "--ground": style.ground,
          "--shape": style.shape,
          "--second": style.second,
          "--text": style.text,
          background: style.ground,
          containerType: "inline-size",
        } as React.CSSProperties
      }
    >
      <svg viewBox="0 0 200 300" className="absolute inset-0 size-full">
        {style.art}
        <path d="M0 196h200v104H0z" fill="var(--ground)" />
      </svg>
      <p
        className="title absolute inset-x-[7%] bottom-[5%] break-words"
        style={{ color: style.text, fontSize: `${size}cqw`, fontWeight: 900, lineHeight: 0.86 }}
      >
        {title}
      </p>
    </div>
  );
}
