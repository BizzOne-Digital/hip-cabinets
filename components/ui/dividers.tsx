import { cn } from "@/lib/utils";

/** Soft curved wave used at section boundaries. `fill` is the colour of the section BELOW. */
export function WaveDivider({ fill = "#ffffff", className, flip = false }: { fill?: string; className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true" className={cn("block h-10 w-full md:h-16 lg:h-20", flip && "rotate-180", className)}>
      <path d="M0 48C240 8 480 0 720 22s480 58 720 26v32H0z" fill={fill} />
    </svg>
  );
}

export function CurveTop({ fill = "#ffffff", className }: { fill?: string; className?: string }) {
  return (
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true" className={cn("block h-8 w-full md:h-12", className)}>
      <path d="M0 60V30C360 -10 1080 -10 1440 30v30z" fill={fill} />
    </svg>
  );
}
