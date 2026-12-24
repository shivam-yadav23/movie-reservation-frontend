import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import {
  ACCESS_COOKIE,
  callBackend,
  errorResponse,
  isOwnRequest,
  passThrough,
  unavailable,
} from "@/lib/server/backend";

export const maxDuration = 60;

async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  if (!isOwnRequest(request)) return errorResponse(403, "Request not allowed");
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) return errorResponse(401, "Sign in to continue");

  const { path } = await params;
  const segments = path.map((segment) => decodeURIComponent(segment));
  if (segments.some((segment) => segment === "." || segment === ".." || /[/\\]/.test(segment))) {
    return errorResponse(400, "Invalid address");
  }

  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  const body = request.method === "GET" ? undefined : await request.text();
  if (body) headers["Content-Type"] = "application/json";

  const target = `/api/v1/${segments.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
  const response = await callBackend(target, { method: request.method, headers, body: body || undefined });
  return response ? passThrough(response) : unavailable();
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
