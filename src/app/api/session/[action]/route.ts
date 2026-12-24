import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import {
  REFRESH_COOKIE,
  callBackend,
  clearTokens,
  errorResponse,
  isOwnRequest,
  passThrough,
  saveTokens,
  unavailable,
} from "@/lib/server/backend";

export const maxDuration = 60;

const post = (path: string, body: string) =>
  callBackend(path, { method: "POST", headers: { "Content-Type": "application/json" }, body });

async function signIn(path: string, body: string) {
  const response = await post(path, body);
  if (!response) return unavailable();
  if (!response.ok) return passThrough(response);
  await saveTokens(await response.json());
  return new NextResponse(null, { status: 204 });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  if (!isOwnRequest(request)) return errorResponse(403, "Request not allowed");
  const { action } = await params;

  if (action === "login" || action === "signup") {
    return signIn(`/auth/${action}`, await request.text());
  }

  const refreshToken = (await cookies()).get(REFRESH_COOKIE)?.value;

  if (action === "refresh") {
    if (!refreshToken) return errorResponse(401, "Sign in to continue");
    const response = await post("/auth/refresh", JSON.stringify({ refreshToken }));
    if (!response || response.status >= 500) return unavailable();
    if (!response.ok) {
      await clearTokens();
      return errorResponse(401, "Sign in to continue");
    }
    await saveTokens(await response.json());
    return new NextResponse(null, { status: 204 });
  }

  if (action === "logout") {
    if (refreshToken) await post("/auth/logout", JSON.stringify({ refreshToken }));
    await clearTokens();
    return new NextResponse(null, { status: 204 });
  }

  return errorResponse(404, "Not found");
}
