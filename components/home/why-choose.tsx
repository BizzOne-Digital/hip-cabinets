import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import type { Homepage } from "@/types/content";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";
import { ButtonLink, ArrowNudge } from "@/components/ui/button";

export function WhyChoose({ why, yearsExperience }: { why: Homepage["why"]; yearsExperience: number }) {
  return (
    <section className="section-y bg-mist">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="relative aspect-[14/11] overflow-hidden rounded-[28px] shadow-lift">
            <Image src={why.image} alt="Navy painted kitchen cabinets with brass hardware" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" unoptimized={why.image.startsWith("/api/uploads/")} />
          </div>
          <div className="absolute -bottom-6 right-4 rounded-2xl bg-navy px-6 py-5 text-white shadow-lift sm:right-8">
            <p className="font-heading text-4xl font-extrabold text-sky">{yearsExperience}+</p>
            <p className="text-sm font-semibold">Years of experience</p>
          </div>
          <div className="absolute -left-4 -top-4 -z-10 size-32 rounded-[28px] bg-sky/40" aria-hidden="true" />
        </Reveal>
        <div>
          <SectionHeading eyebrow={why.eyebrow} title={why.heading} text={why.text} align="left" />
          <Stagger as="ul" className="mt-8 grid gap-4 sm:grid-cols-2">
            {why.features.map((f) => (
              <StaggerItem as="li" key={f} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky-100 text-navy">
                  <BadgeCheck className="size-5" aria-hidden="true" />
                </span>
                <span className="pt-1 font-semibold text-navy">{f}</span>
              </StaggerItem>
            ))}
          </Stagger>
          <ButtonLink href="/get-a-quote" variant="navy" className="mt-8">
            Get Your Free Quote <ArrowNudge />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
