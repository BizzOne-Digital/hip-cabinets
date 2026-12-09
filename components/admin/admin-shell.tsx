"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarCheck, ChevronsLeft, ClipboardList, ExternalLink, FileText, HelpCircle, Home, Images, LayoutDashboard, ListOrdered, LogOut, MapPin,
  Menu, MessageSquareQuote, MessagesSquare, Search, Settings, SprayCan, X, ImagePlus,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const NAV = [
  { group: "Overview", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
  { group: "Inbox", items: [
    { href: "/admin/quotes", label: "Quote Requests", icon: ClipboardList },
    { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
    { href: "/admin/messages", label: "Messages", icon: MessagesSquare },
  ] },
  { group: "Content", items: [
    { href: "/admin/homepage", label: "Homepage", icon: Home },
    { href: "/admin/pages", label: "Pages", icon: FileText },
    { href: "/admin/services", label: "Services", icon: SprayCan },
    { href: "/admin/gallery", label: "Gallery", icon: Images },
    { href: "/admin/process", label: "Process Steps", icon: ListOrdered },
    { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
    { href: "/admin/service-areas", label: "Service Areas", icon: MapPin },
    { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
    { href: "/admin/media", label: "Media Library", icon: ImagePlus },
  ] },
  { group: "Configuration", items: [
    { href: "/admin/seo", label: "SEO", icon: Search },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ] },
];

export function AdminShell({ admin, children }: { admin: { name: string; email: string }; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);

  useEffect(() => setMobile(false), [pathname]);
  useEffect(() => {
    setCollapsed(localStorage.getItem("hip-admin-collapsed") === "1");
  }, []);

  const logout = async () => {
    const res = await fetch("/api/auth/logout", { method: "POST" });
    if (res.ok) {
      toast.success("Signed out.");
      router.replace("/admin/login");
      router.refresh();
    }
  };

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-16 items-center gap-3 border-b border-white/10 px-4", collapsed && "lg:justify-center lg:px-0")}>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border-2 border-sky bg-navy-700 font-heading text-sm font-extrabold text-white">HIP</span>
        <span className={cn("font-heading text-sm font-bold leading-tight text-white", collapsed && "lg:hidden")}>
          HIP Cabinet Painting
          <span className="block text-xs font-semibold text-sky">Admin</span>
        </span>
      </div>
      <nav aria-label="Admin" className="flex-1 space-y-5 overflow-y-auto px-3 py-5">
        {NAV.map((g) => (
          <div key={g.group}>
            <p className={cn("mb-2 px-3 text-[11px] font-bold uppercase tracking-widest text-white/40", collapsed && "lg:hidden")}>{g.group}</p>
            <ul className="space-y-1">
              {g.items.map(({ href, label, icon: I }) => (
                <li key={href}>
                  <Link href={href} title={collapsed ? label : undefined} aria-current={isActive(href) ? "page" : undefined} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors", isActive(href) ? "bg-sky text-navy" : "text-white/80 hover:bg-white/10 hover:text-white", collapsed && "lg:justify-center lg:px-0")}>
                    <I className="size-5 shrink-0" aria-hidden="true" />
                    <span className={cn(collapsed && "lg:sr-only")}>{label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link href="/" target="_blank" className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/10", collapsed && "lg:justify-center lg:px-0")}>
          <ExternalLink className="size-5" aria-hidden="true" /> <span className={cn(collapsed && "lg:sr-only")}>View website</span>
        </Link>
        <button type="button" onClick={logout} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/10", collapsed && "lg:justify-center lg:px-0")}>
          <LogOut className="size-5" aria-hidden="true" /> <span className={cn(collapsed && "lg:sr-only")}>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-mist">
      <aside className={cn("fixed inset-y-0 left-0 z-40 hidden bg-navy transition-[width] duration-300 lg:block", collapsed ? "w-[76px]" : "w-64")}>{sidebar}</aside>
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/60" onClick={() => setMobile(false)} aria-hidden="true" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-navy" role="dialog" aria-modal="true" aria-label="Admin menu">
            <button type="button" onClick={() => setMobile(false)} aria-label="Close menu" className="absolute right-3 top-3 grid size-10 place-items-center rounded-lg text-white hover:bg-white/10"><X className="size-5" /></button>
            {sidebar}
          </aside>
        </div>
      )}
      <div className={cn("transition-[padding] duration-300", collapsed ? "lg:pl-[76px]" : "lg:pl-64")}>
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white px-4 sm:px-6">
          <button type="button" onClick={() => setMobile(true)} aria-label="Open menu" className="grid size-10 place-items-center rounded-lg text-navy hover:bg-mist lg:hidden"><Menu className="size-5" /></button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => { localStorage.setItem("hip-admin-collapsed", c ? "0" : "1"); return !c; })}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden size-10 place-items-center rounded-lg text-navy hover:bg-mist lg:grid"
          >
            <ChevronsLeft className={cn("size-5 transition-transform", collapsed && "rotate-180")} />
          </button>
          <div className="ml-auto text-right text-sm">
            <p className="font-semibold text-navy">{admin.name}</p>
            <p className="text-xs">{admin.email}</p>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export function AdminHeading({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-heading text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-3xl text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}
