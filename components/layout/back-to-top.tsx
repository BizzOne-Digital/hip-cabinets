"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function BackToTop({ inline = false }: { inline?: boolean }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (inline) return;
    const onScroll = () => setVisible(window.scrollY > 900);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [inline]);
  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  if (inline)
    return (
      <button type="button" onClick={toTop} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky hover:text-navy">
        Back to top <ArrowUp className="size-4" aria-hidden="true" />
      </button>
    );
  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      tabIndex={visible ? 0 : -1}
      className={cn("fixed bottom-5 right-5 z-40 grid size-12 place-items-center rounded-2xl bg-navy text-sky shadow-lift transition-all duration-300 hover:bg-sky hover:text-navy", visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0")}
    >
      <ArrowUp className="size-5" aria-hidden="true" />
    </button>
  );
}
