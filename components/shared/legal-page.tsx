import { notFound } from "next/navigation";
import { getPage } from "@/lib/data/public";
import { PageBanner } from "./page-banner";
import { Paragraphs } from "./paragraphs";

export async function LegalPage({ slug, crumb }: { slug: string; crumb: string }) {
  const page = await getPage(slug);
  if (!page || !page.published) notFound();
  return (
    <>
      <PageBanner title={page.bannerTitle} subtitle={page.bannerSubtitle} image={page.bannerImage} crumb={crumb} />
      <section className="section-y pt-8 md:pt-12 lg:pt-12">
        <div className="container-x max-w-3xl">
          <Paragraphs text={page.introText} className="lead" />
          {page.blocks.map((b) => (
            <div key={b.heading} className="mt-8">
              <h2 className="font-heading text-2xl font-bold">{b.heading}</h2>
              <Paragraphs text={b.text} className="mt-3" />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
