export type Role = "USER" | "ADMIN" | "SUPER_ADMIN";

export const GENRES = [
  "ACTION",
  "THRILLER",
  "HORROR",
  "COMEDY",
  "SUSPENSE",
  "DRAMA",
  "ROMANCE",
  "SCIENCE_FICTION",
] as const;

export type Genre = (typeof GENRES)[number];

export type User = {
  id: number;
  firstName: string;
  lastName: string | null;
  username: string;
  email: string;
  role: Role;
  enabled: boolean;
};

export type Movie = {
  id: number;
  movieName: string;
  genre: Genre[];
  movieLength: number;
  movieLanguage: string;
  releaseDate: string;
};

export type Theater = { id: number; name: string; location: string };

export type Seat = {
  id: number;
  status: "BOOKED" | "UNBOOKED";
  price: number;
  number: number;
  area: string;
};

export type Show = {
  id: number;
  movie: Movie;
  theater: Theater | null;
  startTime: string;
  endTime: string;
  seats?: Seat[];
};

export type ReservationStatus = "BOOKED" | "CANCELED";

export type Reservation = {
  id: number;
  user: { id: number; username: string };
  show: Show;
  seatsReserved: Seat[];
  amountPaid: number;
  reservationStatus: ReservationStatus;
  createdAt: string;
};

export type Stats = {
  bookedReservations: number;
  canceledReservations: number;
  revenue: number;
  canceledAmount: number;
};

export type Page<T> = {
  totalPages: number;
  totalElements: number;
  currentPageData: T[];
  currentCount: number;
};

export type Wrapped<T> = { message: string; data: T };
