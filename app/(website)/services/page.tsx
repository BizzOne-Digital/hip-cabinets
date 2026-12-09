import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck, Info } from "lucide-react";
import { getFaqsFor, getPage, getProcess, getServices } from "@/lib/data/public";
import { pageMetadata } from "@/lib/page-meta";
import { PageBanner } from "@/components/shared/page-banner";
import { Paragraphs } from "@/components/shared/paragraphs";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal } from "@/components/ui/motion";
import { Icon } from "@/components/ui/icon";
import { ProcessTimeline } from "@/components/home/process-timeline";
import { FaqAccordion } from "@/components/shared/faq-accordion";
import { CtaBand } from "@/components/shared/cta-band";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/shared/json-ld";
import { breadcrumbLd } from "@/lib/seo";
import { cn, siteUrl } from "@/lib/utils";

export const revalidate = 3600;
export const generateMetadata = pageMetadata("services", "Services");

export default async function ServicesPage() {
  const [page, services, steps, faqs] = await Promise.all([getPage("services"), getServices(), getProcess(), getFaqsFor("services")]);
  if (!page || !page.published) notFound();

  const serviceLd = {
    "@context": "https://schema.org",
    "@graph": services.map((s) => ({
      "@type": "Service",
      name: s.title,
      description: s.shortDescription,
      serviceType: "Cabinet painting",
      provider: { "@id": `${siteUrl()}/#business` },
      areaServed: { "@type": "AdministrativeArea", name: "Simcoe County, Ontario" },
      url: `${siteUrl()}/services#${s.slug}`,
    })),
  };

  return (
    <>
      <PageBanner eyebrow={page.bannerEyebrow} title={page.bannerTitle} subtitle={page.bannerSubtitle} image={page.bannerImage} crumb="Services" />

      <section className="pb-6 pt-8 md:pt-12">
        <div className="container-x">
          <Reveal className="mx-auto max-w-3xl text-center">
            <h2 className="h-section">{page.introHeading}</h2>
            <Paragraphs text={page.introText} className="lead mt-4" />
          </Reveal>
          <nav aria-label="Services on this page" className="mt-10 flex flex-wrap justify-center gap-2">
            {services.map((s) => (
              <a key={s.slug} href={`#${s.slug}`} className="flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2.5 font-heading text-sm font-bold text-navy transition-colors hover:border-sky hover:bg-sky-100">
                <Icon name={s.icon} className="size-4 text-sky-600" /> {s.title}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="section-y space-y-20 md:space-y-28">
        {services.map((s, i) => (
          <section key={s.slug} id={s.slug} aria-labelledby={`${s.slug}-title`} className="scroll-mt-32">
            <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
              <Reveal className={cn("relative", i % 2 === 1 && "lg:order-2")}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-lift">
                  <Image src={s.image} alt={s.imageAlt || s.title} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" unoptimized={s.image.startsWith("/api/uploads/")} />
                </div>
                <span className={cn("absolute -bottom-6 grid size-20 place-items-center rounded-3xl border-[6px] border-white bg-navy text-sky shadow-lift", i % 2 ? "left-6" : "right-6")}>
                  <Icon name={s.icon} className="size-9" />
                </span>
              </Reveal>
              <Reveal delay={0.08}>
                <p className="eyebrow">Service {String(i + 1).padStart(2, "0")}</p>
                <h2 id={`${s.slug}-title`} className="h-section mt-3">
                  {s.title}
                </h2>
                <p className="lead mt-4">{s.description || s.shortDescription}</p>
                {s.benefits.length > 0 && (
                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {s.benefits.map((b) => (
                      <li key={b} className="flex gap-2.5 font-medium text-navy">
                        <BadgeCheck className="mt-0.5 size-5 shrink-0 text-sky-600" aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
                {s.processNote && (
                  <p className="mt-6 flex gap-3 rounded-2xl bg-mist p-4 text-[15px]">
                    <Info className="mt-0.5 size-5 shrink-0 text-navy" aria-hidden="true" />
                    <span>
                      <strong className="text-navy">How it works: </strong>
                      {s.processNote}
                    </span>
                  </p>
                )}
                <ButtonLink href={`/get-a-quote?service=${s.slug}`} variant="navy" className="mt-7">
                  Request a Quote <ArrowNudge />
                </ButtonLink>
              </Reveal>
            </div>
          </section>
        ))}
      </div>

      <section className="section-y bg-mist">
        <div className="container-x">
          <SectionHeading eyebrow="Our 10-Step Process" title="The Complete Cabinet Refinishing Process" text="Every project follows the same careful steps, from protecting your home to the final walkthrough." />
          <div className="mt-14">
            <ProcessTimeline steps={steps} />
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="section-y">
          <div className="container-x max-w-4xl">
            <SectionHeading eyebrow="FAQ" title="Service Questions, Answered" />
            <div className="mt-10">
              <FaqAccordion items={faqs} />
            </div>
          </div>
        </section>
      )}

      <div className="pb-20">
        <CtaBand heading="Every Project Is Quoted Individually" text="Tell us about your cabinets and we will provide a free, no-obligation quote." buttonLabel="Request a Free Quote" buttonHref="/get-a-quote" image="/images/misc/navy-cabinets.webp" />
      </div>
      <JsonLd data={serviceLd} />
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "Services", path: "/services" }])} />
    </>
  );
}
