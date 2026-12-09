import type { Metadata } from "next";
import { getPage } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo";

export function pageMetadata(slug: string, fallbackTitle: string) {
  return async function generateMetadata(): Promise<Metadata> {
    const p = await getPage(slug);
    return buildMetadata({
      title: p?.seoTitle || `${fallbackTitle} | HIP Cabinet Painting`,
      description: p?.seoDescription || p?.bannerSubtitle || "HIP Cabinet Painting, Simcoe County.",
      path: `/${slug}`,
      image: p?.ogImage,
    });
  };
}
