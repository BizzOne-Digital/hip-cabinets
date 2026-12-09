import { MapPin } from "lucide-react";
import type { Homepage, ServiceAreaItem } from "@/types/content";
import { SectionHeading } from "@/components/ui/section-heading";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

/** Stylised regional illustration (not to scale) with a single region pin, no implied branch locations. */
function RegionIllustration() {
  return (
    <svg viewBox="0 0 480 380" className="h-auto w-full" role="img" aria-label="Illustration of the Simcoe County region beside Georgian Bay and Lake Simcoe">
      <rect width="480" height="380" rx="28" fill="#eaf7fc" />
      <path d="M0 40C60 30 90 70 120 110s30 90 10 130-60 70-130 60z" fill="#87d9f6" opacity=".55" />
      <text x="24" y="160" fill="#0b4a63" fontSize="13" fontWeight="700" fontFamily="sans-serif">Georgian Bay</text>
      <path d="M300 150c30-20 70-10 80 20s-10 70-40 80-60-10-62-40 2-48 22-60z" fill="#87d9f6" opacity=".75" />
      <text x="292" y="285" fill="#0b4a63" fontSize="13" fontWeight="700" fontFamily="sans-serif">Lake Simcoe</text>
      <path d="M140 70c60-30 160-30 220 0s70 90 50 160-70 120-150 120-120-40-140-100-40-150 20-180z" fill="#012536" opacity=".08" stroke="#012536" strokeWidth="2" strokeDasharray="8 7" />
      <g transform="translate(232 170)">
        <circle r="34" fill="#87d9f6" opacity=".35" />
        <circle r="18" fill="#87d9f6" opacity=".6" />
        <path d="M0-30c-12 0-21 9-21 21 0 16 21 37 21 37s21-21 21-37c0-12-9-21-21-21z" fill="#012536" />
        <circle cy="-9" r="7" fill="#87d9f6" />
      </g>
      <text x="240" y="232" textAnchor="middle" fill="#012536" fontSize="18" fontWeight="800" fontFamily="sans-serif">Simcoe County</text>
    </svg>
  );
}

export function ServiceAreaPreview({ content, areas }: { content: Homepage["serviceArea"]; areas: ServiceAreaItem[] }) {
  const named = areas.filter((a) => a.slug !== "simcoe-county");
  return (
    <section className="section-y">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading eyebrow={content.eyebrow} title={content.heading} text={content.text} align="left" />
          {named.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {named.map((a) => (
                <li key={a.id} className="flex items-center gap-1.5 rounded-xl border border-line bg-white px-3 py-2 text-sm font-semibold text-navy">
                  <MapPin className="size-4 text-sky-600" aria-hidden="true" /> {a.name}
                </li>
              ))}
            </ul>
          )}
          <ButtonLink href="/service-areas" variant="navy" className="mt-8">
            {content.buttonLabel} <ArrowNudge />
          </ButtonLink>
        </div>
        <Reveal>
          <RegionIllustration />
        </Reveal>
      </div>
    </section>
  );
}
