import type { NextRequest } from "next/server";
import { loginSchema } from "@/lib/validation/forms";
import { clientIp, hashValue, isSameOrigin, jsonError, jsonOk, rateLimit } from "@/lib/security";
import { connectDB, isDbConfigured } from "@/lib/db";
import { AdminUser } from "@/models/AdminUser";
import { AuditLog } from "@/models/AuditLog";
import { createSession, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";
// Constant hash used to keep timing similar whether or not the account exists.
const DUMMY_HASH = "$2a$12$D4qDdHbMHPLEF8N5JPlWyurwSPQ1pAFVZyZKbPa.MOZeuxgvQwrH6";

export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return jsonError("Invalid request origin.", 403);
  if (!isDbConfigured() || !process.env.SESSION_SECRET) return jsonError("Admin login is not configured on this server.", 503);
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError("Enter a valid email and password.", 422);

  await connectDB();
  const ipKey = hashValue(clientIp(req));
  const [byIp, byEmail] = await Promise.all([
    rateLimit(`login-ip:${ipKey}`, 10, 900),
    rateLimit(`login-email:${hashValue(parsed.data.email)}`, 5, 900),
  ]);
  if (!byIp.allowed || !byEmail.allowed) return jsonError("Too many login attempts. Please wait 15 minutes and try again.", 429);

  const user = await AdminUser.findOne({ email: parsed.data.email }).select("+passwordHash");
  const ok = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !ok) {
    await AuditLog.create({ actor: parsed.data.email, action: "login_failed", resource: "auth" });
    return jsonError("Incorrect email or password.", 401);
  }
  await createSession(String(user._id), { ip: ipKey, userAgent: req.headers.get("user-agent") ?? undefined });
  user.lastLoginAt = new Date();
  await user.save();
  await AuditLog.create({ actor: user.email, action: "login", resource: "auth" });
  return jsonOk();
}
