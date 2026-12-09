import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";

export const TAGS = {
  settings: "website-settings",
  homepage: "homepage",
  pages: "pages",
  services: "services",
  gallery: "gallery",
  process: "process",
  testimonials: "testimonials",
  serviceAreas: "service-areas",
  faqs: "faqs",
} as const;

export type CacheTag = (typeof TAGS)[keyof typeof TAGS];

/** Invalidate shared public content after a successful admin mutation. */
export function invalidate(...tags: CacheTag[]) {
  for (const tag of tags) revalidateTag(tag);
  // Every public page renders settings/footer; refresh the whole public layout.
  revalidatePath("/", "layout");
}
