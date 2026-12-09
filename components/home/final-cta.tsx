import Image from "next/image";
import { Phone } from "lucide-react";
import type { Homepage } from "@/types/content";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";
import { telHref } from "@/lib/utils";

export function FinalCta({ cta, phone }: { cta: Homepage["finalCta"]; phone: string }) {
  return (
    <section className="relative isolate overflow-hidden">
      <Image src={cta.image} alt="" fill sizes="100vw" className="-z-20 object-cover" unoptimized={cta.image.startsWith("/api/uploads/")} />
      <div className="absolute inset-0 -z-10 bg-navy/85" />
      <svg className="absolute inset-x-0 top-[-1px] h-10 w-full md:h-16" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 0h1440v20C1080 60 360 60 0 20z" fill="#ffffff" />
      </svg>
      <Reveal className="container-x py-24 text-center md:py-32">
        <h2 className="mx-auto max-w-3xl text-white" style={{ fontSize: "clamp(1.9rem,1.2rem + 2.6vw,3.4rem)", fontWeight: 800 }}>{cta.heading}</h2>
        <p className="lead mx-auto mt-4 max-w-2xl text-white/85">{cta.text}</p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
          <ButtonLink href={cta.primaryHref} size="lg">
            {cta.primaryLabel} <ArrowNudge />
          </ButtonLink>
          <ButtonLink href={telHref(phone)} size="lg" variant="outline-light">
            <Phone className="size-5" aria-hidden="true" /> {cta.secondaryLabel}
          </ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
