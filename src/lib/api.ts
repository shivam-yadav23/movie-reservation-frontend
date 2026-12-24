import type { Page } from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

const REFRESHED_AT = "mrs-refreshed-at";

function send(url: string, method: Method, body?: unknown) {
  return fetch(url, {
    method,
    cache: "no-store",
    headers: { "X-Mrs-Client": "web", ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  }).catch(() => {
    throw new ApiError("You seem to be offline. Check your connection and try again.", 0);
  });
}

async function read<T>(response: Response): Promise<T> {
  const body = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(body?.message ?? "Something went wrong. Try again.", response.status, body?.fieldErrors ?? {});
  }
  return body as T;
}

async function refreshSession(failedAt: number) {
  const run = async () => {
    if (Number(localStorage.getItem(REFRESHED_AT)) > failedAt) return true;
    const response = await send("/api/session/refresh", "POST");
    if (response.status === 401) return false;
    await read(response);
    localStorage.setItem(REFRESHED_AT, String(Date.now()));
    return true;
  };
  return navigator.locks ? navigator.locks.request("mrs-refresh", run) : run();
}

export async function api<T>(path: string, method: Method = "GET", body?: unknown): Promise<T> {
  const url = `/api/backend/${path}`;
  const startedAt = Date.now();
  let response = await send(url, method, body);
  if (response.status === 401) {
    if (!(await refreshSession(startedAt))) {
      const here = window.location.pathname + window.location.search;
      window.location.assign(`/login?next=${encodeURIComponent(here)}`);
      return new Promise<T>(() => {});
    }
    response = await send(url, method, body);
  }
  return read<T>(response);
}

export async function session(action: "login" | "signup" | "logout", body?: unknown) {
  await read(await send(`/api/session/${action}`, "POST", body ?? {}));
}

export function query(params: Record<string, string | number | null | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== "") search.set(key, String(value));
  }
  return search.size ? `?${search}` : "";
}

export async function fetchAll<T>(path: string, params: Record<string, string | number> = {}) {
  const sizeName = path === "movies/all" ? "pageSize" : "size";
  const items: T[] = [];
  for (let page = 0, pages = 1; page < pages; page++) {
    const result = await api<Page<T>>(path + query({ ...params, page, [sizeName]: 100 }));
    items.push(...result.currentPageData);
    pages = result.totalPages;
  }
  return items;
}
