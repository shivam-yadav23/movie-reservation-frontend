import { TIME_ZONE } from "./config";
import type { Genre, Seat } from "./types";

const asUtc = (local: string) => new Date(`${local.slice(0, 16)}:00Z`);

const format = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" });

const timeFormat = format({ hour: "numeric", minute: "2-digit", hour12: true });
const dayFormat = format({ weekday: "short", day: "numeric", month: "short" });
const fullDayFormat = format({ weekday: "long", day: "numeric", month: "long", year: "numeric" });
const dateFormat = format({ day: "numeric", month: "short", year: "numeric" });

export const formatTime = (local: string) => timeFormat.format(asUtc(local));
export const formatDay = (local: string) => dayFormat.format(asUtc(local));
export const formatFullDay = (local: string) => fullDayFormat.format(asUtc(local));
export const formatDate = (date: string) => dateFormat.format(new Date(`${date.slice(0, 10)}T00:00:00Z`));

export function nowLocal() {
  return new Date().toLocaleString("sv-SE", { timeZone: TIME_ZONE }).replace(" ", "T");
}

export function addMinutes(local: string, minutes: number) {
  return new Date(asUtc(local).getTime() + minutes * 60_000).toISOString().slice(0, 16);
}

export function dayLabel(local: string) {
  const today = nowLocal();
  const day = local.slice(0, 10);
  if (day === today.slice(0, 10)) return "Today";
  if (day === addMinutes(today, 24 * 60).slice(0, 10)) return "Tomorrow";
  return formatDay(local);
}

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 });

export const formatMoney = (amount: number) => rupees.format(amount);

export function totalPrice(seats: Seat[]) {
  return seats.reduce((sum, seat) => sum + Math.round(seat.price * 100), 0) / 100;
}

export function formatLength(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours ? `${hours} hr` : "", rest ? `${rest} min` : ""].filter(Boolean).join(" ");
}

export function genreName(genre: Genre) {
  const text = genre.replace("_", " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export function seatSummary(seats: Seat[]) {
  const areas = new Map<string, number[]>();
  for (const seat of seats) areas.set(seat.area, [...(areas.get(seat.area) ?? []), seat.number]);
  return [...areas].map(([area, numbers]) => `${area} ${numbers.sort((a, b) => a - b).join(", ")}`).join("; ");
}

export const ticketCode = (id: number) => `MRS${String(id).padStart(6, "0")}`;
