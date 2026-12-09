"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { CalendarDays, ChevronDown, Menu, Phone, X } from "lucide-react";
import { cn, telHref } from "@/lib/utils";
import { buttonClass } from "@/components/ui/button";
import { Logo } from "./logo";
import { NAV_LINKS } from "./nav-links";

type NavService = { slug: string; title: string };

export function Header({ logoUrl, showText, phone, services }: { logoUrl: string; showText: boolean; phone: string; services: NavService[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDropdown(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (open) menuButtonRef.current?.focus();
        setOpen(false);
        setDropdown(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!dropdown) return;
    const onClick = (e: MouseEvent) => {
      if (!dropdownRef.current?.contains(e.target as Node)) setDropdown(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [dropdown]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={cn("sticky top-0 z-50 bg-white transition-shadow duration-300", scrolled ? "shadow-[0_8px_30px_-12px_rgb(1_37_54/0.25)]" : "shadow-none")}>
      <div className="container-x relative flex h-[76px] items-center justify-between gap-6 lg:h-[92px]">
        <Link href="/" className="relative z-10 flex items-center" aria-label="HIP Cabinet Painting home">
          {/* Desktop badge overlaps the top bar like the reference design, shrinking once sticky. */}
          <span className="hidden lg:block">
            <Logo logoUrl={logoUrl} showText={showText} size="lg" badgeClassName={scrolled ? "!size-[76px]" : "-translate-y-[18px]"} />
          </span>
          <span className="lg:hidden">
            <Logo logoUrl={logoUrl} showText={showText} />
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-3">
            {NAV_LINKS.map((l) =>
              "dropdown" in l ? (
                <li key={l.href} ref={dropdownRef} className="relative" onMouseEnter={() => setDropdown(true)} onMouseLeave={() => setDropdown(false)}>
                  <div className="flex items-center">
                    <Link href={l.href} className={navClass(isActive(l.href))} aria-current={isActive(l.href) ? "page" : undefined}>
                      {l.label}
                    </Link>
                    <button type="button" aria-expanded={dropdown} aria-controls="services-menu" aria-label="Show services" onClick={() => setDropdown((v) => !v)} className="-ml-2 grid size-8 place-items-center rounded-lg text-navy hover:bg-sky-100">
                      <ChevronDown className={cn("size-4 transition-transform duration-200", dropdown && "rotate-180")} aria-hidden="true" />
                    </button>
                  </div>
                  <AnimatePresence>
                    {dropdown && (
                      <m.div id="services-menu" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.18 }} className="absolute left-1/2 top-full w-[300px] -translate-x-1/2 pt-3">
                        <ul className="rounded-2xl border border-line bg-white p-2 shadow-lift">
                          {services.map((s) => (
                            <li key={s.slug}>
                              <Link href={`/services#${s.slug}`} onClick={() => setDropdown(false)} className="block rounded-xl px-4 py-2.5 text-[15px] font-semibold text-navy transition-colors hover:bg-sky-100 focus-visible:bg-sky-100">
                                {s.title}
                              </Link>
                            </li>
                          ))}
                          <li className="mt-1 border-t border-line pt-1">
                            <Link href="/services" onClick={() => setDropdown(false)} className="block rounded-xl px-4 py-2.5 text-sm font-bold text-sky-600 hover:bg-sky-100">
                              View all services
                            </Link>
                          </li>
                        </ul>
                      </m.div>
                    )}
                  </AnimatePresence>
                </li>
              ) : (
                <li key={l.href}>
                  <Link href={l.href} className={navClass(isActive(l.href))} aria-current={isActive(l.href) ? "page" : undefined}>
                    {l.label}
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/get-a-quote" className={buttonClass("sky", "md", "hidden sm:inline-flex")}>
            <CalendarDays className="size-5" aria-hidden="true" />
            Get a Quote
          </Link>
          <a href={telHref(phone)} className="grid size-11 place-items-center rounded-xl bg-sky-100 text-navy sm:hidden" aria-label={`Call ${phone}`}>
            <Phone className="size-5" aria-hidden="true" />
          </a>
          <button ref={menuButtonRef} type="button" className="grid size-11 place-items-center rounded-xl bg-navy text-white lg:hidden" aria-label="Open menu" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(true)}>
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <m.div className="fixed inset-0 z-[60] bg-navy/60 backdrop-blur-[2px] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} aria-hidden="true" />
            <m.div
              id="mobile-nav"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 right-0 z-[70] flex w-[86%] max-w-sm flex-col bg-navy text-white lg:hidden"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <Logo logoUrl={logoUrl} showText={showText} variant="light" />
                <button type="button" autoFocus className="grid size-11 place-items-center rounded-xl bg-white/10" aria-label="Close menu" onClick={() => setOpen(false)}>
                  <X className="size-6" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
                <ul className="space-y-1">
                  {NAV_LINKS.map((l) => (
                    <li key={l.href}>
                      <div className="flex items-center">
                        <Link href={l.href} onClick={() => setOpen(false)} className={cn("flex-1 rounded-xl px-4 py-3.5 font-heading text-lg font-bold", isActive(l.href) ? "bg-white/10 text-sky" : "hover:bg-white/5")}>
                          {l.label}
                        </Link>
                        {"dropdown" in l && (
                          <button type="button" className="grid size-12 place-items-center rounded-xl hover:bg-white/5" aria-label="Show services" aria-expanded={mobileServices} onClick={() => setMobileServices((v) => !v)}>
                            <ChevronDown className={cn("size-5 transition-transform", mobileServices && "rotate-180")} aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      {"dropdown" in l && mobileServices && (
                        <ul className="mb-2 ml-4 border-l border-white/15 pl-2">
                          {services.map((s) => (
                            <li key={s.slug}>
                              <Link href={`/services#${s.slug}`} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 text-[15px] text-white/80 hover:text-sky">
                                {s.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="space-y-3 border-t border-white/10 p-5">
                <Link href="/get-a-quote" onClick={() => setOpen(false)} className={buttonClass("sky", "lg", "w-full")}>
                  <CalendarDays className="size-5" aria-hidden="true" /> Get a Free Quote
                </Link>
                <a href={telHref(phone)} className={buttonClass("outline-light", "lg", "w-full")}>
                  <Phone className="size-5" aria-hidden="true" /> {phone}
                </a>
              </div>
            </m.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

function navClass(active: boolean) {
  return cn(
    "relative block px-3 py-2 font-heading text-[15px] font-semibold text-navy transition-colors hover:text-sky-600 xl:text-base",
    "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-[3px] after:origin-left after:rounded-full after:bg-sky after:transition-transform after:duration-300",
    active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
  );
}
