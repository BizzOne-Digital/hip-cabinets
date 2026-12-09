import type { BookingSettings } from "@/types/content";

/** Shared (client + server) booking availability rules. Dates are local YYYY-MM-DD strings. */

export function toISODate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function parseISODate(s: string) {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function dateBounds(settings: BookingSettings, now = new Date()) {
  const min = new Date(now.getFullYear(), now.getMonth(), now.getDate() + Math.max(0, settings.minNoticeDays));
  const max = new Date(now.getFullYear(), now.getMonth(), now.getDate() + Math.max(1, settings.maxAdvanceDays));
  return { min: toISODate(min), max: toISODate(max) };
}

export function isDateAvailable(date: string, settings: BookingSettings, now = new Date()) {
  const { min, max } = dateBounds(settings, now);
  if (date < min || date > max) return false;
  if (settings.unavailableDates.includes(date)) return false;
  const day = settings.hours[parseISODate(date).getDay()];
  return Boolean(day?.open);
}

export function timeSlots(date: string, settings: BookingSettings) {
  const day = settings.hours[parseISODate(date).getDay()];
  if (!day?.open) return [];
  const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const step = Math.max(15, settings.slotMinutes || 60);
  const slots: string[] = [];
  for (let m = toMin(day.start); m + step <= toMin(day.end); m += step) {
    slots.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  }
  return slots;
}

export function formatTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function formatLongDate(date: string) {
  return parseISODate(date).toLocaleDateString("en-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

/** Current wall-clock time in Ontario, so server-side date rules match what customers see. */
export function torontoNow() {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "America/Toronto" }));
}
