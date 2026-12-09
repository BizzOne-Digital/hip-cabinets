import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import { connectDB, isDbConfigured } from "@/lib/db";
import { TAGS } from "@/lib/cache";
import { mergeDefaults, serialize } from "@/lib/utils";
import {
  defaultFaqs,
  defaultHomepage,
  defaultPages,
  defaultProcess,
  defaultServiceAreas,
  defaultServices,
  defaultSettings,
  defaultTestimonials,
} from "@/lib/content/defaults";
import type { FaqItem, GalleryItem, Homepage, PageContent, ProcessItem, ServiceAreaItem, ServiceItem, Settings, TestimonialItem } from "@/types/content";
import { WebsiteSettings } from "@/models/WebsiteSettings";
import { HomepageContent } from "@/models/HomepageContent";
import { Page } from "@/models/Page";
import { Service } from "@/models/Service";
import { GalleryProject } from "@/models/GalleryProject";
import { ProcessStep } from "@/models/ProcessStep";
import { Testimonial } from "@/models/Testimonial";
import { ServiceArea } from "@/models/ServiceArea";
import { FAQ } from "@/models/FAQ";

const REVALIDATE = 3600;

/** Runs a DB read; if the DB is unavailable the site still renders with default content. */
async function safe<T>(label: string, fallback: T, fn: () => Promise<T>): Promise<T> {
  if (!isDbConfigured()) return fallback;
  try {
    await connectDB();
    return await fn();
  } catch (err) {
    console.error(`[data] ${label} failed:`, (err as Error).message);
    return fallback;
  }
}

const listMap = <T>(docs: unknown[]): T[] =>
  serialize<Record<string, unknown>[]>(docs).map(({ _id, ...rest }) => ({ id: String(_id), ...rest }) as T);

const PUBLIC_LIST = { published: true };
const SORT = { order: 1 as const, createdAt: 1 as const };

const _getSettings = unstable_cache(
  () => safe<Settings>("settings", defaultSettings, async () => mergeDefaults(defaultSettings, await WebsiteSettings.findOne({ key: "main" }).lean())),
  ["settings-v1"],
  { tags: [TAGS.settings], revalidate: REVALIDATE }
);
export const getSettings = cache(_getSettings);

const _getHomepage = unstable_cache(
  () => safe<Homepage>("homepage", defaultHomepage, async () => mergeDefaults(defaultHomepage, await HomepageContent.findOne({ key: "main" }).lean())),
  ["homepage-v1"],
  { tags: [TAGS.homepage], revalidate: REVALIDATE }
);
export const getHomepage = cache(_getHomepage);

const _getPage = unstable_cache(
  async (slug: string) => {
    const fallback = defaultPages.find((p) => p.slug === slug) ?? null;
    return safe<PageContent | null>(`page:${slug}`, fallback, async () => {
      const doc = await Page.findOne({ slug }).lean();
      if (!doc) return fallback;
      return mergeDefaults((fallback ?? {}) as PageContent, doc);
    });
  },
  ["page-v1"],
  { tags: [TAGS.pages], revalidate: REVALIDATE }
);
export const getPage = cache(_getPage);

const _getServices = unstable_cache(
  () =>
    safe<ServiceItem[]>("services", defaultServices, async () => {
      const docs = await Service.find(PUBLIC_LIST).sort(SORT).lean();
      return listMap<ServiceItem>(docs);
    }),
  ["services-v1"],
  { tags: [TAGS.services], revalidate: REVALIDATE }
);
export const getServices = cache(_getServices);

const _getGallery = unstable_cache(
  () =>
    safe<GalleryItem[]>("gallery", [], async () => {
      const docs = await GalleryProject.find(PUBLIC_LIST).sort(SORT).lean();
      return listMap<GalleryItem>(docs);
    }),
  ["gallery-v1"],
  { tags: [TAGS.gallery], revalidate: REVALIDATE }
);
export const getGallery = cache(_getGallery);

const _getProcess = unstable_cache(
  () => safe<ProcessItem[]>("process", defaultProcess, async () => listMap<ProcessItem>(await ProcessStep.find(PUBLIC_LIST).sort(SORT).lean())),
  ["process-v1"],
  { tags: [TAGS.process], revalidate: REVALIDATE }
);
export const getProcess = cache(_getProcess);

const _getTestimonials = unstable_cache(
  () => safe<TestimonialItem[]>("testimonials", defaultTestimonials, async () => listMap<TestimonialItem>(await Testimonial.find(PUBLIC_LIST).sort(SORT).lean())),
  ["testimonials-v1"],
  { tags: [TAGS.testimonials], revalidate: REVALIDATE }
);
export const getTestimonials = cache(_getTestimonials);

const _getServiceAreas = unstable_cache(
  () =>
    safe<ServiceAreaItem[]>("service-areas", defaultServiceAreas.filter((a) => a.published), async () =>
      listMap<ServiceAreaItem>(await ServiceArea.find(PUBLIC_LIST).sort(SORT).lean())
    ),
  ["service-areas-v1"],
  { tags: [TAGS.serviceAreas], revalidate: REVALIDATE }
);
export const getServiceAreas = cache(_getServiceAreas);

const _getFaqs = unstable_cache(
  () => safe<FaqItem[]>("faqs", defaultFaqs, async () => listMap<FaqItem>(await FAQ.find(PUBLIC_LIST).sort(SORT).lean())),
  ["faqs-v1"],
  { tags: [TAGS.faqs], revalidate: REVALIDATE }
);
export const getFaqs = cache(_getFaqs);

export async function getFaqsFor(page: string) {
  const all = await getFaqs();
  return all.filter((f) => !f.pages?.length || f.pages.includes(page));
}
