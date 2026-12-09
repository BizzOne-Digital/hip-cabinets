import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck, CircleCheck, CircleX, Gem, ShieldCheck, Target, UserRound } from "lucide-react";
import { getPage, getProcess, getSettings, getTestimonials } from "@/lib/data/public";
import { pageMetadata } from "@/lib/page-meta";
import { PageBanner } from "@/components/shared/page-banner";
import { Paragraphs } from "@/components/shared/paragraphs";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";
import { ProcessTimeline } from "@/components/home/process-timeline";
import { Testimonials } from "@/components/shared/testimonials";
import { CtaBand } from "@/components/shared/cta-band";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { JsonLd } from "@/components/shared/json-ld";
import { breadcrumbLd } from "@/lib/seo";

export const revalidate = 3600;
export const generateMetadata = pageMetadata("about", "About Us");

const VALUE_ICONS = [Target, BadgeCheck, ShieldCheck, Gem];

export default async function AboutPage() {
  const [page, settings, steps, testimonials] = await Promise.all([getPage("about"), getSettings(), getProcess(), getTestimonials()]);
  if (!page || !page.published) notFound();

  return (
    <>
      <PageBanner eyebrow={page.bannerEyebrow} title={page.bannerTitle} subtitle={page.bannerSubtitle} image={page.bannerImage} crumb="About Us" />

      <section className="section-y pt-8 md:pt-12 lg:pt-12">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow">Who We Are</p>
            <h2 className="h-section mt-3">{page.introHeading}</h2>
            <Paragraphs text={page.introText} className="lead mt-5" />
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                [`${settings.yearsExperience}`, "Years in business"],
                ["4–6", "Day on-site service"],
                [`${settings.warrantyYears}-Year`, "Workmanship warranty"],
              ].map(([n, l]) => (
                <div key={l} className="rounded-2xl border border-line bg-mist p-4 text-center">
                  <p className="font-heading text-2xl font-extrabold text-navy sm:text-3xl">{n}</p>
                  <p className="mt-1 text-xs font-semibold sm:text-sm">{l}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] shadow-lift lg:aspect-[5/6]">
              <Image src="/images/about/quote-side.webp" alt="White kitchen cabinets and a navy island with marble countertop" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-5 left-5 right-5 rounded-2xl bg-navy p-5 text-white shadow-lift sm:left-auto sm:max-w-xs">
              <p className="font-heading text-lg font-bold text-sky">{settings.tagline}</p>
              <p className="mt-1 text-sm text-white/80">Cabinet painting isn&apos;t just something we do. It&apos;s all we do.</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-y bg-mist">
        <div className="container-x grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          {/* No stock photo is presented as the owner. Add a real portrait in a future update. */}
          <Reveal className="mx-auto w-full max-w-sm">
            <div className="grid aspect-[5/6] place-items-center rounded-[28px] border-2 border-dashed border-sky-600/40 bg-white text-center">
              <div>
                <span className="mx-auto grid size-24 place-items-center rounded-full bg-navy text-sky">
                  <UserRound className="size-12" aria-hidden="true" />
                </span>
                <p className="mt-4 font-heading text-xl font-bold text-navy">{settings.ownerName}</p>
                <p className="text-sm">Owner, {settings.businessName}</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="eyebrow">Meet the Owner</p>
            <h2 className="h-section mt-3">Meet Anthony</h2>
            <p className="lead mt-5">
              {settings.businessName} is led by {settings.ownerName}, who brings {settings.yearsExperience} years of business experience to every project. Anthony is hands-on from the first quote to the final walkthrough.
            </p>
            <p className="mt-4">
              That focus is the reason the business exists: rather than offering a little of everything, HIP specializes in cabinetry, uses a proven coating system and follows a careful, repeatable process.
            </p>
          </Reveal>
        </div>
      </section>

      {page.blocks.length > 0 && (
        <section className="section-y">
          <div className="container-x">
            <SectionHeading eyebrow="What Drives Us" title="Our Mission & Values" />
            <Stagger className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {page.blocks.map((b, i) => {
                const I = VALUE_ICONS[i % VALUE_ICONS.length];
                return (
                  <StaggerItem key={b.heading} className="rounded-[24px] border border-line bg-white p-7 shadow-card">
                    <span className="grid size-14 place-items-center rounded-2xl bg-sky-100 text-navy">
                      <I className="size-7" aria-hidden="true" />
                    </span>
                    <h3 className="h-card mt-5">{b.heading}</h3>
                    <p className="mt-3">{b.text}</p>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>
      )}

      <section className="section-y bg-navy text-white">
        <div className="container-x">
          <SectionHeading light eyebrow="Refinish vs. Replace" title="Why Refinishing Makes Sense" text="If your cabinet boxes are solid, refinishing delivers a brand-new look for a fraction of the cost and disruption." />
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <Reveal className="rounded-[24px] bg-white p-8 text-body">
              <h3 className="h-card flex items-center gap-3">
                <CircleCheck className="size-7 text-sky-600" aria-hidden="true" /> Refinishing with HIP
              </h3>
              <ul className="mt-5 space-y-3">
                {["Keep your existing, solid cabinet boxes", "Typically completed in 4–6 days on-site", "No demolition, no construction mess", `Backed by a ${settings.warrantyYears}-year workmanship warranty`, "Premium Renner 2K polyurethane finish"].map((t) => (
                  <li key={t} className="flex gap-3">
                    <BadgeCheck className="mt-0.5 size-5 shrink-0 text-navy" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.08} className="rounded-[24px] border border-white/15 bg-white/5 p-8">
              <h3 className="h-card flex items-center gap-3 text-white">
                <CircleX className="size-7 text-white/60" aria-hidden="true" /> Full replacement
              </h3>
              <ul className="mt-5 space-y-3 text-white/80">
                {["Tear-out and disposal of existing cabinetry", "Often weeks without a usable kitchen", "Countertops and backsplash may be disturbed", "Significantly higher overall cost", "Longer lead times for new cabinets"].map((t) => (
                  <li key={t} className="flex gap-3">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-white/50" aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section-y">
        <div className="container-x">
          <div className="grid items-center gap-8 rounded-[28px] bg-sky-100 p-8 sm:p-12 lg:grid-cols-[auto_1fr_auto]">
            <span className="grid size-20 place-items-center rounded-3xl bg-navy text-sky">
              <ShieldCheck className="size-10" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">{settings.warrantyYears}-Year Workmanship Warranty</h2>
              <p className="mt-2 max-w-2xl">We stand behind our preparation and finish. Your quote includes full warranty details and conditions; contact us if you have questions about coverage.</p>
            </div>
            <ButtonLink href="/contact" variant="navy">
              Ask About the Warranty <ArrowNudge />
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="section-y bg-mist">
        <div className="container-x">
          <SectionHeading eyebrow="Our Process" title="From Outdated to Outstanding" />
          <div className="mt-14">
            <ProcessTimeline steps={steps} />
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="section-y">
          <div className="container-x">
            <SectionHeading eyebrow="Testimonials" title="What Our Clients Say" />
            <div className="mt-12">
              <Testimonials items={testimonials} />
            </div>
          </div>
        </section>
      )}

      <div className="pb-20">
        <CtaBand heading="Ready to Transform Your Cabinets?" text="Get a free, no-obligation quote from Simcoe County's cabinet painting specialists." buttonLabel="Get a Free Quote" buttonHref="/get-a-quote" image="/images/misc/navy-cabinets.webp" />
      </div>
      <JsonLd data={breadcrumbLd([{ name: "Home", path: "/" }, { name: "About Us", path: "/about" }])} />
    </>
  );
}
