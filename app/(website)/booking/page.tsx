import { notFound } from "next/navigation";
import { CalendarClock, ClipboardCheck, PhoneCall } from "lucide-react";
import { getPage, getSettings } from "@/lib/data/public";
import { pageMetadata } from "@/lib/page-meta";
import { PageBanner } from "@/components/shared/page-banner";
import { Paragraphs } from "@/components/shared/paragraphs";
import { BookingForm } from "@/components/forms/booking-form";
import { formatTime } from "@/lib/booking";

export const generateMetadata = pageMetadata("booking", "Booking");

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STEPS = [
  { icon: CalendarClock, title: "Request a time", text: "Choose your preferred date and time below." },
  { icon: PhoneCall, title: "We confirm", text: "We contact you to confirm or suggest an alternative." },
  { icon: ClipboardCheck, title: "Assessment", text: "We review your cabinets and discuss your options." },
];

export default async function BookingPage() {
  const [page, settings] = await Promise.all([getPage("booking"), getSettings()]);
  if (!page || !page.published) notFound();
  return (
    <>
      <PageBanner eyebrow={page.bannerEyebrow} title={page.bannerTitle} subtitle={page.bannerSubtitle} image={page.bannerImage} crumb="Booking" />
      <section className="section-y pt-8 md:pt-12 lg:pt-12">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <h2 className="h-section">{page.introHeading}</h2>
            <Paragraphs text={page.introText} className="lead mt-4" />
            <ol className="mt-8 space-y-4">
              {STEPS.map(({ icon: I, title, text }, i) => (
                <li key={title} className="flex gap-4 rounded-2xl border border-line bg-white p-5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-navy text-sky">
                    <I className="size-6" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-heading font-bold text-navy">
                      {i + 1}. {title}
                    </span>
                    <span className="text-[15px]">{text}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-8 rounded-2xl bg-mist p-5">
              <h3 className="font-heading font-bold">Appointment hours</h3>
              <ul className="mt-3 grid gap-x-6 gap-y-1 text-[15px] sm:grid-cols-2">
                {settings.booking.hours.map((h, i) => (
                  <li key={i} className="flex justify-between gap-2">
                    <span className="font-semibold text-navy">{DAYS[i]}</span>
                    <span>{h.open ? `${formatTime(h.start)}–${formatTime(h.end)}` : "Closed"}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="rounded-[28px] border border-line bg-white p-6 shadow-lift sm:p-10 lg:self-start">
            <h2 className="font-heading text-2xl font-extrabold">Request an Appointment</h2>
            <p className="mb-6 mt-1">No payment required. Requests are confirmed by our team.</p>
            <BookingForm settings={settings.booking} />
          </div>
        </div>
      </section>
    </>
  );
}
