import type { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { jsonError, jsonOk } from "@/lib/security";
import { isFolder, isUploadReferenced, uploadUrl } from "@/lib/uploads";
import { StoredUpload } from "@/models/StoredUpload";
import { AuditLog } from "@/models/AuditLog";
import { validId } from "@/lib/admin/api";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  await connectDB();
  const sp = req.nextUrl.searchParams;
  const folder = sp.get("folder");
  const page = Math.max(1, Number(sp.get("page")) || 1);
  const limit = 24;
  const filter = isFolder(folder) ? { folder } : {};
  const [docs, total] = await Promise.all([
    StoredUpload.find(filter).select("folder filename mimeType size originalName createdAt").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    StoredUpload.countDocuments(filter),
  ]);
  const items = await Promise.all(
    docs.map(async (d) => {
      const url = uploadUrl(d.folder, d.filename);
      return { id: String(d._id), url, folder: d.folder, filename: d.filename, size: d.size, mimeType: d.mimeType, originalName: d.originalName, createdAt: d.createdAt, inUse: await isUploadReferenced(url) };
    })
  );
  return jsonOk({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const id = req.nextUrl.searchParams.get("id") ?? "";
  if (!validId(id)) return jsonError("Not found.", 404);
  await connectDB();
  const doc = await StoredUpload.findById(id).select("folder filename").lean<{ folder: string; filename: string }>();
  if (!doc) return jsonError("Not found.", 404);
  if (await isUploadReferenced(uploadUrl(doc.folder, doc.filename))) return jsonError("This image is still used on the website. Remove it from that content first.", 409);
  await StoredUpload.deleteOne({ _id: id });
  await AuditLog.create({ actor: auth.admin.email, action: "delete", resource: "media", resourceId: doc.filename });
  return jsonOk();
}
