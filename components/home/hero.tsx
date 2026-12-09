import Image from "next/image";
import { PaintRoller, PlayCircle } from "lucide-react";
import type { Homepage } from "@/types/content";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";

const isUpload = (s: string) => s.startsWith("/api/uploads/");

/** Split hero: navy copy panel, curved baby-blue divider, kitchen photo. CSS-only entrance so LCP is never delayed. */
export function Hero({ hero }: { hero: Homepage["hero"] }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy" aria-labelledby="hero-title">
      {/* Desktop photo */}
      <div className="absolute inset-y-0 right-0 hidden w-[58%] overflow-hidden lg:block">
        <Image src={hero.image} alt={hero.imageAlt} fill priority fetchPriority="high" sizes="58vw" className="animate-hero-img object-cover" unoptimized={isUpload(hero.image)} />
      </div>
      {/* Curved navy panel edge with baby-blue stroke */}
      <svg className="absolute inset-y-0 left-[41%] hidden h-full w-[10%] lg:block" viewBox="0 0 100 600" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0H78C38 170 20 380 48 600H0Z" fill="#012536" />
        <path d="M80 -4C40 170 22 380 50 604" fill="none" stroke="#87d9f6" strokeWidth="9" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="absolute inset-y-0 left-0 -z-10 hidden w-[42%] bg-[linear-gradient(115deg,#0a3a50_0%,#012536_70%)] lg:block" />

      <div className="container-x relative">
        <div className="max-w-[640px] pb-14 pt-12 sm:pt-16 lg:w-[46%] lg:max-w-none lg:pb-[150px] lg:pt-[92px] xl:pt-[104px]">
          <p className="eyebrow flex animate-hero-in items-center gap-4 text-white/90">
            <span>
              <span className="text-sky">{hero.eyebrow.slice(0, 3)}</span>
              {hero.eyebrow.slice(3)}
            </span>
            <span className="hidden h-px w-20 bg-white/50 sm:block" aria-hidden="true" />
          </p>
          <h1 id="hero-title" className="h-hero mt-5 text-white lg:text-[clamp(2.6rem,4.1vw,4.5rem)]">
            <span className="block animate-hero-in whitespace-nowrap [animation-delay:90ms]">{hero.titleLine1}</span>
            <span className="block animate-hero-in whitespace-nowrap text-sky [animation-delay:180ms]">{hero.titleLine2}</span>
          </h1>
          <p className="lead mt-6 max-w-[540px] animate-hero-in text-white/85 [animation-delay:260ms]">{hero.description}</p>
          <div className="mt-9 flex animate-hero-in flex-wrap gap-3 [animation-delay:340ms] sm:gap-4">
            <ButtonLink href={hero.primaryHref} size="lg" className="flex-1 sm:flex-none">
              <PaintRoller className="size-5" aria-hidden="true" />
              {hero.primaryLabel}
              <ArrowNudge />
            </ButtonLink>
            <ButtonLink href={hero.secondaryHref} size="lg" variant="outline-light" className="flex-1 sm:flex-none">
              <PlayCircle className="size-6" aria-hidden="true" />
              {hero.secondaryLabel}
            </ButtonLink>
          </div>
        </div>
      </div>

      {/* Mobile / tablet photo */}
      <div className="relative -mt-2 aspect-[4/3] w-full sm:aspect-[16/9] lg:hidden">
        <Image src={hero.mobileImage || hero.image} alt={hero.imageAlt} fill priority sizes="100vw" className="object-cover" unoptimized={isUpload(hero.mobileImage || hero.image)} />
        <svg className="absolute inset-x-0 top-0 h-10 w-full" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0H400V6C260 40 120 40 0 10Z" fill="#012536" />
          <path d="M400 6C260 40 120 40 0 10" fill="none" stroke="#87d9f6" strokeWidth="5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>

      <svg className="absolute inset-x-0 bottom-[-1px] h-12 w-full md:h-20" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 80V40C300 0 560 0 760 14s420 34 680 4v62z" fill="#ffffff" />
      </svg>
    </section>
  );
}
