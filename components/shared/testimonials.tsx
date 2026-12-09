"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import type { TestimonialItem } from "@/types/content";
import { cn } from "@/lib/utils";

/** Shows genuine reviews only. Becomes a carousel automatically once there is more than one. */
export function Testimonials({ items }: { items: TestimonialItem[] }) {
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const t = items[i];
  const go = (d: number) => setI((v) => (v + d + items.length) % items.length);
  return (
    <div className="relative mx-auto max-w-4xl" aria-roledescription={items.length > 1 ? "carousel" : undefined}>
      <div className="relative overflow-hidden rounded-[28px] bg-white px-6 py-10 shadow-lift sm:px-14 sm:py-14">
        <Quote className="absolute left-6 top-6 size-16 text-sky/40 sm:left-10 sm:top-8 sm:size-20" aria-hidden="true" />
        <AnimatePresence mode="wait">
          <m.figure key={t.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3 }} className="relative" aria-live="polite">
            {t.showRating && (
              <div className="mb-5 flex justify-center gap-1" aria-label={`${t.rating} out of 5 stars`}>
                {Array.from({ length: 5 }).map((_, k) => (
                  <Star key={k} className={cn("size-5", k < t.rating ? "fill-sky text-sky" : "text-line")} aria-hidden="true" />
                ))}
              </div>
            )}
            <blockquote className="text-center font-heading text-lg font-semibold leading-relaxed text-navy sm:text-xl lg:text-[22px]">&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption className="mt-8 flex flex-col items-center">
              <span className="grid size-14 place-items-center rounded-full bg-navy font-heading text-lg font-extrabold text-sky" aria-hidden="true">
                {t.name.replace(/[^A-Za-z]/g, "").slice(0, 1)}
              </span>
              <span className="mt-3 font-heading text-base font-bold text-navy">{t.name}</span>
              {t.location && <span className="text-sm">{t.location}</span>}
            </figcaption>
          </m.figure>
        </AnimatePresence>
      </div>
      {items.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" onClick={() => go(-1)} aria-label="Previous review" className="grid size-12 place-items-center rounded-full border border-line bg-white text-navy hover:bg-navy hover:text-white">
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <div className="flex gap-2">
            {items.map((x, k) => (
              <button key={x.id} type="button" onClick={() => setI(k)} aria-label={`Show review ${k + 1}`} aria-current={k === i} className={cn("h-2.5 rounded-full transition-all", k === i ? "w-8 bg-navy" : "w-2.5 bg-line")} />
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="Next review" className="grid size-12 place-items-center rounded-full border border-line bg-white text-navy hover:bg-navy hover:text-white">
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
