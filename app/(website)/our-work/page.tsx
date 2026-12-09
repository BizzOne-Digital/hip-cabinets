import { notFound } from "next/navigation";
import { Images } from "lucide-react";
import { getGallery, getPage, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/page-meta";
import { PageBanner } from "@/components/shared/page-banner";
import { Paragraphs } from "@/components/shared/paragraphs";
import { GalleryGrid } from "@/components/shared/gallery-grid";
import { BeforeAfter } from "@/components/shared/before-after";
import { CtaBand } from "@/components/shared/cta-band";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

export const revalidate = 3600;
export const generateMetadata = pageMetadata("our-work", "Our Work");

export default async function OurWorkPage() {
  const [page, projects, settings] = await Promise.all([getPage("our-work"), getGallery(), getSettings()]);
  if (!page || !page.published) notFound();
  const spotlight = projects.find((p) => p.featured && p.beforeImage && p.afterImage);

  return (
    <>
      <PageBanner eyebrow={page.bannerEyebrow} title={page.bannerTitle} subtitle={page.bannerSubtitle} image={page.bannerImage} crumb="Our Work" />

      {spotlight && (
        <section className="section-y pt-8 md:pt-12 lg:pt-12">
          <div className="container-x grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:gap-16">
            <Reveal>
              <BeforeAfter before={spotlight.beforeImage} after={spotlight.afterImage} beforeAlt={`${spotlight.title}, before`} afterAlt={`${spotlight.title}, after`} sizes="(min-width:1024px) 60vw, 100vw" />
            </Reveal>
            <Reveal delay={0.08}>
              <p className="eyebrow">Featured Transformation</p>
              <h2 className="h-section mt-3">{spotlight.title}</h2>
              {spotlight.location && <p className="mt-2 font-semibold text-navy">{spotlight.location}</p>}
              <p className="lead mt-4">{spotlight.description}</p>
            </Reveal>
          </div>
        </section>
      )}

      <section className={spotlight ? "section-y bg-mist" : "section-y pt-8 md:pt-12 lg:pt-12"}>
        <div className="container-x">
          <SectionHeading title={page.introHeading} />
          <Paragraphs text={page.introText} className="lead mx-auto mt-4 max-w-2xl text-center" />
          <div className="mt-12">
            {projects.length ? (
              <GalleryGrid items={projects} pageSize={9} />
            ) : (
              <div className="mx-auto flex max-w-2xl flex-col items-center rounded-[28px] border border-dashed border-sky-600/50 bg-mist px-6 py-16 text-center">
                <span className="grid size-16 place-items-center rounded-2xl bg-white text-sky-600 shadow-card">
                  <Images className="size-8" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-heading text-2xl font-bold">Our portfolio is being updated</h3>
                <p className="mt-2">We are photographing recent client projects to share here. See our latest work on social media, or contact us to see examples relevant to your kitchen.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {settings.instagramUrl && (
                    <ButtonLink href={settings.instagramUrl} variant="navy">
                      View on Instagram
                    </ButtonLink>
                  )}
                  {settings.facebookUrl && (
                    <ButtonLink href={settings.facebookUrl} variant="outline">
                      View on Facebook
                    </ButtonLink>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="py-20">
        <CtaBand heading="Imagine Your Kitchen Here" text="Get a free, no-obligation quote and see how new your cabinets can look." buttonLabel="Request a Free Quote" buttonHref="/get-a-quote" image="/images/misc/navy-cabinets.webp" />
      </div>
    </>
  );
}
