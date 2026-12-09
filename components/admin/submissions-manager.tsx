"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Inbox, Loader2, Mail, Phone, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn, formatDateTime } from "@/lib/utils";
import { formatLongDate, formatTime } from "@/lib/booking";
import { api, ConfirmDialog, Modal, Skeleton } from "./dialogs";
import { inputCls } from "./field-renderer";
import { Pager } from "./collection-manager";

type Kind = "quotes" | "bookings" | "messages";
type Row = Record<string, unknown> & { _id: string; reference: string; status: string; createdAt: string; email: string };

const CONFIG: Record<Kind, { statuses: string[]; name: string; title: (r: Row) => string; subtitle: (r: Row) => string; details: [string, string][] }> = {
  quotes: {
    statuses: ["New", "Contacted", "Quoted", "Accepted", "Declined", "Completed"],
    name: "fullName",
    title: (r) => String(r.fullName),
    subtitle: (r) => `${r.serviceType} · ${r.city}`,
    details: [["serviceType", "Service"], ["city", "Location"], ["postalCode", "Postal code"], ["doorCount", "Doors & drawers"], ["cabinetMaterial", "Cabinet material"], ["preferredColour", "Preferred colour"], ["timeframe", "Timeframe"], ["details", "Project details"]],
  },
  bookings: {
    statuses: ["Pending", "Confirmed", "Rescheduled", "Cancelled", "Completed"],
    name: "fullName",
    title: (r) => String(r.fullName),
    subtitle: (r) => `${formatLongDate(String(r.preferredDate))} at ${formatTime(String(r.preferredTime))}`,
    details: [["service", "Service"], ["location", "Location"], ["notes", "Notes"]],
  },
  messages: {
    statuses: ["Unread", "Read", "Replied", "Archived"],
    name: "name",
    title: (r) => String(r.name),
    subtitle: (r) => String(r.subject),
    details: [["subject", "Subject"], ["message", "Message"]],
  },
};

const STATUS_TONE: Record<string, string> = {
  New: "bg-sky text-navy", Pending: "bg-sky text-navy", Unread: "bg-sky text-navy",
  Contacted: "bg-amber-100 text-amber-900", Quoted: "bg-indigo-100 text-indigo-900", Rescheduled: "bg-amber-100 text-amber-900", Read: "bg-mist text-body",
  Accepted: "bg-emerald-100 text-emerald-900", Confirmed: "bg-emerald-100 text-emerald-900", Completed: "bg-emerald-50 text-emerald-800", Replied: "bg-emerald-100 text-emerald-900",
  Declined: "bg-red-50 text-red-800", Cancelled: "bg-red-50 text-red-800", Archived: "bg-mist text-body",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-bold", STATUS_TONE[status] ?? "bg-mist")}>{status}</span>;
}

