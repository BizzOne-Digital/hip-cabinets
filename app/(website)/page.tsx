import type { Metadata } from "next";
import Link from "next/link";
import { Images } from "lucide-react";
import { getFaqsFor, getGallery, getHomepage, getProcess, getServiceAreas, getServices, getSettings, getTestimonials } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo";
import { Hero } from "@/components/home/hero";
import { Benefits } from "@/components/home/benefits";
import { AboutPreview } from "@/components/home/about-preview";
import { ServiceCards } from "@/components/home/featured-services";
import { WhyChoose } from "@/components/home/why-choose";
import { ProcessTimeline } from "@/components/home/process-timeline";
import { ServiceAreaPreview } from "@/components/home/service-area-preview";
import { FinalCta } from "@/components/home/final-cta";
import { CtaBand } from "@/components/shared/cta-band";
import { SectionHeading } from "@/components/ui/section-heading";
import { GalleryGrid } from "@/components/shared/gallery-grid";
import { Testimonials } from "@/components/shared/testimonials";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/shared/json-ld";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const h = await getHomepage();
  return buildMetadata({ title: h.seoTitle, description: h.seoDescription, path: "/", image: h.ogImage });
}

export default async function HomePage() {
  const [home, settings, services, gallery, steps, testimonials, areas, faqs] = await Promise.all([
    getHomepage(),
    getSettings(),
    getServices(),
    getGallery(),
    getProcess(),
    getTestimonials(),
    getServiceAreas(),
    getFaqsFor("home"),
  ]);

  const featured = services.filter((s) => s.featured).slice(0, 3);
  const featuredGallery = (gallery.some((g) => g.featured) ? gallery.filter((g) => g.featured) : gallery).slice(0, 6);

  const sections: Record<string, React.ReactNode> = {
    benefits: <Benefits items={home.benefits} />,
    about: <AboutPreview about={home.about} services={services} />,
    ctaBanner: (
      <div className="bg-[#eaf7fc] pb-14 md:pb-20">
        <CtaBand {...home.ctaBanner} />
      </div>
    ),
    featured: (
      <section className="section-y">
        <div className="container-x">
          <SectionHeading eyebrow={home.featured.eyebrow} title={home.featured.heading} text={home.featured.text} />
          <div className="mt-12">
            <ServiceCards services={featured.length ? featured : services.slice(0, 3)} />
          </div>
        </div>
      </section>
    ),
    gallery: (
      <section className="section-y bg-white pt-0 md:pt-0 lg:pt-0">
        <div className="container-x">
          <SectionHeading eyebrow={home.gallery.eyebrow} title={home.gallery.heading} text={home.gallery.text} />
          <div className="mt-12">
            {featuredGallery.length ? (
              <GalleryGrid items={featuredGallery} pageSize={6} />
            ) : (
              <div className="mx-auto flex max-w-2xl flex-col items-center rounded-[28px] border border-dashed border-sky-600/50 bg-mist px-6 py-14 text-center">
                <span className="grid size-16 place-items-center rounded-2xl bg-white text-sky-600 shadow-card"><Images className="size-8" aria-hidden="true" /></span>
                <h3 className="mt-5 font-heading text-xl font-bold">Project photos are on their way</h3>
                <p className="mt-2">We are adding recent client transformations. In the meantime, follow our latest work on social media or request a quote.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {settings.instagramUrl && <ButtonLink href={settings.instagramUrl} variant="navy">See Us on Instagram</ButtonLink>}
                  <ButtonLink href="/get-a-quote" variant="outline">Get a Free Quote</ButtonLink>
                </div>
              </div>
            )}
          </div>
          {featuredGallery.length > 0 && (
            <div className="mt-10 text-center">
              <ButtonLink href="/our-work" variant="navy" size="lg">View All Projects <ArrowNudge /></ButtonLink>
            </div>
          )}
        </div>
      </section>
    ),
    why: <WhyChoose why={home.why} yearsExperience={settings.yearsExperience} />,
    process: (
      <section className="section-y bg-white">
        <div className="container-x">
          <SectionHeading eyebrow={home.process.eyebrow} title={home.process.heading} text={home.process.text} />
          <div className="mt-14"><ProcessTimeline steps={steps} /></div>
        </div>
      </section>
    ),
    testimonials: testimonials.length ? (
      <section className="section-y relative overflow-hidden bg-[linear-gradient(180deg,#eaf7fc,#f4fafd)]">
        <div className="container-x">
          <SectionHeading eyebrow={home.testimonials.eyebrow} title={home.testimonials.heading} />
          <div className="mt-12"><Testimonials items={testimonials} /></div>
        </div>
      </section>
    ) : null,
    serviceArea: <ServiceAreaPreview content={home.serviceArea} areas={areas} />,
    faq: faqs.length ? (
      <section className="section-y bg-mist">
        <div className="container-x grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading eyebrow={home.faq.eyebrow} title={home.faq.heading} align="left" />
            <p className="mt-4">Have a question that is not answered here? <Link href="/contact" className="font-semibold text-navy underline decoration-sky decoration-2 underline-offset-4">Contact us</Link> and we will be happy to help.</p>
          </div>
          <FaqAccordion items={faqs} />
        </div>
      </section>
    ) : null,
    finalCta: <FinalCta cta={home.finalCta} phone={settings.phone} />,
  };

  const faqLd = faqs.length
    ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) }
    : null;

  return (
    <>
      <Hero hero={home.hero} />
      {home.sections.filter((s) => s.visible && sections[s.key]).map((s) => (
        <div key={s.key}>{sections[s.key]}</div>
      ))}
      {faqLd && <JsonLd data={faqLd} />}
    </>
  );
}
