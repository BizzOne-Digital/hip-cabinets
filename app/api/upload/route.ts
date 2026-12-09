import type { NextRequest } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/security";
import { deleteUploadIfUnused, isFolder, MAX_UPLOAD_BYTES, storeImage, UploadError } from "@/lib/uploads";
import { AuditLog } from "@/models/AuditLog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Single-request upload for files that fit within the platform body limit. */
export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;

  const length = Number(req.headers.get("content-length") || 0);
  if (length > MAX_UPLOAD_BYTES + 64 * 1024) return jsonError("Images must be 8MB or smaller.", 413);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return jsonError("Invalid upload request.", 400);
  }
  const file = form.get("file");
  const folder = form.get("folder");
  if (!isFolder(folder)) return jsonError("Invalid upload folder.", 400);
  if (!(file instanceof File)) return jsonError("No file was provided.", 400);

  try {
    const result = await storeImage(Buffer.from(await file.arrayBuffer()), file.type, folder, file.name);
    await AuditLog.create({ actor: auth.admin.email, action: "upload", resource: "media", resourceId: result.url });
    return jsonOk(result, 201);
  } catch (err) {
    if (err instanceof UploadError) return jsonError(err.message, err.status);
    console.error("[upload]", (err as Error).message);
    return jsonError("Upload failed. Please try again.", 500);
  }
}

/** Removes an orphaned upload (for example when saving the content that used it failed). Refuses if still referenced. */
export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi(req);
  if (auth.error) return auth.error;
  const url = req.nextUrl.searchParams.get("url") ?? "";
  const deleted = await deleteUploadIfUnused(url);
  return jsonOk({ deleted });
}