export function SubmissionsManager({ kind }: { kind: Kind }) {
  const cfg = CONFIG[kind];
  const [rows, setRows] = useState<Row[] | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ pages: 1, total: 0 });
  const [open, setOpen] = useState<Row | null>(null);
  const [draft, setDraft] = useState<Record<string, unknown>>({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Row | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    const d = await api<{ items: Row[]; pages: number; total: number }>(`/api/admin/${kind}?q=${encodeURIComponent(q)}&status=${status}&page=${page}&limit=20`);
    if (!d.success) {
      toast.error(d.error ?? "Could not load.");
      setRows([]);
      return;
    }
    setRows(d.items);
    setMeta({ pages: d.pages, total: d.total });
  }, [kind, q, status, page]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);

  const openRow = async (r: Row) => {
    setOpen(r);
    setDraft({ status: r.status, adminNotes: r.adminNotes ?? "", confirmedDate: r.confirmedDate || r.preferredDate || "", confirmedTime: r.confirmedTime || r.preferredTime || "", notifyCustomer: true });
    // Opening an unread message marks it read.
    if (kind === "messages" && r.status === "Unread") {
      await api(`/api/admin/messages/${r._id}`, { method: "PATCH", body: JSON.stringify({ status: "Read" }) });
      setDraft((d) => ({ ...d, status: "Read" }));
      load();
    }
  };

  const save = async () => {
    if (!open) return;
    setSaving(true);
    const body: Record<string, unknown> = { status: draft.status, adminNotes: draft.adminNotes };
    if (kind === "bookings") Object.assign(body, { confirmedDate: draft.confirmedDate, confirmedTime: draft.confirmedTime, notifyCustomer: draft.notifyCustomer && draft.status !== open.status });
    const d = await api<{ notification?: string }>(`/api/admin/${kind}/${open._id}`, { method: "PATCH", body: JSON.stringify(body) });
    setSaving(false);
    if (!d.success) return toast.error(d.error ?? "Could not save.");
    if (d.notification === "sent") toast.success("Saved and customer notified by email.");
    else if (d.notification === "skipped" || d.notification === "failed") toast.warning("Saved. The customer email could not be sent, so please contact them directly.");
    else toast.success("Saved.");
    setOpen(null);
    load();
  };

  const remove = async () => {
    if (!toDelete) return;
    setDeleting(true);
    const d = await api(`/api/admin/${kind}/${toDelete._id}`, { method: "DELETE" });
    setDeleting(false);
    if (!d.success) return toast.error(d.error ?? "Could not delete.");
    toast.success("Deleted.");
    setToDelete(null);
    setOpen(null);
    load();
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-body" aria-hidden="true" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search name, email, phone, reference" aria-label="Search" className="h-11 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-sm focus:border-sky-600 focus:outline-none focus:ring-4 focus:ring-sky/30" />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status" className="h-11 rounded-xl border border-line bg-white px-3 text-sm">
          <option value="">All statuses</option>
          {cfg.statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {rows === null ? (
          <div className="space-y-3 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14" />)}</div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <Inbox className="size-10 text-sky-600" aria-hidden="true" />
            <p className="mt-3 font-heading font-bold text-navy">Nothing here yet</p>
            <p className="mt-1 text-sm">New submissions from the website will appear here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {rows.map((r) => (
              <li key={r._id}>
                <button type="button" onClick={() => openRow(r)} className={cn("grid w-full gap-1 px-5 py-4 text-left hover:bg-mist sm:grid-cols-[1fr_auto] sm:items-center sm:gap-4", (r.status === "New" || r.status === "Unread" || r.status === "Pending") && "bg-sky-100/40")}>
                  <span className="min-w-0">
                    <span className="block font-heading font-bold text-navy">{cfg.title(r)}</span>
                    <span className="block truncate text-sm">{cfg.subtitle(r)}</span>
                  </span>
                  <span className="flex items-center gap-3 text-xs">
                    <span className="font-mono text-body">{r.reference}</span>
                    <span>{formatDateTime(r.createdAt)}</span>
                    <StatusBadge status={r.status} />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {meta.pages > 1 && <Pager page={page} pages={meta.pages} total={meta.total} onPage={setPage} />}

      <Modal
        open={!!open}
        onClose={() => setOpen(null)}
        title={open ? `${cfg.title(open)} · ${open.reference}` : ""}
        footer={
          <>
            <button type="button" onClick={() => open && setToDelete(open)} className="mr-auto inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"><Trash2 className="size-4" aria-hidden="true" /> Delete</button>
            <button type="button" onClick={() => setOpen(null)} className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy">Close</button>
            <button type="button" onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60">
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} Save
            </button>
          </>
        }
      >
        {open && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <a href={`mailto:${open.email}`} className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-navy hover:bg-sky-100"><Mail className="size-4" aria-hidden="true" />{open.email}</a>
              {Boolean(open.phone) && <a href={`tel:${String(open.phone).replace(/[^\d+]/g, "")}`} className="inline-flex items-center gap-2 rounded-xl border border-line px-3 py-2 text-sm font-semibold text-navy hover:bg-sky-100"><Phone className="size-4" aria-hidden="true" />{String(open.phone)}</a>}
            </div>
            <dl className="grid gap-x-6 gap-y-3 rounded-2xl bg-mist p-5 text-sm sm:grid-cols-[180px_1fr]">
              {kind === "bookings" && (<><dt className="font-semibold text-navy">Requested time</dt><dd>{cfg.subtitle(open)}</dd></>)}
              {cfg.details.filter(([k]) => open[k]).map(([k, label]) => (
                <div key={k} className="contents"><dt className="font-semibold text-navy">{label}</dt><dd className="whitespace-pre-wrap">{String(open[k])}</dd></div>
              ))}
              <dt className="font-semibold text-navy">Submitted</dt><dd>{formatDateTime(open.createdAt)}</dd>
              {Boolean(open.notification) && (<><dt className="font-semibold text-navy">Email notifications</dt><dd>{Object.entries(open.notification as Record<string, string>).filter(([k]) => k !== "error").map(([k, v]) => `${k}: ${v}`).join(" · ")}</dd></>)}
            </dl>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-navy">Status</span>
                <select className={inputCls} value={String(draft.status)} onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value }))}>
                  {cfg.statuses.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              {kind === "bookings" && (
                <>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-navy">Confirmed date</span>
                    <input type="date" className={inputCls} value={String(draft.confirmedDate ?? "")} onChange={(e) => setDraft((d) => ({ ...d, confirmedDate: e.target.value }))} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-semibold text-navy">Confirmed time</span>
                    <input type="time" className={inputCls} value={String(draft.confirmedTime ?? "")} onChange={(e) => setDraft((d) => ({ ...d, confirmedTime: e.target.value }))} />
                  </label>
                  <label className="flex items-center gap-2 self-end pb-2.5 text-sm font-semibold text-navy">
                    <input type="checkbox" className="size-4 accent-navy" checked={Boolean(draft.notifyCustomer)} onChange={(e) => setDraft((d) => ({ ...d, notifyCustomer: e.target.checked }))} />
                    Email customer when status changes to Confirmed, Rescheduled or Cancelled
                  </label>
                </>
              )}
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-semibold text-navy">Internal notes (never shown to the customer)</span>
                <textarea rows={4} className={inputCls} value={String(draft.adminNotes ?? "")} onChange={(e) => setDraft((d) => ({ ...d, adminNotes: e.target.value }))} />
              </label>
            </div>
          </div>
        )}
      </Modal>
      <ConfirmDialog open={!!toDelete} title="Delete this record?" message="This permanently deletes the customer's submission. This cannot be undone." busy={deleting} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </div>
  );
}
