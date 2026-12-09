import "server-only";
import crypto from "crypto";
import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { RateLimit } from "@/models/RateLimit";

export function clientIp(req: NextRequest | Request) {
  const h = req.headers;
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "unknown").trim();
}

export function hashValue(value: string) {
  return crypto.createHash("sha256").update(`${process.env.SESSION_SECRET ?? ""}:${value}`).digest("hex");
}

/**
 * CSRF / origin protection for state-changing requests.
 * Browsers always send Origin on cross-site POST/PATCH/DELETE; it must match this host.
 */
export function isSameOrigin(req: NextRequest | Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!origin || !host) return false;
  try {
    const o = new URL(origin);
    if (o.host === host) return true;
    const app = process.env.APP_URL ? new URL(process.env.APP_URL).host : null;
    return app !== null && o.host === app;
  } catch {
    return false;
  }
}

export function jsonError(message: string, status: number, extra?: Record<string, unknown>) {
  return NextResponse.json({ success: false, error: message, ...extra }, { status, headers: { "Cache-Control": "no-store" } });
}

export function jsonOk(data: Record<string, unknown> = {}, status = 200) {
  return NextResponse.json({ success: true, ...data }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Fixed-window rate limiter stored in MongoDB so it holds across serverless instances. */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  await connectDB();
  const windowStart = Math.floor(Date.now() / (windowSeconds * 1000));
  const id = `${key}:${windowStart}`;
  const doc = await RateLimit.findOneAndUpdate(
    { key: id },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((windowStart + 1) * windowSeconds * 1000 + 60_000) } },
    { upsert: true, new: true }
  ).lean<{ count: number }>();
  return { allowed: (doc?.count ?? 0) <= limit, count: doc?.count ?? 0 };
}

export function makeReference(prefix: string) {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}-${ymd}-${rand}`;
}
