"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Inbox, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { RESOURCE_UI } from "@/lib/admin/fields";
import { cn } from "@/lib/utils";
import { api, ConfirmDialog, Modal, Skeleton } from "./dialogs";
import { FieldRenderer, getPath, isWide, setPath } from "./field-renderer";
import { discardUpload } from "./image-upload";
import { collectUrls } from "./url-utils";

type Item = Record<string, unknown> & { _id: string };

export function CollectionManager({ resource }: { resource: keyof typeof RESOURCE_UI }) {
  const ui = RESOURCE_UI[resource];
  const [items, setItems] = useState<Item[] | null>(null);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState<Item | Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const sessionUploads = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    const data = await api<{ items: Item[]; pages: number; total: number }>(`/api/admin/${resource}?q=${encodeURIComponent(q)}&page=${page}&limit=20`);
    if (!data.success) {
      toast.error(data.error ?? "Could not load items.");
      setItems([]);
      return;
    }
    setItems(data.items);
    setPages(data.pages);
    setTotal(data.total);
  }, [resource, q, page]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  const closeEditor = useCallback(() => {
    // Discard any images uploaded in this session that were never saved (server refuses if still referenced).
    sessionUploads.current.forEach((u) => discardUpload(u));
    sessionUploads.current.clear();
    setEditing(null);
    setErrors({});
  }, []);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setErrors({});
    const isNew = !("_id" in editing);
    const payload = Object.fromEntries(ui.fields.filter((f) => f.type !== "heading").map((f) => [f.name, editing[f.name]]));
    const data = await api<{ item: Item; fieldErrors?: Record<string, string[]> }>(isNew ? `/api/admin/${resource}` : `/api/admin/${resource}/${(editing as Item)._id}`, {
      method: isNew ? "POST" : "PATCH",
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!data.success) {
      if (data.fieldErrors) setErrors(Object.fromEntries(Object.entries(data.fieldErrors).map(([k, v]) => [k, v[0]])));
      toast.error(data.error ?? "Could not save.");
      return;
    }
    const kept = collectUrls(data.item);
    sessionUploads.current.forEach((u) => !kept.has(u) && discardUpload(u));
    sessionUploads.current.clear();
    toast.success(isNew ? `${ui.singular} created and published to the website.` : `${ui.singular} saved. The website has been updated.`);
    setEditing(null);
    load();
  };

  const remove = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const data = await api(`/api/admin/${resource}/${toDelete._id}`, { method: "DELETE" });
    setDeleting(false);
    if (!data.success) return toast.error(data.error ?? "Could not delete.");
    toast.success(`${ui.singular} deleted.`);
    setToDelete(null);
    load();
  };

  const togglePublish = async (item: Item) => {
    const payload = Object.fromEntries(ui.fields.filter((f) => f.type !== "heading").map((f) => [f.name, item[f.name]]));
    const data = await api(`/api/admin/${resource}/${item._id}`, { method: "PATCH", body: JSON.stringify({ ...payload, published: !item.published }) });
    if (!data.success) return toast.error(data.error ?? "Could not update.");
    toast.success(item.published ? "Hidden from website." : "Published to website.");
    load();
  };

  const hasPublish = ui.fields.some((f) => f.name === "published");

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-body" aria-hidden="true" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder={`Search ${ui.title.toLowerCase()}`} aria-label={`Search ${ui.title}`} className="h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-sm focus:border-sky-600 focus:outline-none focus:ring-4 focus:ring-sky/30" />
        </div>
        {ui.canCreate && (
          <button type="button" onClick={() => setEditing({ ...ui.defaults })} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sky px-5 font-heading text-sm font-bold text-navy hover:bg-[#a3e3f9]">
            <Plus className="size-4" aria-hidden="true" /> Add {ui.singular}
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {items === null ? (
          <div className="space-y-3 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Inbox className="size-10 text-sky-600" aria-hidden="true" />
            <p className="mt-3 font-heading font-bold text-navy">{q ? "No matching items" : `No ${ui.title.toLowerCase()} yet`}</p>
            {ui.canCreate && !q && <p className="mt-1 text-sm">Click “Add {ui.singular}” to create the first one.</p>}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-wider text-body">
                <tr>
                  {ui.columns.map((c) => <th key={c.key} scope="col" className="px-4 py-3 font-semibold">{c.label}</th>)}
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((it) => (
                  <tr key={it._id} className="hover:bg-mist/60">
                    {ui.columns.map((c) => (
                      <td key={c.key} className="max-w-[320px] px-4 py-3 text-navy">
                        <Cell kind={c.kind} value={it[c.key]} />
                      </td>
                    ))}
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        {hasPublish && (
                          <button type="button" onClick={() => togglePublish(it)} className="rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-navy hover:bg-sky-100">
                            {it.published ? "Unpublish" : "Publish"}
                          </button>
                        )}
                        <button type="button" onClick={() => setEditing(it)} aria-label={`Edit ${String(it.title ?? it.name ?? it.question ?? it.navLabel ?? "")}`} className="grid size-8 place-items-center rounded-lg border border-line text-navy hover:bg-sky-100">
                          <Pencil className="size-4" aria-hidden="true" />
                        </button>
                        {ui.canDelete && (
                          <button type="button" onClick={() => setToDelete(it)} aria-label="Delete" className="grid size-8 place-items-center rounded-lg border border-line text-red-700 hover:bg-red-50">
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {pages > 1 && <Pager page={page} pages={pages} total={total} onPage={setPage} />}

      <Modal
        open={!!editing}
        onClose={closeEditor}
        title={editing && "_id" in editing ? `Edit ${ui.singular}` : `New ${ui.singular}`}
        size="xl"
        footer={
          <>
            <button type="button" onClick={closeEditor} className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:bg-mist">Cancel</button>
            <button type="button" onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60">
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} Save
            </button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-5 md:grid-cols-2">
            {ui.fields.map((f) => (
              <div key={f.name} className={cn(isWide(f) && "md:col-span-2")}>
                <FieldRenderer field={f} value={getPath(editing, f.name)} onChange={(v) => setEditing((e) => (e ? setPath(e, f.name, v) : e))} error={errors[f.name]} onUploaded={(u) => sessionUploads.current.add(u)} />
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} title={`Delete ${ui.singular.toLowerCase()}?`} message="This permanently removes it from the website. Images used only by this item will also be deleted. This cannot be undone." busy={deleting} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </div>
  );
}

function Cell({ kind, value }: { kind?: "image" | "bool" | "list"; value: unknown }) {
  if (kind === "image")
    return value ? (
      <span className="relative block size-12 overflow-hidden rounded-lg bg-mist">
        <Image src={String(value)} alt="" fill sizes="48px" className="object-cover" unoptimized />
      </span>
    ) : (
      <span className="block size-12 rounded-lg bg-mist" />
    );
  if (kind === "bool") return <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", value ? "bg-emerald-50 text-emerald-800" : "bg-mist text-body")}>{value ? "Yes" : "No"}</span>;
  if (kind === "list") return <span className="text-xs">{Array.isArray(value) ? value.join(", ") : ""}</span>;
  return <span className="line-clamp-2">{String(value ?? "")}</span>;
}

export function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (p: number) => void }) {
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm">
      <span>{total} total</span>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page" className="grid size-9 place-items-center rounded-lg border border-line bg-white disabled:opacity-40"><ChevronLeft className="size-4" /></button>
        <span>Page {page} of {pages}</span>
        <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page" className="grid size-9 place-items-center rounded-lg border border-line bg-white disabled:opacity-40"><ChevronRight className="size-4" /></button>
      </div>
    </nav>
  );
}
