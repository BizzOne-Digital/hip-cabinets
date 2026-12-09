import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function siteUrl() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Converts a Mongo lean document into a plain JSON-safe object with a string id. */
export function serialize<T>(doc: unknown): T {
  return JSON.parse(
    JSON.stringify(doc, (key, value) => (key === "__v" ? undefined : value)),
    (key, value) => value
  ) as T;
}

export function withId<T>(doc: Record<string, unknown> | null | undefined): T | null {
  if (!doc) return null;
  const plain = serialize<Record<string, unknown>>(doc);
  const { _id, ...rest } = plain;
  return { id: String(_id), ...rest } as T;
}

export function formatDate(value: string | Date) {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(value: string | Date) {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString("en-CA", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

/** Deep-merge stored values over defaults so newly added fields always have a value. */
export function mergeDefaults<T>(defaults: T, stored: unknown): T {
  if (stored === null || stored === undefined) return defaults;
  if (Array.isArray(defaults)) return (Array.isArray(stored) ? stored : defaults) as T;
  if (typeof defaults === "object" && defaults !== null) {
    if (typeof stored !== "object" || Array.isArray(stored)) return defaults;
    const out: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
    for (const [k, v] of Object.entries(stored as Record<string, unknown>)) {
      if (k === "_id" || k === "__v" || k === "createdAt" || k === "updatedAt" || k === "key") continue;
      out[k] = k in out ? mergeDefaults(out[k], v) : v;
    }
    return out as T;
  }
  return (typeof stored === typeof defaults ? stored : defaults) as T;
}
