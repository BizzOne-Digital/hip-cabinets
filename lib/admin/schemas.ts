import { z } from "zod";
import { GALLERY_CATEGORIES } from "@/models/GalleryProject";

/** Image fields accept static assets shipped with the app or MongoDB uploads only. */
export const imageField = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^\/images\/[\w\-/.]+$/.test(v) || /^\/api\/uploads\/[a-z]+\/[a-z0-9][a-z0-9-]+\.(jpg|png|webp|gif)$/.test(v), "Invalid image path");

const text = (max: number) => z.string().trim().max(max).default("");
const req = (max: number, label: string) => z.string().trim().min(1, `${label} is required`).max(max);
const slug = z.string().trim().toLowerCase().max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug may contain lowercase letters, numbers and hyphens").optional().or(z.literal(""));
const order = z.coerce.number().int().min(0).max(10000).default(0);
const bool = (d: boolean) => z.boolean().default(d);
const url = z.string().trim().max(300).refine((v) => v === "" || /^https?:\/\//.test(v), "Must start with http:// or https://").default("");
const href = z.string().trim().max(200).refine((v) => v === "" || /^(\/|https?:\/\/|tel:|mailto:|#)/.test(v), "Must be a path like /contact or a full URL").default("");
const strList = (max: number, item = 200) => z.array(z.string().trim().max(item)).max(max).default([]).transform((a) => a.filter(Boolean));

export const serviceSchema = z.object({
  title: req(120, "Title"),
  slug,
  shortDescription: text(300),
  description: text(4000),
  benefits: strList(12),
  processNote: text(600),
  icon: text(40),
  image: imageField.default(""),
  imageAlt: text(200),
  featured: bool(false),
  published: bool(true),
  order,
});

export const gallerySchema = z.object({
  title: req(140, "Title"),
  slug,
  description: text(2000),
  location: text(100),
  categories: z.array(z.enum(GALLERY_CATEGORIES)).default([]),
  image: imageField.refine((v) => v !== "", "A main image is required"),
  imageAlt: text(200),
  beforeImage: imageField.default(""),
  afterImage: imageField.default(""),
  featured: bool(false),
  published: bool(true),
  order,
});

export const processSchema = z.object({ title: req(120, "Title"), slug, description: text(600), icon: text(40), published: bool(true), order });

export const testimonialSchema = z.object({
  name: req(100, "Name"),
  slug,
  location: text(100),
  quote: req(2000, "Quote"),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  showRating: bool(false),
  published: bool(true),
  order,
});

export const serviceAreaSchema = z.object({ name: req(100, "Name"), slug, description: text(1500), confirmed: bool(false), published: bool(false), order });

export const faqSchema = z.object({ question: req(240, "Question"), slug, answer: req(3000, "Answer"), pages: strList(10, 40), published: bool(true), order });

export const pageSchema = z.object({
  navLabel: req(60, "Navigation label"),
  bannerEyebrow: text(80),
  bannerTitle: req(160, "Banner title"),
  bannerSubtitle: text(300),
  bannerImage: imageField.default(""),
  introHeading: text(160),
  introText: text(6000),
  blocks: z.array(z.object({ heading: text(160), text: text(3000) })).max(20).default([]),
  published: bool(true),
  seoTitle: text(120),
  seoDescription: text(320),
  ogImage: imageField.default(""),
});

export const pageSeoSchema = pageSchema.pick({ seoTitle: true, seoDescription: true, ogImage: true });

export const quoteUpdateSchema = z.object({ status: z.enum(["New", "Contacted", "Quoted", "Accepted", "Declined", "Completed"]).optional(), adminNotes: text(4000).optional() });
export const messageUpdateSchema = z.object({ status: z.enum(["Unread", "Read", "Replied", "Archived"]).optional(), adminNotes: text(4000).optional() });
export const bookingUpdateSchema = z.object({
  status: z.enum(["Pending", "Confirmed", "Rescheduled", "Cancelled", "Completed"]).optional(),
  adminNotes: text(4000).optional(),
  confirmedDate: z.string().regex(/^$|^\d{4}-\d{2}-\d{2}$/).optional(),
  confirmedTime: z.string().regex(/^$|^\d{2}:\d{2}$/).optional(),
  notifyCustomer: z.boolean().optional(),
});

const hhmm = z.string().regex(/^\d{2}:\d{2}$/);
export const settingsSchema = z.object({
  businessName: req(100, "Business name"),
  tagline: text(140),
  ownerName: text(100),
  yearsExperience: z.coerce.number().int().min(0).max(200),
  warrantyYears: z.coerce.number().int().min(0).max(100),
  phone: req(30, "Phone"),
  email: z.string().trim().email("Enter a valid email"),
  serviceAreaLabel: text(100),
  facebookUrl: url,
  instagramUrl: url,
  logoUrl: imageField.default(""),
  faviconUrl: imageField.default(""),
  footerDescription: text(600),
  showTextLockup: bool(true),
  booking: z.object({
    hours: z.array(z.object({ open: z.boolean(), start: hhmm, end: hhmm })).length(7),
    slotMinutes: z.coerce.number().int().min(15).max(480),
    minNoticeDays: z.coerce.number().int().min(0).max(60),
    maxAdvanceDays: z.coerce.number().int().min(1).max(365),
    unavailableDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).max(400).default([]),
    note: text(400),
  }),
});

const heroSchema = z.object({
  eyebrow: text(100), titleLine1: text(80), titleLine2: text(80), description: text(400),
  primaryLabel: text(40), primaryHref: href, secondaryLabel: text(40), secondaryHref: href,
  image: imageField, mobileImage: imageField, imageAlt: text(200),
});
export const homepageSchema = z.object({
  hero: heroSchema,
  benefits: z.array(z.object({ icon: text(40), title: text(60), text: text(120) })).max(6),
  about: z.object({ heading: text(100), text: text(1500), buttonLabel: text(40), buttonHref: href, beforeImage: imageField, afterImage: imageField, comparisonIllustrative: z.boolean(), servicesHeading: text(80) }),
  ctaBanner: z.object({ heading: text(120), text: text(300), buttonLabel: text(40), buttonHref: href, image: imageField }),
  featured: z.object({ eyebrow: text(60), heading: text(120), text: text(400) }),
  gallery: z.object({ eyebrow: text(60), heading: text(120), text: text(400) }),
  why: z.object({ eyebrow: text(60), heading: text(120), text: text(400), image: imageField, features: strList(12, 120) }),
  process: z.object({ eyebrow: text(60), heading: text(120), text: text(400) }),
  testimonials: z.object({ eyebrow: text(60), heading: text(120) }),
  serviceArea: z.object({ eyebrow: text(60), heading: text(120), text: text(800), buttonLabel: text(40) }),
  faq: z.object({ eyebrow: text(60), heading: text(120) }),
  finalCta: z.object({ heading: text(140), text: text(300), image: imageField, primaryLabel: text(40), primaryHref: href, secondaryLabel: text(40) }),
  sections: z.array(z.object({ key: z.string().max(40), visible: z.boolean() })).max(20),
  seoTitle: text(120),
  seoDescription: text(320),
  ogImage: imageField.default(""),
});
