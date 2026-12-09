"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const isUpload = (s: string) => s.startsWith("/api/uploads/");

/** Accessible before/after comparison: drag, touch, click or keyboard (arrow keys, Home/End). */
export function BeforeAfter({ before, after, beforeAlt, afterAlt, illustrative = false, className, sizes = "(min-width:1024px) 33vw, 100vw" }: { before: string; after: string; beforeAlt: string; afterAlt: string; illustrative?: boolean; className?: string; sizes?: string }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const update = useCallback((clientX: number) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setPos(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  }, []);

  return (
    <figure className={cn("relative", className)}>
      <div
        ref={ref}
        className="relative aspect-[4/3] w-full touch-pan-y select-none overflow-hidden rounded-[22px] border-[5px] border-white bg-sky-100 shadow-lift"
        onPointerDown={(e) => {
          dragging.current = true;
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          update(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && update(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <Image src={after} alt={afterAlt} fill sizes={sizes} className="pointer-events-none object-cover" unoptimized={isUpload(after)} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={before} alt={beforeAlt} fill sizes={sizes} className="pointer-events-none object-cover" unoptimized={isUpload(before)} />
        </div>
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-navy/90 px-4 py-1.5 font-heading text-sm font-bold text-white">Before</span>
        <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-sky px-4 py-1.5 font-heading text-sm font-bold text-navy">After</span>
        <div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgb(0_0_0/0.3)]" style={{ left: `${pos}%` }} />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Before and after comparison"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={`${Math.round(pos)}% before image shown`}
          onKeyDown={(e) => {
            const step = e.shiftKey ? 10 : 4;
            if (e.key === "ArrowLeft" || e.key === "ArrowDown") setPos((p) => Math.max(0, p - step));
            else if (e.key === "ArrowRight" || e.key === "ArrowUp") setPos((p) => Math.min(100, p + step));
            else if (e.key === "Home") setPos(0);
            else if (e.key === "End") setPos(100);
            else return;
            e.preventDefault();
          }}
          className="absolute top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-white text-navy shadow-lift"
          style={{ left: `${pos}%` }}
        >
          <span className="flex" aria-hidden="true">
            <ChevronLeft className="-mr-1 size-5" />
            <ChevronRight className="-ml-1 size-5" />
          </span>
        </div>
      </div>
      {illustrative && <figcaption className="mt-3 text-center text-xs text-body">Illustrative comparison, not a client project.</figcaption>}
    </figure>
  );
}
