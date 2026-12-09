import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * Shows the client's original logo when one is set in Settings.
 * Until then, a neutral monogram badge is used as a placeholder (not a recreation of the brand mark).
 */
export function Logo({ logoUrl, showText = true, variant = "dark", size = "md", className, badgeClassName }: { logoUrl?: string; showText?: boolean; variant?: "dark" | "light"; size?: "md" | "lg"; className?: string; badgeClassName?: string }) {
  const badge = cn(size === "lg" ? "size-[112px] xl:size-[128px]" : "size-[68px]", "shrink-0 transition-all duration-300", badgeClassName);
  return (
    <span className={cn("flex items-center gap-3", className)}>
      {logoUrl ? (
        <Image src={logoUrl} alt="HIP Cabinet Painting logo" width={248} height={248} priority={size === "lg"} className={cn(badge, "object-contain drop-shadow-[0_8px_16px_rgb(1_37_54/0.25)]")} unoptimized={logoUrl.startsWith("/api/uploads/")} />
      ) : (
        <span className={cn(badge, "grid shrink-0 place-items-center rounded-full border-4 border-sky bg-navy font-heading text-white shadow-[0_8px_20px_-6px_rgb(1_37_54/0.45)]")} aria-hidden="true">
          <span className={cn("font-extrabold tracking-tight", size === "lg" ? "text-3xl xl:text-4xl" : "text-xl")}>HIP</span>
        </span>
      )}
      {showText && (
        <span className="flex flex-col leading-none">
          <span className={cn("font-heading text-[30px] font-extrabold tracking-tight xl:text-[38px]", variant === "light" ? "text-white" : "text-navy")}>HIP</span>
          <span className="mt-1 rounded-md bg-sky px-2 py-1 font-heading text-[11px] font-extrabold tracking-wide text-navy xl:text-[13px]">CABINET PAINTING</span>
        </span>
      )}
      {!logoUrl && !showText && <span className="sr-only">HIP Cabinet Painting</span>}
    </span>
  );
}
