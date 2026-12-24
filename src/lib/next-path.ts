export function safeNext(value: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return "/";
  return value.startsWith("/login") || value.startsWith("/signup") ? "/" : value;
}
