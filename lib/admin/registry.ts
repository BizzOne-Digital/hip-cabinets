import "server-only";
import type { Model } from "mongoose";
import type { ZodTypeAny } from "zod";
import { TAGS, type CacheTag } from "@/lib/cache";
import { Service } from "@/models/Service";
import { GalleryProject } from "@/models/GalleryProject";
import { ProcessStep } from "@/models/ProcessStep";
import { Testimonial } from "@/models/Testimonial";
import { ServiceArea } from "@/models/ServiceArea";
import { FAQ } from "@/models/FAQ";
import { Page } from "@/models/Page";
import { QuoteRequest } from "@/models/QuoteRequest";
import { Booking } from "@/models/Booking";
import { ContactMessage } from "@/models/ContactMessage";
import * as S from "./schemas";

export type ResourceDef = {
  model: Model<any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  create?: ZodTypeAny;
  update: ZodTypeAny;
  tag?: CacheTag;
  search: string[];
  sort: Record<string, 1 | -1>;
  slugFrom?: string;
  private?: boolean;
  select?: string;
};

export const RESOURCES: Record<string, ResourceDef> = {
  services: { model: Service, create: S.serviceSchema, update: S.serviceSchema, tag: TAGS.services, search: ["title", "shortDescription"], sort: { order: 1, createdAt: 1 }, slugFrom: "title" },
  gallery: { model: GalleryProject, create: S.gallerySchema, update: S.gallerySchema, tag: TAGS.gallery, search: ["title", "description", "location"], sort: { order: 1, createdAt: -1 }, slugFrom: "title" },
  process: { model: ProcessStep, create: S.processSchema, update: S.processSchema, tag: TAGS.process, search: ["title", "description"], sort: { order: 1 }, slugFrom: "title" },
  testimonials: { model: Testimonial, create: S.testimonialSchema, update: S.testimonialSchema, tag: TAGS.testimonials, search: ["name", "quote"], sort: { order: 1, createdAt: -1 }, slugFrom: "name" },
  "service-areas": { model: ServiceArea, create: S.serviceAreaSchema, update: S.serviceAreaSchema, tag: TAGS.serviceAreas, search: ["name", "description"], sort: { order: 1, name: 1 }, slugFrom: "name" },
  faqs: { model: FAQ, create: S.faqSchema, update: S.faqSchema, tag: TAGS.faqs, search: ["question", "answer"], sort: { order: 1 }, slugFrom: "question" },
  pages: { model: Page, update: S.pageSchema, tag: TAGS.pages, search: ["navLabel", "bannerTitle"], sort: { navLabel: 1 } },
  seo: { model: Page, update: S.pageSeoSchema, tag: TAGS.pages, search: ["navLabel"], sort: { navLabel: 1 }, select: "slug navLabel seoTitle seoDescription ogImage updatedAt" },
  quotes: { model: QuoteRequest, update: S.quoteUpdateSchema, search: ["fullName", "email", "phone", "reference", "city"], sort: { createdAt: -1 }, private: true, select: "-ipHash -submissionKey" },
  bookings: { model: Booking, update: S.bookingUpdateSchema, search: ["fullName", "email", "phone", "reference", "location"], sort: { createdAt: -1 }, private: true, select: "-ipHash -submissionKey" },
  messages: { model: ContactMessage, update: S.messageUpdateSchema, search: ["name", "email", "subject", "reference"], sort: { createdAt: -1 }, private: true, select: "-ipHash -submissionKey" },
};

export function getResource(key: string) {
  return Object.prototype.hasOwnProperty.call(RESOURCES, key) ? RESOURCES[key] : null;
}
