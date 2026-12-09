import type { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { invalidate, TAGS } from "@/lib/cache";
import { jsonError, jsonOk } from "@/lib/security";
import { homepageSchema } from "@/lib/admin/schemas";
import { mergeDefaults } from "@/lib/utils";
import { defaultHomepage } from "@/lib/content/defaults";
import { cleanupReplacedUploads } from "@/lib/uploads";
import { HomepageContent } from "@/models/HomepageContent";
import { AuditLog } from "@/models/AuditLog";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  await connectDB();
  return jsonOk({ item: mergeDefaults(defaultHomepage, await HomepageContent.findOne({ key: "main" }).lean()) });
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const parsed = homepageSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return jsonError(issue ? `${issue.path.join(" › ")}: ${issue.message}` : "Invalid input.", 422);
  }
  await connectDB();
  const before = await HomepageContent.findOne({ key: "main" }).lean();
  const after = await HomepageContent.findOneAndUpdate({ key: "main" }, { $set: parsed.data }, { upsert: true, new: true }).lean();
  await cleanupReplacedUploads(before, after);
  await AuditLog.create({ actor: auth.admin.email, action: "update", resource: "homepage" });
  invalidate(TAGS.homepage);
  return jsonOk({ item: mergeDefaults(defaultHomepage, after) });
}
