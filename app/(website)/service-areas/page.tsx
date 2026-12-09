import { notFound } from "next/navigation";
import { Clock, Home, MapPin, ShieldCheck, Truck } from "lucide-react";
import { getFaqsFor, getPage, getServiceAreas, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/page-meta";
import { PageBanner } from "@/components/shared/page-banner";
import { Paragraphs } from "@/components/shared/paragraphs";
import { ServiceAreaMap } from "@/components/shared/service-area-map";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { CtaBand } from "@/components/shared/cta-band";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";

export const revalidate = 3600;
export const generateMetadata = pageMetadata("service-areas", "Service Areas");

export default async function ServiceAreasPage() {
  const [page, areas, faqs, settings] = await Promise.all([getPage("service-areas"), getServiceAreas(), getFaqsFor("service-areas"), getSettings()]);
  if (!page || !page.published) notFound();
  const benefits = [
    { icon: Truck, title: "We Come to You", text: "Cabinets are sprayed on-site, so there is no transporting doors across the county." },
    { icon: Clock, title: "4–6 Day Turnaround", text: "Most projects are completed within a week, with minimal disruption." },
    { icon: Home, title: "Owner-Led Service", text: "A local, owner-led business that treats your home with care." },
    { icon: ShieldCheck, title: "Warranty Backed", text: `Our workmanship is backed by a ${settings.warrantyYears}-year warranty.` },
  ];
  return (
    <>
      <PageBanner eyebrow={page.bannerEyebrow} title={page.bannerTitle} subtitle={page.bannerSubtitle} image={page.bannerImage} crumb="Service Areas" />
      <section className="section-y pt-8 md:pt-12 lg:pt-12">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <h2 className="h-section">{page.introHeading}</h2>
            <Paragraphs text={page.introText} className="lead mt-4" />
            <ButtonLink href="/contact" variant="navy" className="mt-7">
              Check Your Area <ArrowNudge />
            </ButtonLink>
          </Reveal>
          <Reveal delay={0.08}>
            <ServiceAreaMap />
          </Reveal>
        </div>
      </section>

      {areas.length > 0 && (
        <section className="section-y bg-mist">
          <div className="container-x">
            <SectionHeading eyebrow="Where We Work" title="Communities We Serve" text="Contact us to confirm availability for your address." />
            <Stagger className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {areas.map((a) => (
                <StaggerItem key={a.id} className="rounded-[22px] border border-line bg-white p-6 shadow-card">
                  <span className="grid size-12 place-items-center rounded-2xl bg-navy text-sky">
                    <MapPin className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="h-card mt-4">{a.name}</h3>
                  {a.description && <p className="mt-2">{a.description}</p>}
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>
      )}

      <section className="section-y">
        <div className="container-x">
          <SectionHeading eyebrow="Local Advantage" title="Why Local Homeowners Choose HIP" />
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map(({ icon: I, title, text }) => (
              <StaggerItem key={title} className="rounded-[22px] bg-sky-100 p-6">
                <I className="size-8 text-navy" aria-hidden="true" />
                <h3 className="mt-4 font-heading text-lg font-bold">{title}</h3>
                <p className="mt-2 text-[15px]">{text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="section-y bg-mist">
          <div className="container-x max-w-4xl">
            <SectionHeading eyebrow="FAQ" title="Service Area Questions" />
            <div className="mt-10">
              <FaqAccordion items={faqs} />
            </div>
          </div>
        </section>
      )}
      <div className="py-20">
        <CtaBand heading="In Simcoe County? Let's Talk." text="Request a free quote and we will confirm availability for your home." buttonLabel="Request a Free Quote" buttonHref="/get-a-quote" image="/images/misc/navy-cabinets.webp" />
      </div>
    </>
  );
}
