import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/utils";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const now = new Date();
  const routes: [string, number][] = [["", 1], ["/services", 0.9], ["/get-a-quote", 0.9], ["/about", 0.8], ["/our-work", 0.8], ["/service-areas", 0.8], ["/booking", 0.7], ["/contact", 0.7], ["/privacy", 0.2], ["/terms", 0.2]];
  return routes.map(([path, priority]) => ({ url: `${base}${path}`, lastModified: now, changeFrequency: "monthly", priority }));
}
