import type { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { invalidate } from "@/lib/cache";
import { jsonError, jsonOk } from "@/lib/security";
import { getResource } from "@/lib/admin/registry";
import { uniqueSlug, validId } from "@/lib/admin/api";
import { serialize } from "@/lib/utils";
import { cleanupReplacedUploads } from "@/lib/uploads";
import { AuditLog } from "@/models/AuditLog";
import { notifyBookingChange } from "@/lib/booking-mail";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ resource: string; id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const { resource, id } = await params;
  const def = getResource(resource);
  if (!def || !validId(id)) return jsonError("Not found.", 404);
  await connectDB();
  const q = def.model.findById(id);
  if (def.select) q.select(def.select);
  const doc = await q.lean();
  if (!doc) return jsonError("Not found.", 404);
  return jsonOk({ item: serialize(doc) });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const { resource, id } = await params;
  const def = getResource(resource);
  if (!def || !validId(id)) return jsonError("Not found.", 404);
  const parsed = def.update.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.", 422, { fieldErrors: parsed.error.flatten().fieldErrors });
  await connectDB();

  const before = await def.model.findById(id).lean<Record<string, unknown>>();
  if (!before) return jsonError("Not found.", 404);

  const { notifyCustomer, ...raw } = parsed.data as Record<string, unknown> & { notifyCustomer?: boolean };
  const data = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== undefined));
  if (def.slugFrom && "slug" in data) {
    data.slug = data.slug ? await uniqueSlug(def, String(data.slug), id) : before.slug;
  }

  const after = await def.model.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).lean<Record<string, unknown>>();
  if (!after) return jsonError("Not found.", 404);

  // New content saved successfully: now it is safe to remove images it no longer uses.
  await cleanupReplacedUploads(before, after);
  await AuditLog.create({ actor: auth.admin.email, action: "update", resource, resourceId: id, detail: data.status ? `status=${data.status}` : "" });
  if (def.tag) invalidate(def.tag);

  let notification: string | undefined;
  if (resource === "bookings" && notifyCustomer) notification = await notifyBookingChange(after);

  const result = serialize<Record<string, unknown>>(after);
  if (def.private) {
    delete result.ipHash;
    delete result.submissionKey;
  }
  return jsonOk({ item: result, notification });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const { resource, id } = await params;
  const def = getResource(resource);
  if (!def || !validId(id) || resource === "pages" || resource === "seo") return jsonError("This item cannot be deleted.", 405);
  await connectDB();
  const doc = await def.model.findByIdAndDelete(id).lean<Record<string, unknown>>();
  if (!doc) return jsonError("Not found.", 404);
  await cleanupReplacedUploads(doc, null);
  await AuditLog.create({ actor: auth.admin.email, action: "delete", resource, resourceId: id });
  if (def.tag) invalidate(def.tag);
  return jsonOk();
}
