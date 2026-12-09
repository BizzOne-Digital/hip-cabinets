import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { ServiceItem, Settings } from "@/types/content";
import { telHref } from "@/lib/utils";
import { Logo } from "./logo";
import { NAV_LINKS } from "./nav-links";
import { FacebookIcon, InstagramIcon } from "./social-icons";
import { BackToTop } from "./back-to-top";

export function Footer({ settings, services }: { settings: Settings; services: ServiceItem[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-navy text-white/80">
      <svg className="pointer-events-none absolute -right-40 -top-40 size-[520px] text-sky/10" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="14" />
      </svg>
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.2fr] lg:py-20">
        <div>
          <Link href="/" aria-label="HIP Cabinet Painting home">
            <Logo logoUrl={settings.logoUrl} showText={settings.showTextLockup} variant="light" />
          </Link>
          <p className="mt-5 font-heading text-lg font-bold text-sky">{settings.tagline}</p>
          <p className="mt-3 max-w-sm text-[15px] leading-relaxed">{settings.footerDescription}</p>
        </div>
        <div>
          <h2 className="font-heading text-base font-bold text-white">Quick Links</h2>
          <ul className="mt-5 space-y-2.5 text-[15px]">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="transition-colors hover:text-sky">{l.label}</Link>
              </li>
            ))}
            <li><Link href="/get-a-quote" className="transition-colors hover:text-sky">Get a Quote</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="font-heading text-base font-bold text-white">Our Services</h2>
          <ul className="mt-5 space-y-2.5 text-[15px]">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services#${s.slug}`} className="transition-colors hover:text-sky">{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-heading text-base font-bold text-white">Get in Touch</h2>
          <ul className="mt-5 space-y-4 text-[15px]">
            <li>
              <a href={telHref(settings.phone)} className="flex items-center gap-3 transition-colors hover:text-sky">
                <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-sky"><Phone className="size-5" aria-hidden="true" /></span>
                {settings.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${settings.email}`} className="flex items-center gap-3 break-all transition-colors hover:text-sky">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-sky"><Mail className="size-5" aria-hidden="true" /></span>
                {settings.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-white/10 text-sky"><MapPin className="size-5" aria-hidden="true" /></span>
              {settings.serviceAreaLabel}, Ontario
            </li>
          </ul>
          <div className="mt-6 flex gap-2">
            {settings.facebookUrl && (
              <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid size-11 place-items-center rounded-xl bg-white/10 transition-colors hover:bg-sky hover:text-navy">
                <FacebookIcon className="size-5" />
              </a>
            )}
            {settings.instagramUrl && (
              <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-11 place-items-center rounded-xl bg-white/10 transition-colors hover:bg-sky hover:text-navy">
                <InstagramIcon className="size-5" />
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-sm sm:flex-row">
          <p>&copy; {year} {settings.businessName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/privacy" className="hover:text-sky">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-sky">Terms of Service</Link>
            <BackToTop inline />
          </div>
        </div>
      </div>
    </footer>
  );
}
