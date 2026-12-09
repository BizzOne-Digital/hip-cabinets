"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Copy, ImageOff, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn, formatDate } from "@/lib/utils";
import { api, ConfirmDialog, Skeleton } from "./dialogs";
import { Pager } from "./collection-manager";
import { uploadImage, type UploadFolder } from "./image-upload";

type Media = { id: string; url: string; folder: string; filename: string; size: number; originalName: string; createdAt: string; inUse: boolean };
const FOLDERS = ["", "pages", "gallery", "misc", "products"];

export function MediaLibrary() {
  const [items, setItems] = useState<Media[] | null>(null);
  const [folder, setFolder] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ pages: 1, total: 0 });
  const [toDelete, setToDelete] = useState<Media | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadFolder, setUploadFolder] = useState<UploadFolder>("misc");

  const load = useCallback(async () => {
    const d = await api<{ items: Media[]; pages: number; total: number }>(`/api/admin/media?folder=${folder}&page=${page}`);
    if (!d.success) return toast.error(d.error ?? "Could not load media.");
    setItems(d.items);
    setMeta({ pages: d.pages, total: d.total });
  }, [folder, page]);

  useEffect(() => {
    load();
  }, [load]);

  const onFile = async (file?: File) => {
    if (!file) return;
    setProgress(0);
    try {
      await uploadImage(file, uploadFolder, setProgress);
      toast.success("Uploaded. Unused images can be removed at any time.");
      load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setProgress(null);
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    setBusy(true);
    const d = await api(`/api/admin/media?id=${toDelete.id}`, { method: "DELETE" });
    setBusy(false);
    if (!d.success) return toast.error(d.error ?? "Could not delete.");
    toast.success("Image deleted.");
    setToDelete(null);
    load();
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block font-semibold text-navy">Show folder</span>
          <select value={folder} onChange={(e) => { setFolder(e.target.value); setPage(1); }} className="h-11 rounded-xl border border-line bg-white px-3">
            {FOLDERS.map((f) => <option key={f} value={f}>{f || "All folders"}</option>)}
          </select>
        </label>
        <div className="ml-auto flex items-end gap-2">
          <label className="text-sm">
            <span className="mb-1 block font-semibold text-navy">Upload to</span>
            <select value={uploadFolder} onChange={(e) => setUploadFolder(e.target.value as UploadFolder)} className="h-11 rounded-xl border border-line bg-white px-3">
              {FOLDERS.filter(Boolean).map((f) => <option key={f}>{f}</option>)}
            </select>
          </label>
          <label className={cn("inline-flex h-11 cursor-pointer items-center rounded-xl bg-sky px-5 font-heading text-sm font-bold text-navy hover:bg-[#a3e3f9]", progress !== null && "pointer-events-none opacity-60")}>
            {progress !== null ? `Uploading ${progress}%` : "Upload image"}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
        </div>
      </div>

      {items === null ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="aspect-square" />)}</div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-16 text-center">
          <ImageOff className="size-10 text-sky-600" aria-hidden="true" />
          <p className="mt-3 font-heading font-bold text-navy">No uploaded images yet</p>
          <p className="mt-1 text-sm">Images uploaded anywhere in the admin appear here. Built-in website images are not listed.</p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-2xl border border-line bg-white">
              <div className="relative aspect-square bg-mist">
                <Image src={m.url} alt={m.originalName || m.filename} fill sizes="300px" className="object-cover" unoptimized />
                <span className={cn("absolute left-2 top-2 rounded-full px-2 py-0.5 text-xs font-bold", m.inUse ? "bg-emerald-100 text-emerald-900" : "bg-white text-body")}>{m.inUse ? "In use" : "Unused"}</span>
              </div>
              <div className="p-3 text-xs">
                <p className="truncate font-semibold text-navy" title={m.filename}>{m.originalName || m.filename}</p>
                <p className="mt-0.5">{m.folder} · {(m.size / 1024).toFixed(0)} KB · {formatDate(m.createdAt)}</p>
                <div className="mt-2 flex gap-1.5">
                  <button type="button" onClick={() => { navigator.clipboard.writeText(m.url); toast.success("Image path copied."); }} className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 font-semibold text-navy hover:bg-sky-100"><Copy className="size-3.5" aria-hidden="true" /> Copy path</button>
                  <button type="button" disabled={m.inUse} title={m.inUse ? "Remove it from the content that uses it first" : "Delete"} onClick={() => setToDelete(m)} className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 font-semibold text-red-700 hover:bg-red-50 disabled:opacity-40"><Trash2 className="size-3.5" aria-hidden="true" /> Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {meta.pages > 1 && <Pager page={page} pages={meta.pages} total={meta.total} onPage={setPage} />}
      <ConfirmDialog open={!!toDelete} title="Delete image?" message="This permanently deletes the image file. It is not used anywhere on the website." busy={busy} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </div>
  );
}
