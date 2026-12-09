import type { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { invalidate, TAGS } from "@/lib/cache";
import { jsonError, jsonOk } from "@/lib/security";
import { settingsSchema } from "@/lib/admin/schemas";
import { mergeDefaults } from "@/lib/utils";
import { defaultSettings } from "@/lib/content/defaults";
import { cleanupReplacedUploads } from "@/lib/uploads";
import { WebsiteSettings } from "@/models/WebsiteSettings";
import { AuditLog } from "@/models/AuditLog";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  await connectDB();
  return jsonOk({ item: mergeDefaults(defaultSettings, await WebsiteSettings.findOne({ key: "main" }).lean()) });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const parsed = settingsSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.", 422);
  await connectDB();
  const before = await WebsiteSettings.findOne({ key: "main" }).lean();
  const after = await WebsiteSettings.findOneAndUpdate({ key: "main" }, { $set: parsed.data }, { upsert: true, new: true }).lean();
  await cleanupReplacedUploads(before, after);
  await AuditLog.create({ actor: auth.admin.email, action: "update", resource: "settings" });
  invalidate(TAGS.settings);
  return jsonOk({ item: mergeDefaults(defaultSettings, after) });
}
