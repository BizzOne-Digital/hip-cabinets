import { CircleCheck } from "lucide-react";
import Link from "next/link";
import type { Homepage, ServiceItem } from "@/types/content";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";
import { BeforeAfter } from "@/components/shared/before-after";
import { SprayGun } from "./spray-gun";

/** Renders "ALL" (or any fully upper-case word) emphasised, matching the reference copy. */
function Emphasis({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\bit['’]s ALL we do!?|\bALL\b)/).map((part, i) =>
        /ALL/.test(part) ? <strong key={i} className="font-bold text-navy">{part}</strong> : <span key={i}>{part}</span>
      )}
    </>
  );
}

export function AboutPreview({ about, services }: { about: Homepage["about"]; services: ServiceItem[] }) {
  const [first, ...rest] = about.text.split(/(?<=[.!])\s+(?=Led by)/);
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#f4fafd_0%,#eaf7fc_100%)] section-y">
      <svg className="pointer-events-none absolute inset-x-0 top-0 h-24 w-full text-white" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h1440v40C1100 100 700 0 0 60z" fill="currentColor" />
      </svg>
      <div className="container-x relative grid items-center gap-12 lg:grid-cols-[1fr_1.05fr_1px_0.95fr] lg:gap-10">
        <Reveal>
          <BeforeAfter before={about.beforeImage} after={about.afterImage} beforeAlt="Kitchen with dated, warm-toned cabinets" afterAlt="The same style of kitchen with bright white painted cabinets" illustrative={about.comparisonIllustrative} />
        </Reveal>
        <Reveal delay={0.08}>
          <h2 className="h-section">{about.heading}</h2>
          <p className="mt-5">
            <Emphasis text={first} />
          </p>
          {rest.length > 0 && <p className="mt-4">{rest.join(" ")}</p>}
          <ButtonLink href={about.buttonHref} variant="navy" className="mt-7">
            {about.buttonLabel}
            <ArrowNudge />
          </ButtonLink>
        </Reveal>
        <div className="hidden h-full w-px bg-line lg:block" aria-hidden="true" />
        <div className="relative">
          <SprayGun className="pointer-events-none absolute -right-4 -top-20 hidden w-32 text-navy sm:block xl:w-36" />
          <Reveal>
            <h2 className="h-section pr-28 xl:pr-32">{about.servicesHeading}</h2>
          </Reveal>
          <Stagger as="ul" className="mt-6 space-y-3.5">
            {services.slice(0, 5).map((s) => (
              <StaggerItem as="li" key={s.slug}>
                <Link href={`/services#${s.slug}`} className="group flex items-center gap-3 text-[17px] text-navy transition-colors hover:text-sky-600">
                  <CircleCheck className="size-6 shrink-0 fill-navy text-white transition-colors group-hover:fill-sky-600" aria-hidden="true" />
                  {s.title}
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
