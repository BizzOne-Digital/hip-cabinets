"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, MapPin, X } from "lucide-react";
import type { GalleryItem } from "@/types/content";
import { GALLERY_CATEGORY_LABELS } from "@/lib/content/defaults";
import { cn } from "@/lib/utils";
import { BeforeAfter } from "./before-after";

const isUpload = (s: string) => s.startsWith("/api/uploads/");

export function GalleryGrid({ items, showFilters = true, pageSize = 9 }: { items: GalleryItem[]; showFilters?: boolean; pageSize?: number }) {
  const [filter, setFilter] = useState("all");
  const [visible, setVisible] = useState(pageSize);
  const [active, setActive] = useState<number | null>(null);

  const categories = useMemo(() => Object.keys(GALLERY_CATEGORY_LABELS).filter((c) => items.some((i) => i.categories.includes(c))), [items]);
  const filtered = useMemo(() => (filter === "all" ? items : items.filter((i) => i.categories.includes(filter))), [items, filter]);
  const shown = filtered.slice(0, visible);

  return (
    <div>
      {showFilters && categories.length > 0 && (
        <div role="group" aria-label="Filter projects" className="mb-10 flex flex-wrap justify-center gap-2">
          {["all", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={filter === c}
              onClick={() => {
                setFilter(c);
                setVisible(pageSize);
              }}
              className={cn("rounded-xl border px-5 py-2.5 font-heading text-sm font-bold transition-all", filter === c ? "border-navy bg-navy text-white" : "border-line bg-white text-navy hover:border-sky hover:bg-sky-100")}
            >
              {c === "all" ? "All Projects" : GALLERY_CATEGORY_LABELS[c]}
            </button>
          ))}
        </div>
      )}

      <m.ul layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((p, idx) => (
            <m.li key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3 }}>
              <button type="button" onClick={() => setActive(idx)} className="group/card block w-full overflow-hidden rounded-[22px] border border-line bg-white text-left shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                <span className="relative block aspect-[6/5] overflow-hidden">
                  <Image src={p.image} alt={p.imageAlt || p.title} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover/card:scale-[1.05]" unoptimized={isUpload(p.image)} />
                  {p.beforeImage && p.afterImage && <span className="absolute left-3 top-3 rounded-full bg-sky px-3 py-1 font-heading text-xs font-bold text-navy">Before &amp; After</span>}
                  <span className="absolute right-3 top-3 grid size-10 place-items-center rounded-full bg-white/90 text-navy opacity-0 transition-opacity group-hover/card:opacity-100">
                    <Expand className="size-4" aria-hidden="true" />
                  </span>
                </span>
                <span className="block p-5">
                  <span className="block font-heading text-lg font-bold text-navy">{p.title}</span>
                  {p.location && (
                    <span className="mt-1 flex items-center gap-1.5 text-sm">
                      <MapPin className="size-4 text-sky-600" aria-hidden="true" />
                      {p.location}
                    </span>
                  )}
                </span>
              </button>
            </m.li>
          ))}
        </AnimatePresence>
      </m.ul>

      {filtered.length === 0 && <p className="py-10 text-center">No projects in this category yet.</p>}

      {visible < filtered.length && (
        <div className="mt-10 text-center">
          <button type="button" onClick={() => setVisible((v) => v + pageSize)} className="rounded-xl border-2 border-navy/15 px-7 py-3 font-heading font-bold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white">
            Load More Projects ({filtered.length - visible} more)
          </button>
        </div>
      )}

      <Lightbox items={shown} index={active} onClose={() => setActive(null)} onIndex={setActive} />
    </div>
  );
}

function Lightbox({ items, index, onClose, onIndex }: { items: GalleryItem[]; index: number | null; onClose: () => void; onIndex: (i: number) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<Element | null>(null);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    lastFocus.current = document.activeElement;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      (lastFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % items.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + items.length) % items.length);
      if (e.key === "Tab") {
        const nodes = document.querySelectorAll<HTMLElement>("#lightbox button, #lightbox [tabindex='0']");
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, items.length, onClose, onIndex]);

  const p = index !== null ? items[index] : null;

  return (
    <AnimatePresence>
      {p && index !== null && (
        <m.div id="lightbox" role="dialog" aria-modal="true" aria-label={p.title} className="fixed inset-0 z-[80] flex items-center justify-center bg-navy/95 p-4 sm:p-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-12 place-items-center rounded-full bg-white/10 text-white hover:bg-sky hover:text-navy">
            <X className="size-6" aria-hidden="true" />
          </button>
          {items.length > 1 && (
            <>
              <button type="button" onClick={() => onIndex((index - 1 + items.length) % items.length)} aria-label="Previous project" className="absolute left-2 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-sky hover:text-navy sm:left-6">
                <ChevronLeft className="size-6" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => onIndex((index + 1) % items.length)} aria-label="Next project" className="absolute right-2 top-1/2 z-10 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-sky hover:text-navy sm:right-6">
                <ChevronRight className="size-6" aria-hidden="true" />
              </button>
            </>
          )}
          <m.div key={p.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="w-full max-w-5xl">
            {p.beforeImage && p.afterImage ? (
              <BeforeAfter before={p.beforeImage} after={p.afterImage} beforeAlt={`${p.title} before`} afterAlt={`${p.title} after`} sizes="90vw" />
            ) : (
              <div className="relative aspect-[4/3] max-h-[75vh] w-full overflow-hidden rounded-2xl">
                <Image src={p.image} alt={p.imageAlt || p.title} fill sizes="90vw" className="object-contain" unoptimized={isUpload(p.image)} />
              </div>
            )}
            <div className="mt-4 text-white">
              <h2 className="font-heading text-xl font-bold text-white">{p.title}</h2>
              {p.description && <p className="mt-1 max-w-3xl text-white/80">{p.description}</p>}
            </div>
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}
