"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { FieldGroup } from "@/lib/admin/fields";
import { HOMEPAGE_GROUPS, SETTINGS_GROUPS } from "@/lib/admin/fields";
import { cn } from "@/lib/utils";
import { api, Skeleton } from "./dialogs";
import { FieldRenderer, getPath, isWide, setPath } from "./field-renderer";
import { discardUpload } from "./image-upload";
import { collectUrls } from "./url-utils";

const DOCS: Record<"settings" | "homepage", { endpoint: string; groups: FieldGroup[] }> = {
  settings: { endpoint: "/api/admin/settings", groups: SETTINGS_GROUPS },
  homepage: { endpoint: "/api/admin/homepage", groups: HOMEPAGE_GROUPS },
};

/** Editor for singleton documents. Groups become tabs; one Save publishes everything. */
export function DocumentForm({ doc }: { doc: "settings" | "homepage" }) {
  const { endpoint, groups } = DOCS[doc];
  const [value, setValue] = useState<Record<string, unknown> | null>(null);
  const [tab, setTab] = useState(0);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const sessionUploads = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    const d = await api<{ item: Record<string, unknown> }>(endpoint);
    if (!d.success) return toast.error(d.error ?? "Could not load.");
    setValue(d.item);
    setDirty(false);
  }, [endpoint]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = async () => {
    if (!value) return;
    setSaving(true);
    const d = await api<{ item: Record<string, unknown> }>(endpoint, { method: "PUT", body: JSON.stringify(value) });
    setSaving(false);
    if (!d.success) return toast.error(d.error ?? "Could not save.");
    const kept = collectUrls(d.item);
    sessionUploads.current.forEach((u) => !kept.has(u) && discardUpload(u));
    sessionUploads.current.clear();
    setValue(d.item);
    setDirty(false);
    toast.success("Saved. The live website has been updated.");
  };

  if (!value)
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-64" />
      </div>
    );

  const group = groups[tab];
  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <nav aria-label="Sections" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
        {groups.map((g, i) => (
          <button key={g.title} type="button" onClick={() => setTab(i)} aria-current={tab === i} className={cn("shrink-0 rounded-xl px-4 py-2.5 text-left text-sm font-semibold transition-colors", tab === i ? "bg-navy text-white" : "bg-white text-navy hover:bg-sky-100")}>
            {g.title}
          </button>
        ))}
      </nav>
      <div className="rounded-2xl border border-line bg-white">
        <div className="border-b border-line px-6 py-4">
          <h2 className="font-heading text-lg font-bold">{group.title}</h2>
          {group.description && <p className="mt-1 text-sm">{group.description}</p>}
        </div>
        <div className="grid gap-5 p-6 md:grid-cols-2">
          {group.fields.map((f) => (
            <div key={f.name} className={cn(isWide(f) && "md:col-span-2")}>
              <FieldRenderer
                field={f}
                value={getPath(value, f.name)}
                onChange={(v) => {
                  setValue((cur) => (cur ? setPath(cur, f.name, v) : cur));
                  setDirty(true);
                }}
                onUploaded={(u) => sessionUploads.current.add(u)}
              />
            </div>
          ))}
        </div>
        <div className="sticky bottom-0 flex items-center justify-between gap-3 rounded-b-2xl border-t border-line bg-mist px-6 py-4">
          <span className="text-sm">{dirty ? "You have unsaved changes." : "All changes saved."}</span>
          <div className="flex gap-2">
            {dirty && (
              <button type="button" onClick={load} className="rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-navy">
                Discard
              </button>
            )}
            <button type="button" onClick={save} disabled={saving || !dirty} className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50">
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />} Save &amp; Publish
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
