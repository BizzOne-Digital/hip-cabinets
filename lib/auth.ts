import "server-only";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import { AdminSession } from "@/models/AdminSession";
import { AdminUser } from "@/models/AdminUser";
import { isSameOrigin, jsonError } from "@/lib/security";

export const SESSION_COOKIE = "hip_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export type AdminIdentity = { id: string; email: string; name: string; role: string };

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function createSession(userId: string, meta: { ip?: string; userAgent?: string }) {
  await connectDB();
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await AdminSession.create({ tokenHash: hashToken(token), user: userId, expiresAt, ip: meta.ip, userAgent: meta.userAgent?.slice(0, 200) });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await connectDB();
    await AdminSession.deleteOne({ tokenHash: hashToken(token) });
  }
  jar.delete(SESSION_COOKIE);
}

export async function destroyOtherSessions(userId: string) {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  await AdminSession.deleteMany({ user: userId, ...(token ? { tokenHash: { $ne: hashToken(token) } } : {}) });
}

/** Resolves the current admin from the session cookie. Memoized per request. */
export const getCurrentAdmin = cache(async (): Promise<AdminIdentity | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || !process.env.MONGODB_URI) return null;
  try {
    await connectDB();
    const session = await AdminSession.findOne({ tokenHash: hashToken(token), expiresAt: { $gt: new Date() } }).lean<{ user: unknown }>();
    if (!session) return null;
    const user = await AdminUser.findById(session.user).lean<{ _id: unknown; email: string; name: string; role: string }>();
    if (!user) return null;
    return { id: String(user._id), email: user.email, name: user.name, role: user.role };
  } catch {
    return null;
  }
});

/** For admin Server Components: redirects to login when unauthenticated. */
export async function requireAdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/**
 * For admin Route Handlers: verifies session and (for mutations) same-origin.
 * Returns either the admin or an error Response to return directly.
 */
export async function requireAdminApi(req: NextRequest | Request): Promise<{ admin: AdminIdentity; error?: never } | { admin?: never; error: Response }> {
  if (req.method !== "GET" && req.method !== "HEAD" && !isSameOrigin(req)) {
    return { error: jsonError("Invalid request origin.", 403) };
  }
  const admin = await getCurrentAdmin();
  if (!admin) return { error: jsonError("Authentication required.", 401) };
  return { admin };
}
