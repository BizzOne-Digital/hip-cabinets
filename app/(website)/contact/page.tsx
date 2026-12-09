import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { getPage, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/page-meta";
import { PageBanner } from "@/components/shared/page-banner";
import { Paragraphs } from "@/components/shared/paragraphs";
import { ContactForm } from "@/components/forms/contact-form";
import { ServiceAreaMap } from "@/components/shared/service-area-map";
import { CtaBand } from "@/components/shared/cta-band";
import { FacebookIcon, InstagramIcon } from "@/components/layout/social-icons";
import { telHref } from "@/lib/utils";

export const revalidate = 3600;
export const generateMetadata = pageMetadata("contact", "Contact");

export default async function ContactPage() {
  const [page, s] = await Promise.all([getPage("contact"), getSettings()]);
  if (!page || !page.published) notFound();
  const cards = [
    { icon: Phone, label: "Call us", value: s.phone, href: telHref(s.phone) },
    { icon: Mail, label: "Email us", value: s.email, href: `mailto:${s.email}` },
    { icon: MapPin, label: "Service area", value: `${s.serviceAreaLabel}, Ontario`, href: "/service-areas" },
  ];
  return (
    <>
      <PageBanner eyebrow={page.bannerEyebrow} title={page.bannerTitle} subtitle={page.bannerSubtitle} image={page.bannerImage} crumb="Contact" />
      <section className="pt-8 md:pt-12">
        <div className="container-x grid gap-5 md:grid-cols-3">
          {cards.map(({ icon: I, label, value, href }) => (
            <a key={label} href={href} className="group flex min-w-0 items-center gap-4 rounded-[22px] border border-line bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-lift">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-navy text-sky transition-colors group-hover:bg-sky group-hover:text-navy">
                <I className="size-6" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm">{label}</span>
                <span className="block break-all font-heading text-lg font-bold text-navy">{value}</span>
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="section-y">
        <div className="container-x grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="rounded-[28px] border border-line bg-white p-6 shadow-lift sm:p-10">
            <h2 className="font-heading text-3xl font-extrabold">{page.introHeading}</h2>
            <Paragraphs text={page.introText} className="mb-7 mt-2" />
            <ContactForm />
          </div>
          <div>
            <h2 className="font-heading text-2xl font-extrabold">Where We Work</h2>
            <p className="mb-5 mt-2">We provide on-site cabinet painting throughout Simcoe County. We come to you.</p>
            <ServiceAreaMap />
            <div className="mt-8 rounded-[22px] bg-navy p-6 text-white">
              <h3 className="font-heading text-lg font-bold text-white">Follow our latest projects</h3>
              <div className="mt-4 flex flex-wrap gap-3">
                {s.facebookUrl && (
                  <a href={s.facebookUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 font-semibold hover:bg-sky hover:text-navy">
                    <FacebookIcon className="size-5" /> Facebook
                  </a>
                )}
                {s.instagramUrl && (
                  <a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 font-semibold hover:bg-sky hover:text-navy">
                    <InstagramIcon className="size-5" /> Instagram
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className="pb-20">
        <CtaBand heading="Prefer a Detailed Quote?" text="Share your cabinet details and we will prepare a free, no-obligation quote." buttonLabel="Get a Free Quote" buttonHref="/get-a-quote" image="/images/misc/navy-cabinets.webp" />
      </div>
    </>
  );
}
