"use client";

import { useEffect, useRef } from "react";
import { CircleCheckBig } from "lucide-react";

export function SuccessPanel({ title, reference, children, onReset, resetLabel = "Submit another request" }: { title: string; reference: string; children: React.ReactNode; onReset: () => void; resetLabel?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} role="status" className="flex flex-col items-center rounded-[24px] bg-mist px-6 py-12 text-center outline-none">
      <span className="grid size-16 place-items-center rounded-full bg-navy text-sky"><CircleCheckBig className="size-8" aria-hidden="true" /></span>
      <h3 className="mt-5 font-heading text-2xl font-extrabold">{title}</h3>
      {reference !== "RECEIVED" && (
        <p className="mt-3 rounded-xl border border-line bg-white px-4 py-2 font-heading text-sm">
          Reference: <strong className="text-navy">{reference}</strong>
        </p>
      )}
      <div className="mt-4 max-w-md">{children}</div>
      <button type="button" onClick={onReset} className="mt-6 text-sm font-semibold text-navy underline decoration-sky decoration-2 underline-offset-4">
        {resetLabel}
      </button>
    </div>
  );
}
