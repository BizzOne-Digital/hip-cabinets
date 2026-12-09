import type { Metadata } from "next";
import type { Settings } from "@/types/content";
import { siteUrl } from "@/lib/utils";

const DEFAULT_OG = "/images/misc/og-image.jpg";

export function buildMetadata(opts: { title: string; description: string; path: string; image?: string; noindex?: boolean }): Metadata {
  const image = opts.image || DEFAULT_OG;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    robots: opts.noindex ? { index: false, follow: true } : undefined,
    openGraph: { type: "website", locale: "en_CA", url: opts.path, siteName: "HIP Cabinet Painting", title: opts.title, description: opts.description, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image] },
  };
}

/** LocalBusiness data built only from confirmed, admin-editable details. No ratings, no address. */
export function localBusinessLd(s: Settings) {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "HousePainter",
    "@id": `${url}/#business`,
    name: s.businessName,
    slogan: s.tagline,
    description: s.footerDescription,
    url,
    telephone: s.phone,
    email: s.email,
    image: `${url}${DEFAULT_OG}`,
    ...(s.logoUrl ? { logo: `${url}${s.logoUrl}` } : {}),
    founder: s.ownerName ? { "@type": "Person", name: s.ownerName } : undefined,
    areaServed: { "@type": "AdministrativeArea", name: "Simcoe County, Ontario, Canada" },
    sameAs: [s.facebookUrl, s.instagramUrl].filter(Boolean),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  const url = siteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${url}${it.path}` })),
  };
}
