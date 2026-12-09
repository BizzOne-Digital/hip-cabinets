"use client";

import { useId, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function FaqAccordion({ items }: { items: { id: string; question: string; answer: string }[] }) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  const base = useId();
  return (
    <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white shadow-card">
      {items.map((f) => {
        const isOpen = open === f.id;
        const btn = `${base}-b-${f.id}`;
        const panel = `${base}-p-${f.id}`;
        return (
          <div key={f.id}>
            <h3>
              <button id={btn} type="button" aria-expanded={isOpen} aria-controls={panel} onClick={() => setOpen(isOpen ? null : f.id)} className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left font-heading text-base font-bold text-navy transition-colors hover:bg-mist sm:px-8 sm:text-lg">
                {f.question}
                <span className={cn("grid size-9 shrink-0 place-items-center rounded-full transition-all duration-300", isOpen ? "rotate-45 bg-navy text-sky" : "bg-sky-100 text-navy")}>
                  <Plus className="size-5" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <m.div id={panel} role="region" aria-labelledby={btn} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                  <p className="px-6 pb-6 text-[15px] leading-relaxed sm:px-8 sm:text-base">{f.answer}</p>
                </m.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
