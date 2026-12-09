import type { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { invalidate } from "@/lib/cache";
import { jsonError, jsonOk } from "@/lib/security";
import { getResource } from "@/lib/admin/registry";
import { buildListQuery, uniqueSlug } from "@/lib/admin/api";
import { serialize } from "@/lib/utils";
import { AuditLog } from "@/models/AuditLog";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ resource: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const def = getResource((await params).resource);
  if (!def) return jsonError("Not found.", 404);
  await connectDB();
  const { filter, limit, skip, page } = buildListQuery(def, req.nextUrl.searchParams);
  const query = def.model.find(filter).sort(def.sort).skip(skip).limit(limit);
  if (def.select) query.select(def.select);
  const [items, total] = await Promise.all([query.lean(), def.model.countDocuments(filter)]);
  return jsonOk({ items: serialize(items), total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

export async function POST(req: NextRequest, { params }: Ctx) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const key = (await params).resource;
  const def = getResource(key);
  if (!def?.create) return jsonError("This item type cannot be created.", 405);
  const parsed = def.create.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid input.", 422, { fieldErrors: parsed.error.flatten().fieldErrors });
  await connectDB();
  const data = parsed.data as Record<string, unknown>;
  if (def.slugFrom) data.slug = await uniqueSlug(def, String(data.slug || data[def.slugFrom] || ""));
  try {
    const doc = await def.model.create(data);
    await AuditLog.create({ actor: auth.admin.email, action: "create", resource: key, resourceId: String(doc._id) });
    if (def.tag) invalidate(def.tag);
    return jsonOk({ item: serialize(doc.toObject()) }, 201);
  } catch (err) {
    console.error(`[admin:${key}] create`, (err as Error).message);
    return jsonError("Could not save. Please check the fields and try again.", 500);
  }
}
