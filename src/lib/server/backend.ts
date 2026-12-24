import "server-only";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";

export const ACCESS_COOKIE = "mrs_access";
export const REFRESH_COOKIE = "mrs_refresh";

const REFRESH_LIFETIME = 7 * 24 * 60 * 60;
const TIMEOUT = 55_000;

type Tokens = { token: string; refreshToken: string; expiresIn: number };

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

export function errorResponse(status: number, message: string) {
  return NextResponse.json({ status, message }, { status });
}

export function isOwnRequest(request: NextRequest) {
  return request.headers.get("x-mrs-client") === "web";
}

export async function callBackend(path: string, init: RequestInit) {
  const base = process.env.API_URL?.replace(/\/+$/, "");
  if (!base) {
    console.error("API_URL is not set");
    return null;
  }
  try {
    return await fetch(base + path, {
      ...init,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT),
    });
  } catch (error) {
    console.error("Backend request failed", error instanceof Error ? error.name : "unknown");
    return null;
  }
}

export const unavailable = () =>
  errorResponse(503, "The booking server isn't responding. Try again in a minute.");

export async function saveTokens(tokens: Tokens) {
  const store = await cookies();
  store.set(ACCESS_COOKIE, tokens.token, { ...cookieOptions, maxAge: tokens.expiresIn });
  store.set(REFRESH_COOKIE, tokens.refreshToken, { ...cookieOptions, maxAge: REFRESH_LIFETIME });
}

export async function clearTokens() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function passThrough(response: Response) {
  if (response.status === 204) return new NextResponse(null, { status: 204 });
  const isJson = response.headers.get("content-type")?.includes("application/json");
  if (!isJson) return errorResponse(response.ok ? 502 : response.status, "The booking server gave an unexpected answer.");
  return new NextResponse(await response.text(), {
    status: response.status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
