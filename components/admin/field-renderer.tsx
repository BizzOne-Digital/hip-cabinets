"use client";

import { useId, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import type { Field } from "@/lib/admin/fields";
import { cn } from "@/lib/utils";
import { ImageUpload } from "./image-upload";

export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
}

export function setPath<T>(obj: T, path: string, value: unknown): T {
  const keys = path.split(".");
  const clone = (v: unknown) => (Array.isArray(v) ? [...v] : { ...(v as object) });
  const root = clone(obj) as Record<string, unknown>;
  let cur = root;
  keys.forEach((k, i) => {
    if (i === keys.length - 1) cur[k] = value;
    else {
      cur[k] = clone(cur[k] ?? (/^\d+$/.test(keys[i + 1]) ? [] : {}));
      cur = cur[k] as Record<string, unknown>;
    }
  });
  return root as T;
}

export const inputCls = "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-navy focus:border-sky-600 focus:outline-none focus:ring-4 focus:ring-sky/30";
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

type Props = { field: Field; value: unknown; onChange: (v: unknown) => void; error?: string; onUploaded?: (url: string) => void };

export function FieldRenderer({ field, value, onChange, error, onUploaded }: Props) {
  const id = useId();
  const help = "help" in field && field.help ? <p className="mt-1 text-xs text-body">{field.help}</p> : null;
  const err = error ? <p className="mt-1 text-sm text-red-700" role="alert">{error}</p> : null;
  const label = (
    <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-navy">
      {field.label}
      {"required" in field && field.required && <span className="text-red-600"> *</span>}
    </label>
  );

  switch (field.type) {
    case "heading":
      return <h4 className="border-b border-line pb-2 pt-2 font-heading text-sm font-bold uppercase tracking-wider text-sky-600">{field.label}</h4>;
    case "text":
    case "url":
    case "email":
      return (
        <div>
          {label}
          <input id={id} type={field.type === "text" ? "text" : field.type} className={inputCls} value={String(value ?? "")} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
          {help}
          {err}
        </div>
      );
    case "textarea":
      return (
        <div>
          {label}
          <textarea id={id} rows={field.rows ?? 4} className={cn(inputCls, "resize-y")} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
          {help}
          {err}
        </div>
      );
    case "number":
      return (
        <div>
          {label}
          <input id={id} type="number" className={inputCls} value={value === undefined || value === null ? "" : Number(value)} min={field.min} max={field.max} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />
          {help}
          {err}
        </div>
      );
    case "boolean":
      return (
        <div className="flex items-start gap-3 rounded-xl border border-line bg-mist px-4 py-3">
          <input id={id} type="checkbox" className="mt-0.5 size-5 accent-navy" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          <label htmlFor={id} className="text-sm font-semibold text-navy">
            {field.label}
            {help}
          </label>
        </div>
      );
    case "select":
      return (
        <div>
          {label}
          <select id={id} className={inputCls} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          {help}
        </div>
      );
    case "checkboxes": {
      const arr = Array.isArray(value) ? (value as string[]) : [];
      return (
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-navy">{field.label}</legend>
          <div className="flex flex-wrap gap-2">
            {field.options.map((o) => {
              const on = arr.includes(o.value);
              return (
                <label key={o.value} className={cn("flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold", on ? "border-navy bg-navy text-white" : "border-line text-navy")}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => onChange(on ? arr.filter((v) => v !== o.value) : [...arr, o.value])} />
                  {o.label}
                </label>
              );
            })}
          </div>
          {err}
        </fieldset>
      );
    }
    case "list":
      return <ListField label={field.label} placeholder={field.placeholder} value={Array.isArray(value) ? (value as string[]) : []} onChange={onChange} help={help} />;
    case "image":
      return <ImageUpload label={field.label} value={String(value ?? "")} onChange={onChange} folder={field.folder} aspect={field.aspect} onUploaded={onUploaded} />;
    case "objects": {
      const items = Array.isArray(value) ? (value as Record<string, unknown>[]) : [];
      const move = (i: number, d: number) => {
        const next = [...items];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        onChange(next);
      };
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-navy">{field.label}</legend>
          <div className="space-y-3">
            {items.map((item, i) => (
              <div key={i} className="rounded-2xl border border-line bg-mist p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="font-heading text-sm font-bold text-navy">{field.itemLabel} {i + 1}</span>
                  <div className="flex gap-1">
                    <IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></IconBtn>
                    <IconBtn label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></IconBtn>
                    <IconBtn label="Remove" danger onClick={() => onChange(items.filter((_, k) => k !== i))}><Trash2 className="size-4" /></IconBtn>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  {field.fields.map((sub) => (
                    <div key={sub.name} className={sub.type === "textarea" ? "sm:col-span-2" : ""}>
                      <FieldRenderer field={sub} value={item[sub.name]} onChange={(v) => onChange(items.map((it, k) => (k === i ? { ...it, [sub.name]: v } : it)))} onUploaded={onUploaded} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {(!field.max || items.length < field.max) && (
            <button type="button" onClick={() => onChange([...items, Object.fromEntries(field.fields.map((f) => [f.name, f.type === "select" ? f.options[0]?.value ?? "" : ""]))])} className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-dashed border-sky-600 px-4 py-2 text-sm font-semibold text-navy hover:bg-sky-100">
              <Plus className="size-4" aria-hidden="true" /> Add {field.itemLabel.toLowerCase()}
            </button>
          )}
        </fieldset>
      );
    }
    case "sections": {
      const items = Array.isArray(value) ? (value as { key: string; visible: boolean }[]) : [];
      const move = (i: number, d: number) => {
        const next = [...items];
        [next[i], next[i + d]] = [next[i + d], next[i]];
        onChange(next);
      };
      return (
        <ol className="space-y-2">
          {items.map((s, i) => (
            <li key={s.key} className={cn("flex items-center gap-3 rounded-xl border px-4 py-2.5", s.visible ? "border-line bg-white" : "border-dashed border-line bg-mist opacity-70")}>
              <span className="w-6 text-sm font-bold text-body">{i + 1}</span>
              <span className="flex-1 font-semibold text-navy">{field.labels[s.key] ?? s.key}</span>
              <IconBtn label={s.visible ? "Hide section" : "Show section"} onClick={() => onChange(items.map((x, k) => (k === i ? { ...x, visible: !x.visible } : x)))}>
                {s.visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </IconBtn>
              <IconBtn label="Move up" disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="size-4" /></IconBtn>
              <IconBtn label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown className="size-4" /></IconBtn>
            </li>
          ))}
        </ol>
      );
    }
    case "hours": {
      const days = Array.isArray(value) ? (value as { open: boolean; start: string; end: string }[]) : [];
      const set = (i: number, patch: object) => onChange(days.map((d, k) => (k === i ? { ...d, ...patch } : d)));
      return (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-navy">{field.label}</legend>
          <div className="overflow-hidden rounded-2xl border border-line">
            {days.map((d, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-line px-4 py-2.5 last:border-0 sm:grid-cols-[140px_100px_1fr]">
                <span className="font-semibold text-navy">{DAYS[i]}</span>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="size-4 accent-navy" checked={d.open} onChange={(e) => set(i, { open: e.target.checked })} /> Open
                </label>
                <div className={cn("col-span-2 flex items-center gap-2 sm:col-span-1", !d.open && "opacity-40")}>
                  <input type="time" aria-label={`${DAYS[i]} start`} className={cn(inputCls, "py-1.5")} value={d.start} disabled={!d.open} onChange={(e) => set(i, { start: e.target.value })} />
                  <span>to</span>
                  <input type="time" aria-label={`${DAYS[i]} end`} className={cn(inputCls, "py-1.5")} value={d.end} disabled={!d.open} onChange={(e) => set(i, { end: e.target.value })} />
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      );
    }
  }
}

function ListField({ label, value, onChange, placeholder, help }: { label: string; value: string[]; onChange: (v: unknown) => void; placeholder?: string; help: React.ReactNode }) {
  const [draft, setDraft] = useState("");
  const id = useId();
  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...value, v]);
    setDraft("");
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-navy">{label}</label>
      <ul className="mb-2 space-y-1.5">
        {value.map((v, i) => (
          <li key={`${v}-${i}`} className="flex items-center gap-2 rounded-xl border border-line bg-mist px-3 py-2 text-sm text-navy">
            <input className="flex-1 bg-transparent focus:outline-none" value={v} aria-label={`${label} item ${i + 1}`} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
            <IconBtn label="Remove item" danger onClick={() => onChange(value.filter((_, k) => k !== i))}><X className="size-4" /></IconBtn>
          </li>
        ))}
      </ul>
      <div className="flex gap-2">
        <input id={id} className={inputCls} value={draft} placeholder={placeholder ?? "Add item"} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
        <button type="button" onClick={add} className="shrink-0 rounded-xl bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-700">Add</button>
      </div>
      {help}
    </div>
  );
}

export function IconBtn({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className={cn("grid size-8 place-items-center rounded-lg border border-line bg-white disabled:opacity-30", danger ? "text-red-700 hover:bg-red-50" : "text-navy hover:bg-sky-100")}>
      {children}
    </button>
  );
}

export function isWide(f: Field) {
  return "wide" in f && f.wide ? true : f.type === "heading" || f.type === "objects" || f.type === "sections" || f.type === "hours";
}
