import type { NextRequest } from "next/server";
import { connectDB, isDbConfigured } from "@/lib/db";
import { isFolder, SAFE_FILENAME } from "@/lib/uploads";
import { StoredUpload } from "@/models/StoredUpload";

export const runtime = "nodejs";

const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60", "X-Content-Type-Options": "nosniff" } });

export async function GET(req: NextRequest, { params }: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename: raw } = await params;
  let filename: string;
  try {
    filename = decodeURIComponent(raw);
  } catch {
    return notFound();
  }
  if (!isFolder(folder) || /[/\\\0]|\.\./.test(filename) || !SAFE_FILENAME.test(filename)) return notFound();
  if (!isDbConfigured()) return notFound();

  await connectDB();
  const meta = await StoredUpload.findOne({ folder, filename }).select("etag mimeType size").lean<{ etag: string; mimeType: string; size: number }>();
  if (!meta) return notFound();

  const headers = {
    "Content-Type": meta.mimeType,
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: meta.etag,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'",
  };
  if (req.headers.get("if-none-match") === meta.etag) return new Response(null, { status: 304, headers });

  const doc = await StoredUpload.findOne({ folder, filename }).select("+data").lean<{ data: Buffer | { buffer: ArrayBuffer } }>();
  if (!doc) return notFound();
  const data = Buffer.isBuffer(doc.data) ? doc.data : Buffer.from((doc.data as { buffer: ArrayBuffer }).buffer);
  return new Response(new Uint8Array(data), { status: 200, headers: { ...headers, "Content-Length": String(data.length) } });
}
