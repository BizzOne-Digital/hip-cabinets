/** Client-side twin of the server helper: finds every uploaded image URL inside a value. */
export function collectUrls(value: unknown, out = new Set<string>()) {
  if (typeof value === "string") {
    if (value.startsWith("/api/uploads/")) out.add(value);
  } else if (Array.isArray(value)) value.forEach((v) => collectUrls(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => collectUrls(v, out));
  return out;
}
