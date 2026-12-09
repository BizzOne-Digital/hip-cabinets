import type { NextRequest } from "next/server";
import { destroyOtherSessions, hashPassword, requireAdminApi, verifyPassword } from "@/lib/auth";
import { passwordChangeSchema } from "@/lib/validation/forms";
import { jsonError, jsonOk, rateLimit } from "@/lib/security";
import { AdminUser } from "@/models/AdminUser";
import { AuditLog } from "@/models/AuditLog";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const parsed = passwordChangeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.", 422);
  const { allowed } = await rateLimit(`pwchange:${auth.admin.id}`, 5, 900);
  if (!allowed) return jsonError("Too many attempts. Please wait and try again.", 429);

  const user = await AdminUser.findById(auth.admin.id).select("+passwordHash");
  if (!user || !(await verifyPassword(parsed.data.currentPassword, user.passwordHash))) return jsonError("Current password is incorrect.", 401);
  user.passwordHash = await hashPassword(parsed.data.newPassword);
  user.passwordChangedAt = new Date();
  await user.save();
  await destroyOtherSessions(auth.admin.id);
  await AuditLog.create({ actor: auth.admin.email, action: "password_changed", resource: "auth" });
  return jsonOk({ message: "Password updated. Other sessions have been signed out." });
}
