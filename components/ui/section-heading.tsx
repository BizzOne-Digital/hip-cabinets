import { cn } from "@/lib/utils";

export function SectionHeading({ eyebrow, title, text, align = "center", light = false, className, as: H = "h2" }: { eyebrow?: string; title: string; text?: string; align?: "center" | "left"; light?: boolean; className?: string; as?: "h1" | "h2" }) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && (
        <p className={cn("eyebrow mb-3 inline-flex items-center gap-3", light && "text-sky")}>
          <span className="h-px w-8 bg-current" aria-hidden="true" />
          {eyebrow}
          {align === "center" && <span className="h-px w-8 bg-current" aria-hidden="true" />}
        </p>
      )}
      <H className={cn("h-section", light && "text-white")}>{title}</H>
      {text && <p className={cn("lead mt-4", light ? "text-white/80" : "text-body")}>{text}</p>}
    </div>
  );
}
