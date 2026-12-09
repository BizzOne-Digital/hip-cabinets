import "server-only";
import crypto from "crypto";
import mongoose from "mongoose";
// Register every model that can reference an upload, so reference checks never miss a collection.
import "@/models/WebsiteSettings";
import "@/models/HomepageContent";
import "@/models/Page";
import "@/models/Service";
import "@/models/GalleryProject";
import { StoredUpload, UPLOAD_FOLDERS, type UploadFolder } from "@/models/StoredUpload";

export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
/** Vercel Functions reject request bodies over 4.5MB; stay safely under it per request. */
export const CHUNK_BYTES = 3 * 1024 * 1024;

const TYPES: Record<string, { ext: string; check: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", check: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  "image/png": { ext: "png", check: (b) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/webp": { ext: "webp", check: (b) => b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" },
  "image/gif": { ext: "gif", check: (b) => b.length > 6 && ["GIF87a", "GIF89a"].includes(b.toString("ascii", 0, 6)) },
};
export const ALLOWED_MIME = Object.keys(TYPES);

export function isFolder(v: unknown): v is UploadFolder {
  return typeof v === "string" && (UPLOAD_FOLDERS as readonly string[]).includes(v);
}

/** Strict filename rule for served files: server-generated names only. */
export const SAFE_FILENAME = /^[a-z0-9][a-z0-9-]{4,80}\.(jpg|png|webp|gif)$/;

export function uploadUrl(folder: string, filename: string) {
  return `/api/uploads/${folder}/${filename}`;
}

export function parseUploadUrl(url: string): { folder: UploadFolder; filename: string } | null {
  const m = /^\/api\/uploads\/([a-z]+)\/([^/?#]+)$/.exec(url ?? "");
  if (!m || !isFolder(m[1]) || !SAFE_FILENAME.test(m[2])) return null;
  return { folder: m[1], filename: m[2] };
}

export class UploadError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

/** Validates the bytes (size, declared MIME, real signature) and stores the image in MongoDB. */
export async function storeImage(buffer: Buffer, declaredMime: string, folder: UploadFolder, originalName = "") {
  if (!buffer.length) throw new UploadError("The file is empty.");
  if (buffer.length > MAX_UPLOAD_BYTES) throw new UploadError("Images must be 8MB or smaller.", 413);
  const type = TYPES[declaredMime];
  if (!type) throw new UploadError("Only JPEG, PNG, WebP and GIF images are allowed.", 415);
  if (!type.check(buffer)) throw new UploadError("The file content does not match its image type.", 415);

  const base = originalName
    .toLowerCase()
    .replace(/\.[a-z0-9]+$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const filename = `${base ? `${base}-` : "img-"}${Date.now().toString(36)}-${crypto.randomBytes(5).toString("hex")}.${type.ext}`;
  const etag = `"${crypto.createHash("sha1").update(buffer).digest("hex")}"`;
  await StoredUpload.create({ folder, filename, mimeType: declaredMime, size: buffer.length, data: buffer, etag, originalName: originalName.slice(0, 120) });
  return { url: uploadUrl(folder, filename), filename, size: buffer.length, folder };
}

/** Every content field that may hold an uploaded image URL. */
const IMAGE_REFS: { model: string; paths: string[] }[] = [
  { model: "WebsiteSettings", paths: ["logoUrl", "faviconUrl"] },
  { model: "HomepageContent", paths: ["hero.image", "hero.mobileImage", "about.beforeImage", "about.afterImage", "ctaBanner.image", "why.image", "finalCta.image", "ogImage"] },
  { model: "Page", paths: ["bannerImage", "ogImage"] },
  { model: "Service", paths: ["image"] },
  { model: "GalleryProject", paths: ["image", "beforeImage", "afterImage"] },
];

export async function isUploadReferenced(url: string) {
  for (const { model, paths } of IMAGE_REFS) {
    const M = mongoose.models[model];
    if (!M) throw new Error(`Model ${model} is not registered`);
    const found = await M.exists({ $or: paths.map((p) => ({ [p]: url })) });
    if (found) return true;
  }
  return false;
}

/** Deletes an uploaded image only when no content document still references it. */
export async function deleteUploadIfUnused(url: string | undefined | null) {
  if (!url) return false;
  const parsed = parseUploadUrl(url);
  if (!parsed) return false;
  if (await isUploadReferenced(url)) return false;
  const res = await StoredUpload.deleteOne(parsed);
  return res.deletedCount > 0;
}

/** Collects upload URLs from any nested value (used to diff old vs new content). */
export function collectUploadUrls(value: unknown, out = new Set<string>()) {
  if (typeof value === "string") {
    if (value.startsWith("/api/uploads/")) out.add(value);
  } else if (Array.isArray(value)) value.forEach((v) => collectUploadUrls(v, out));
  else if (value && typeof value === "object") Object.values(value).forEach((v) => collectUploadUrls(v, out));
  return out;
}

export async function cleanupReplacedUploads(before: unknown, after: unknown) {
  const old = collectUploadUrls(before);
  const next = collectUploadUrls(after);
  for (const url of old) if (!next.has(url)) await deleteUploadIfUnused(url).catch(() => undefined);
}
