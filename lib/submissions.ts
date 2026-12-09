import "server-only";
import type { NextRequest } from "next/server";
import type { ZodSchema } from "zod";
import { connectDB, isDbConfigured } from "@/lib/db";
import { clientIp, hashValue, isSameOrigin, jsonError, rateLimit } from "@/lib/security";

/**
 * Shared guard for public form submissions: origin check, rate limiting,
 * schema validation, honeypot and minimum fill time.
 * Returns parsed data or a ready-to-return error response.
 */
export async function guardSubmission<T extends { website?: string; startedAt?: number }>(
  req: NextRequest,
  schema: ZodSchema<T>,
  bucket: string
): Promise<{ data: T; ipHash: string; error?: never } | { error: Response; data?: never }> {
  if (!isSameOrigin(req)) return { error: jsonError("Invalid request origin.", 403) };
  if (!isDbConfigured()) return { error: jsonError("This form is temporarily unavailable. Please call or email us instead.", 503) };

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { error: jsonError("Invalid request.", 400) };
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return { error: jsonError("Please check the highlighted fields.", 422, { fieldErrors }) };
  }

  const ipHash = hashValue(clientIp(req));
  try {
    await connectDB();
    const { allowed } = await rateLimit(`${bucket}:${ipHash}`, 5, 600);
    if (!allowed) return { error: jsonError("Too many submissions. Please try again in a few minutes, or call us directly.", 429) };
  } catch {
    return { error: jsonError("We could not process your request right now. Please try again shortly.", 503) };
  }

  const data = parsed.data;
  // Honeypot filled or submitted impossibly fast: pretend success so bots learn nothing, store nothing.
  const tooFast = typeof data.startedAt === "number" && Date.now() - data.startedAt < 2500;
  if (data.website || tooFast) return { error: new Response(JSON.stringify({ success: true, reference: "RECEIVED" }), { status: 200, headers: { "Content-Type": "application/json" } }) };

  return { data, ipHash };
}

export function isDuplicateKeyError(err: unknown) {
  return typeof err === "object" && err !== null && (err as { code?: number }).code === 11000;
}
