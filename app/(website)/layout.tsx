import type { Metadata } from "next";
import { getServices, getSettings } from "@/lib/data/public";
import { TopBar } from "@/components/layout/top-bar";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { BackToTop } from "@/components/layout/back-to-top";
import { MotionProvider } from "@/components/ui/motion";
import { JsonLd } from "@/components/shared/json-ld";
import { localBusinessLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return s.faviconUrl ? { icons: { icon: s.faviconUrl } } : {};
}

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  return (
    <MotionProvider>
      <a href="#main" className="sr-only z-[100] rounded-xl bg-sky px-4 py-3 font-bold text-navy focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <TopBar settings={settings} />
      <Header logoUrl={settings.logoUrl} showText={settings.showTextLockup} phone={settings.phone} services={services.map((s) => ({ slug: s.slug, title: s.title }))} />
      <main id="main">{children}</main>
      <Footer settings={settings} services={services} />
      <BackToTop />
      <JsonLd data={localBusinessLd(settings)} />
    </MotionProvider>
  );
}
