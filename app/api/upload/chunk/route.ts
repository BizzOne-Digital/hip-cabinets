import type { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/security";
import { CHUNK_BYTES, isFolder, MAX_UPLOAD_BYTES, storeImage, UploadError } from "@/lib/uploads";
import { UploadChunk } from "@/models/StoredUpload";
import { AuditLog } from "@/models/AuditLog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Authenticated chunked upload for images larger than the platform request limit (4.5MB on Vercel).
 * Each chunk is stored temporarily; the final chunk assembles, validates and stores the image.
 */
export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;

  const form = await req.formData().catch(() => null);
  if (!form) return jsonError("Invalid upload request.", 400);
  const uploadId = String(form.get("uploadId") ?? "");
  const index = Number(form.get("index"));
  const total = Number(form.get("total"));
  const totalSize = Number(form.get("totalSize"));
  const folder = form.get("folder");
  const mime = String(form.get("mimeType") ?? "");
  const name = String(form.get("name") ?? "");
  const chunk = form.get("chunk");

  if (!/^[a-f0-9-]{36}$/.test(uploadId)) return jsonError("Invalid upload id.", 400);
  if (!isFolder(folder)) return jsonError("Invalid upload folder.", 400);
  if (!(chunk instanceof Blob)) return jsonError("Missing chunk.", 400);
  if (!Number.isInteger(total) || total < 1 || total > Math.ceil(MAX_UPLOAD_BYTES / CHUNK_BYTES) + 1) return jsonError("Invalid chunk count.", 400);
  if (!Number.isInteger(index) || index < 0 || index >= total) return jsonError("Invalid chunk index.", 400);
  if (!(totalSize > 0) || totalSize > MAX_UPLOAD_BYTES) return jsonError("Images must be 8MB or smaller.", 413);
  if (chunk.size > CHUNK_BYTES) return jsonError("Chunk too large.", 413);

  const key = `${auth.admin.id}:${uploadId}`;
  await UploadChunk.updateOne(
    { uploadId: key, index },
    { $set: { data: Buffer.from(await chunk.arrayBuffer()), expiresAt: new Date(Date.now() + 3600_000) } },
    { upsert: true }
  );

  if (index < total - 1) return jsonOk({ received: index });

  const parts = await UploadChunk.find({ uploadId: key }).sort({ index: 1 }).lean<{ index: number; data: { buffer: ArrayBuffer } | Buffer }[]>();
  if (parts.length !== total || parts.some((p, i) => p.index !== i)) return jsonError("Upload incomplete. Please try again.", 409);
  const buffer = Buffer.concat(parts.map((p) => (Buffer.isBuffer(p.data) ? p.data : Buffer.from((p.data as { buffer: ArrayBuffer }).buffer))));
  await UploadChunk.deleteMany({ uploadId: key });
  if (buffer.length !== totalSize) return jsonError("Upload size mismatch. Please try again.", 409);

  try {
    const result = await storeImage(buffer, mime, folder, name);
    await AuditLog.create({ actor: auth.admin.email, action: "upload", resource: "media", resourceId: result.url });
    return jsonOk(result, 201);
  } catch (err) {
    if (err instanceof UploadError) return jsonError(err.message, err.status);
    return jsonError("Upload failed. Please try again.", 500);
  }
}
