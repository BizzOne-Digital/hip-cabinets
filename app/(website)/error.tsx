"use client";

import { buttonClass } from "@/components/ui/button";

export default function WebsiteError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="grid min-h-[60vh] place-items-center px-5 text-center">
      <div>
        <h1 className="h-section">Something went wrong</h1>
        <p className="mt-3">Please try again. If the problem continues, call or email us directly.</p>
        <button type="button" onClick={reset} className={buttonClass("navy", "md", "mt-8")}>Try again</button>
      </div>
    </section>
  );
}
