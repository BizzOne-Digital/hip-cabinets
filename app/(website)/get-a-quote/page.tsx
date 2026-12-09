import Image from "next/image";
import { notFound } from "next/navigation";
import { BadgeCheck, Mail, Phone, ShieldCheck } from "lucide-react";
import { getPage, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/page-meta";
import { PageBanner } from "@/components/shared/page-banner";
import { Paragraphs } from "@/components/shared/paragraphs";
import { QuoteForm } from "@/components/forms/quote-form";
import { telHref } from "@/lib/utils";

export const generateMetadata = pageMetadata("get-a-quote", "Get a Quote");

/** Maps service page slugs to quote form options so "Request a Quote" pre-selects the right service. */
const SERVICE_FROM_SLUG: Record<string, string> = {
  "kitchen-cabinet-painting": "Kitchen Cabinet Painting",
  "bathroom-vanity-painting": "Bathroom Vanity Painting",
  "built-in-cabinet-refinishing": "Built-In Cabinet Refinishing",
  "hardware-removal-reinstallation": "Hardware Removal & Reinstallation",
  "cabinet-colour-updates": "Cabinet Colour Update",
};

export default async function QuotePage({ searchParams }: { searchParams: Promise<{ service?: string }> }) {
  const [page, settings, sp] = await Promise.all([getPage("get-a-quote"), getSettings(), searchParams]);
  if (!page || !page.published) notFound();
  const preselect = SERVICE_FROM_SLUG[sp.service ?? ""] ?? "";

  return (
    <>
      <PageBanner eyebrow={page.bannerEyebrow} title={page.bannerTitle} subtitle={page.bannerSubtitle} image={page.bannerImage} crumb="Get a Quote" />
      <section className="section-y pt-8 md:pt-12 lg:pt-12">
        <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <h2 className="h-section">{page.introHeading}</h2>
            <Paragraphs text={page.introText} className="lead mt-4" />
            <ul className="mt-7 space-y-3">
              {["Free, no-obligation quote", "Professional 4–6 day on-site spraying", "Renner premium Italian coatings", "Cost-effective alternative to replacement"].map((b) => (
                <li key={b} className="flex gap-3 font-medium text-navy">
                  <BadgeCheck className="mt-0.5 size-5 shrink-0 text-sky-600" aria-hidden="true" />
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex items-center gap-4 rounded-2xl bg-navy p-5 text-white">
              <ShieldCheck className="size-10 shrink-0 text-sky" aria-hidden="true" />
              <p>
                <strong className="font-heading text-lg">{settings.warrantyYears}-Year Warranty.</strong> <span className="text-white/80">Our workmanship is backed for years to come.</span>
              </p>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <a href={telHref(settings.phone)} className="flex items-center gap-3 rounded-2xl border border-line p-4 font-semibold text-navy hover:border-sky hover:bg-sky-100">
                <Phone className="size-5 text-sky-600" aria-hidden="true" />
                {settings.phone}
              </a>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 break-all rounded-2xl border border-line p-4 font-semibold text-navy hover:border-sky hover:bg-sky-100">
                <Mail className="size-5 shrink-0 text-sky-600" aria-hidden="true" />
                {settings.email}
              </a>
            </div>
            <div className="relative mt-8 hidden aspect-[5/4] overflow-hidden rounded-[24px] lg:block">
              <Image src="/images/about/quote-side.webp" alt="White kitchen cabinets and a navy island with marble countertop" fill sizes="35vw" className="object-cover" />
            </div>
          </div>
          <div className="rounded-[28px] border border-line bg-white p-6 shadow-lift sm:p-10 lg:self-start">
            <h2 className="font-heading text-2xl font-extrabold">Request Your Free Quote</h2>
            <p className="mb-6 mt-1">It takes about two minutes.</p>
            <QuoteForm defaultService={preselect} />
          </div>
        </div>
      </section>
    </>
  );
}
