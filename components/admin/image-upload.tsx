"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX = 8 * 1024 * 1024;
/** Requests above this go through the chunked endpoint (Vercel rejects bodies over 4.5MB). */
const SINGLE_LIMIT = 4 * 1024 * 1024;
const CHUNK = 3 * 1024 * 1024;

export type UploadFolder = "products" | "gallery" | "pages" | "misc";
type UploadResult = { url: string; filename: string; size: number; folder: string };

function xhrPost(url: string, body: FormData, onProgress?: (loaded: number) => void): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.upload.onprogress = (e) => onProgress?.(e.loaded);
    xhr.onload = () => {
      let data: Record<string, unknown> = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        data = { error: xhr.status === 413 ? "File is too large for the server." : "Upload failed." };
      }
      resolve({ ok: xhr.status >= 200 && xhr.status < 300 && data.success === true, data });
    };
    xhr.onerror = () => resolve({ ok: false, data: { error: "Network error during upload." } });
    xhr.send(body);
  });
}

export async function uploadImage(file: File, folder: UploadFolder, onProgress?: (pct: number) => void): Promise<UploadResult> {
  if (!ALLOWED.includes(file.type)) throw new Error("Only JPEG, PNG, WebP and GIF images are allowed.");
  if (file.size > MAX) throw new Error("Images must be 8MB or smaller.");

  if (file.size <= SINGLE_LIMIT) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);
    const res = await xhrPost("/api/upload", fd, (l) => onProgress?.(Math.min(99, Math.round((l / file.size) * 100))));
    if (!res.ok) throw new Error(String(res.data.error ?? "Upload failed."));
    onProgress?.(100);
    return res.data as unknown as UploadResult;
  }

  const total = Math.ceil(file.size / CHUNK);
  const uploadId = crypto.randomUUID();
  let result: Record<string, unknown> = {};
  for (let i = 0; i < total; i++) {
    const fd = new FormData();
    fd.append("uploadId", uploadId);
    fd.append("index", String(i));
    fd.append("total", String(total));
    fd.append("totalSize", String(file.size));
    fd.append("folder", folder);
    fd.append("mimeType", file.type);
    fd.append("name", file.name);
    fd.append("chunk", file.slice(i * CHUNK, (i + 1) * CHUNK));
    const res = await xhrPost("/api/upload/chunk", fd, (l) => onProgress?.(Math.min(99, Math.round(((i * CHUNK + l) / file.size) * 100))));
    if (!res.ok) throw new Error(String(res.data.error ?? "Upload failed."));
    result = res.data;
  }
  onProgress?.(100);
  return result as unknown as UploadResult;
}

/** Asks the server to remove an upload that never got saved into content. The server refuses if it is in use. */
export async function discardUpload(url: string) {
  if (!url.startsWith("/api/uploads/")) return;
  await fetch(`/api/upload?url=${encodeURIComponent(url)}`, { method: "DELETE" }).catch(() => undefined);
}

export function ImageUpload({ value, onChange, folder, label = "Image", aspect = "aspect-[4/3]", onUploaded }: { value: string; onChange: (url: string) => void; folder: UploadFolder; label?: string; aspect?: string; onUploaded?: (url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");

  const handle = useCallback(
    async (file?: File) => {
      if (!file) return;
      setError("");
      setProgress(0);
      try {
        const res = await uploadImage(file, folder, setProgress);
        onChange(res.url);
        onUploaded?.(res.url);
        toast.success("Image uploaded. Remember to save your changes.");
      } catch (e) {
        const msg = (e as Error).message;
        setError(msg);
        toast.error(msg);
      } finally {
        setProgress(null);
        if (input.current) input.current.value = "";
      }
    },
    [folder, onChange, onUploaded]
  );

  const busy = progress !== null;

  return (
    <div>
      <p className="mb-1.5 text-sm font-semibold text-navy">{label}</p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files?.[0]);
        }}
        className={cn("relative overflow-hidden rounded-2xl border-2 border-dashed transition-colors", aspect, drag ? "border-sky-600 bg-sky-100" : "border-line bg-mist")}
      >
        {value ? (
          <Image src={value} alt="" fill sizes="400px" className="object-cover" unoptimized />
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-4 text-center text-sm">
            <UploadCloud className="size-8 text-sky-600" aria-hidden="true" />
            <span className="font-semibold text-navy">Drag an image here or click to browse</span>
            <span className="text-xs">JPEG, PNG, WebP or GIF, up to 8MB</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-navy/70 text-white">
            <div className="w-2/3 text-center">
              <Loader2 className="mx-auto size-6 animate-spin" aria-hidden="true" />
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Upload progress">
                <div className="h-full bg-sky transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-2 text-sm">{progress}%</p>
            </div>
          </div>
        )}
      </div>
      <input ref={input} type="file" accept={ALLOWED.join(",")} className="sr-only" aria-label={`Upload ${label}`} onChange={(e) => handle(e.target.files?.[0])} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-navy hover:bg-sky-100 disabled:opacity-50">
          {value ? <RefreshCw className="size-4" aria-hidden="true" /> : <ImagePlus className="size-4" aria-hidden="true" />}
          {value ? "Replace" : "Upload"}
        </button>
        {value && (
          <button type="button" disabled={busy} onClick={() => onChange("")} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">
            <Trash2 className="size-4" aria-hidden="true" /> Remove
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}
