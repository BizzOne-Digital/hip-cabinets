import Link from "next/link";
import { cn } from "@/lib/utils";

type Variant = "sky" | "navy" | "outline-light" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  sky: "bg-sky text-navy shadow-[0_10px_24px_-10px_rgb(135_217_246/0.9)] hover:bg-[#a3e3f9] hover:-translate-y-0.5",
  navy: "bg-navy text-white hover:bg-navy-700 hover:-translate-y-0.5 shadow-[0_10px_24px_-12px_rgb(1_37_54/0.6)]",
  "outline-light": "border-2 border-white/85 text-white hover:bg-white hover:text-navy",
  outline: "border-2 border-navy/15 text-navy hover:border-navy hover:bg-navy hover:text-white",
  ghost: "text-navy hover:bg-sky-100",
};
const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm rounded-xl gap-2",
  md: "h-12 px-6 text-[15px] rounded-xl gap-2.5",
  lg: "h-14 px-7 text-base sm:text-[17px] rounded-2xl gap-3",
};

export function buttonClass(variant: Variant = "sky", size: Size = "md", className?: string) {
  return cn(
    "group/btn inline-flex shrink-0 items-center justify-center whitespace-nowrap font-heading font-bold transition-all duration-300 disabled:pointer-events-none disabled:opacity-60",
    variants[variant],
    sizes[size],
    className
  );
}

type LinkProps = { href: string; variant?: Variant; size?: Size; className?: string; children: React.ReactNode; external?: boolean } & Omit<React.ComponentProps<"a">, "href">;

export function ButtonLink({ href, variant, size, className, children, external, ...rest }: LinkProps) {
  const cls = buttonClass(variant, size, className);
  if (external || /^(https?:|tel:|mailto:)/.test(href)) {
    return (
      <a href={href} className={cls} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
    </Link>
  );
}

/** Arrow that nudges right when its parent button is hovered. */
export function ArrowNudge({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("size-[1.15em] transition-transform duration-300 group-hover/btn:translate-x-1 group-hover/card:translate-x-1", className)}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
