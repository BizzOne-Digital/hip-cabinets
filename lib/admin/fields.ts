import { ICON_NAMES } from "@/components/ui/icon";
import { GALLERY_CATEGORY_LABELS, HOME_SECTION_LABELS } from "@/lib/content/defaults";

/** Declarative admin form fields (client-safe). `name` supports dot paths, e.g. "hero.image". */
export type Field =
  | { type: "text" | "url" | "email"; name: string; label: string; placeholder?: string; help?: string; required?: boolean; wide?: boolean }
  | { type: "textarea"; name: string; label: string; rows?: number; help?: string; required?: boolean; wide?: boolean }
  | { type: "number"; name: string; label: string; help?: string; min?: number; max?: number }
  | { type: "boolean"; name: string; label: string; help?: string }
  | { type: "select"; name: string; label: string; options: { value: string; label: string }[]; help?: string }
  | { type: "checkboxes"; name: string; label: string; options: { value: string; label: string }[]; help?: string; wide?: boolean }
  | { type: "list"; name: string; label: string; help?: string; placeholder?: string; wide?: boolean }
  | { type: "image"; name: string; label: string; folder: "gallery" | "pages" | "misc" | "products"; aspect?: string }
  | { type: "objects"; name: string; label: string; itemLabel: string; fields: Field[]; wide?: boolean; max?: number }
  | { type: "sections"; name: string; label: string; labels: Record<string, string>; wide?: true }
  | { type: "heading"; name: string; label: string; help?: string }
  | { type: "hours"; name: string; label: string; wide?: true };

export type FieldGroup = { title: string; description?: string; fields: Field[] };

const iconOptions = ICON_NAMES.map((n) => ({ value: n, label: n }));
const publish: Field = { type: "boolean", name: "published", label: "Published (visible on website)" };
const order: Field = { type: "number", name: "order", label: "Display order", help: "Lower numbers appear first", min: 0 };

export type ResourceUi = {
  title: string;
  singular: string;
  description: string;
  fields: Field[];
  columns: { key: string; label: string; kind?: "image" | "bool" | "list" }[];
  canCreate: boolean;
  canDelete: boolean;
  defaults: Record<string, unknown>;
};

export const RESOURCE_UI: Record<string, ResourceUi> = {
  services: {
    title: "Services",
    singular: "Service",
    description: "Services shown on the homepage, Services page, navigation and footer. Only add services the business has confirmed it offers.",
    canCreate: true,
    canDelete: true,
    columns: [{ key: "image", label: "", kind: "image" }, { key: "title", label: "Title" }, { key: "featured", label: "Featured", kind: "bool" }, { key: "published", label: "Published", kind: "bool" }, { key: "order", label: "Order" }],
    defaults: { title: "", slug: "", shortDescription: "", description: "", benefits: [], processNote: "", icon: "paintbrush", image: "", imageAlt: "", featured: false, published: true, order: 10 },
    fields: [
      { type: "text", name: "title", label: "Title", required: true },
      { type: "text", name: "slug", label: "URL anchor (slug)", help: "Leave blank to generate from the title" },
      { type: "textarea", name: "shortDescription", label: "Short description (cards)", rows: 3, wide: true },
      { type: "textarea", name: "description", label: "Full description (Services page)", rows: 5, wide: true },
      { type: "list", name: "benefits", label: "Key benefits", placeholder: "Add a benefit", wide: true },
      { type: "textarea", name: "processNote", label: "Process note", rows: 2, wide: true },
      { type: "select", name: "icon", label: "Icon", options: iconOptions },
      { type: "image", name: "image", label: "Service photo", folder: "pages" },
      { type: "text", name: "imageAlt", label: "Image description (alt text)", wide: true },
      { type: "boolean", name: "featured", label: "Feature on homepage (max 3 shown)" },
      publish,
      order,
    ],
  },
  gallery: {
    title: "Gallery Projects",
    singular: "Project",
    description: "Completed client projects only. Do not upload stock or AI-generated images as client work.",
    canCreate: true,
    canDelete: true,
    columns: [{ key: "image", label: "", kind: "image" }, { key: "title", label: "Title" }, { key: "categories", label: "Categories", kind: "list" }, { key: "featured", label: "Featured", kind: "bool" }, { key: "published", label: "Published", kind: "bool" }, { key: "order", label: "Order" }],
    defaults: { title: "", slug: "", description: "", location: "", categories: [], image: "", imageAlt: "", beforeImage: "", afterImage: "", featured: false, published: true, order: 10 },
    fields: [
      { type: "text", name: "title", label: "Project title", required: true },
      { type: "text", name: "location", label: "Location (optional)", placeholder: "e.g. Barrie" },
      { type: "textarea", name: "description", label: "Description", rows: 3, wide: true },
      { type: "checkboxes", name: "categories", label: "Categories", options: Object.entries(GALLERY_CATEGORY_LABELS).map(([value, label]) => ({ value, label })), wide: true },
      { type: "image", name: "image", label: "Main photo (required)", folder: "gallery" },
      { type: "text", name: "imageAlt", label: "Main photo description (alt text)" },
      { type: "image", name: "beforeImage", label: "Before photo (optional)", folder: "gallery" },
      { type: "image", name: "afterImage", label: "After photo (optional)", folder: "gallery" },
      { type: "boolean", name: "featured", label: "Feature on homepage" },
      publish,
      order,
    ],
  },
  process: {
    title: "Process Steps",
    singular: "Step",
    description: "The numbered cabinet painting process shown on the homepage, About and Services pages.",
    canCreate: true,
    canDelete: true,
    columns: [{ key: "order", label: "#" }, { key: "title", label: "Title" }, { key: "icon", label: "Icon" }, { key: "published", label: "Published", kind: "bool" }],
    defaults: { title: "", description: "", icon: "check", published: true, order: 11 },
    fields: [{ type: "text", name: "title", label: "Title", required: true }, { type: "select", name: "icon", label: "Icon", options: iconOptions }, { type: "textarea", name: "description", label: "Description", rows: 3, wide: true }, publish, order],
  },
  testimonials: {
    title: "Testimonials",
    singular: "Testimonial",
    description: "Genuine customer reviews only. Never add invented reviews or ratings.",
    canCreate: true,
    canDelete: true,
    columns: [{ key: "name", label: "Customer" }, { key: "quote", label: "Quote" }, { key: "published", label: "Published", kind: "bool" }, { key: "order", label: "Order" }],
    defaults: { name: "", location: "", quote: "", rating: 5, showRating: false, published: true, order: 10 },
    fields: [
      { type: "text", name: "name", label: "Customer name", required: true },
      { type: "text", name: "location", label: "Location (optional)" },
      { type: "textarea", name: "quote", label: "Review text", rows: 6, wide: true, required: true },
      { type: "number", name: "rating", label: "Star rating given by the customer", min: 1, max: 5 },
      { type: "boolean", name: "showRating", label: "Show stars (only if the customer actually gave this rating)" },
      publish,
      order,
    ],
  },
  "service-areas": {
    title: "Service Areas",
    singular: "Service Area",
    description: "Only publish communities the owner has confirmed. Write a unique description for each.",
    canCreate: true,
    canDelete: true,
    columns: [{ key: "name", label: "Name" }, { key: "confirmed", label: "Confirmed", kind: "bool" }, { key: "published", label: "Published", kind: "bool" }, { key: "order", label: "Order" }],
    defaults: { name: "", description: "", confirmed: false, published: false, order: 10 },
    fields: [
      { type: "text", name: "name", label: "Community name", required: true },
      { type: "textarea", name: "description", label: "Description", rows: 4, wide: true },
      { type: "boolean", name: "confirmed", label: "Coverage confirmed by owner" },
      publish,
      order,
    ],
  },
  faqs: {
    title: "FAQs",
    singular: "FAQ",
    description: "Questions shown in FAQ accordions. Choose which pages each question appears on.",
    canCreate: true,
    canDelete: true,
    columns: [{ key: "question", label: "Question" }, { key: "pages", label: "Pages", kind: "list" }, { key: "published", label: "Published", kind: "bool" }, { key: "order", label: "Order" }],
    defaults: { question: "", answer: "", pages: ["home", "services"], published: true, order: 10 },
    fields: [
      { type: "text", name: "question", label: "Question", required: true, wide: true },
      { type: "textarea", name: "answer", label: "Answer", rows: 5, wide: true, required: true },
      { type: "checkboxes", name: "pages", label: "Show on", options: [{ value: "home", label: "Homepage" }, { value: "services", label: "Services" }, { value: "service-areas", label: "Service Areas" }], wide: true },
      publish,
      order,
    ],
  },
  pages: {
    title: "Pages",
    singular: "Page",
    description: "Banner and introduction content for each inner page.",
    canCreate: false,
    canDelete: false,
    columns: [{ key: "bannerImage", label: "", kind: "image" }, { key: "navLabel", label: "Page" }, { key: "bannerTitle", label: "Banner title" }, { key: "published", label: "Published", kind: "bool" }],
    defaults: {},
    fields: [
      { type: "text", name: "navLabel", label: "Page name", required: true },
      { type: "text", name: "bannerEyebrow", label: "Banner label" },
      { type: "text", name: "bannerTitle", label: "Banner title", required: true, wide: true },
      { type: "textarea", name: "bannerSubtitle", label: "Banner subtitle", rows: 2, wide: true },
      { type: "image", name: "bannerImage", label: "Banner image (2400 x 900 recommended)", folder: "pages", aspect: "aspect-[8/3]" },
      { type: "text", name: "introHeading", label: "Intro heading" },
      { type: "textarea", name: "introText", label: "Intro text (blank line = new paragraph)", rows: 6, wide: true },
      { type: "objects", name: "blocks", label: "Content blocks (values / policy sections)", itemLabel: "Block", fields: [{ type: "text", name: "heading", label: "Heading" }, { type: "textarea", name: "text", label: "Text", rows: 3 }], wide: true, max: 20 },
      publish,
    ],
  },
  seo: {
    title: "SEO",
    singular: "Page SEO",
    description: "Search titles, descriptions and social sharing images for each page. Homepage SEO is edited under Homepage.",
    canCreate: false,
    canDelete: false,
    columns: [{ key: "navLabel", label: "Page" }, { key: "seoTitle", label: "SEO title" }, { key: "seoDescription", label: "Meta description" }],
    defaults: {},
    fields: [
      { type: "text", name: "seoTitle", label: "SEO title (50–60 characters)", wide: true },
      { type: "textarea", name: "seoDescription", label: "Meta description (140–160 characters)", rows: 3, wide: true },
      { type: "image", name: "ogImage", label: "Social sharing image (1200 x 630)", folder: "pages", aspect: "aspect-[1200/630]" },
    ],
  },
};

const hrefHelp = "A page path like /get-a-quote";

export const HOMEPAGE_GROUPS: FieldGroup[] = [
  {
    title: "Hero",
    fields: [
      { type: "text", name: "hero.eyebrow", label: "Small label", wide: true },
      { type: "text", name: "hero.titleLine1", label: "Heading line 1 (white)" },
      { type: "text", name: "hero.titleLine2", label: "Heading line 2 (baby blue)" },
      { type: "textarea", name: "hero.description", label: "Description", rows: 3, wide: true },
      { type: "text", name: "hero.primaryLabel", label: "Primary button label" },
      { type: "text", name: "hero.primaryHref", label: "Primary button link", help: hrefHelp },
      { type: "text", name: "hero.secondaryLabel", label: "Secondary button label" },
      { type: "text", name: "hero.secondaryHref", label: "Secondary button link", help: hrefHelp },
      { type: "image", name: "hero.image", label: "Desktop hero image (2400 x 1200)", folder: "pages", aspect: "aspect-[2/1]" },
      { type: "image", name: "hero.mobileImage", label: "Mobile hero image (1080 x 1600)", folder: "pages", aspect: "aspect-[3/4]" },
      { type: "text", name: "hero.imageAlt", label: "Hero image description (alt text)", wide: true },
    ],
  },
  { title: "Trust & Benefits Strip", fields: [{ type: "objects", name: "benefits", label: "Benefits", itemLabel: "Benefit", max: 6, wide: true, fields: [{ type: "select", name: "icon", label: "Icon", options: iconOptions }, { type: "text", name: "title", label: "Title" }, { type: "text", name: "text", label: "Text" }] }] },
  {
    title: "About & Services Preview",
    fields: [
      { type: "text", name: "about.heading", label: "Heading" },
      { type: "text", name: "about.servicesHeading", label: "Services column heading" },
      { type: "textarea", name: "about.text", label: "About text", rows: 5, wide: true },
      { type: "text", name: "about.buttonLabel", label: "Button label" },
      { type: "text", name: "about.buttonHref", label: "Button link", help: hrefHelp },
      { type: "image", name: "about.beforeImage", label: "Comparison: before", folder: "pages" },
      { type: "image", name: "about.afterImage", label: "Comparison: after", folder: "pages" },
      { type: "boolean", name: "about.comparisonIllustrative", label: "Label comparison as illustrative (turn off only for a genuine client before/after pair)" },
    ],
  },
  {
    title: "Quote CTA Banner",
    fields: [
      { type: "text", name: "ctaBanner.heading", label: "Heading", wide: true },
      { type: "text", name: "ctaBanner.text", label: "Text", wide: true },
      { type: "text", name: "ctaBanner.buttonLabel", label: "Button label" },
      { type: "text", name: "ctaBanner.buttonHref", label: "Button link", help: hrefHelp },
      { type: "image", name: "ctaBanner.image", label: "Banner image", folder: "pages" },
    ],
  },
  {
    title: "Section Headings",
    fields: [
      { type: "heading", name: "_f", label: "Featured services" },
      { type: "text", name: "featured.eyebrow", label: "Label" },
      { type: "text", name: "featured.heading", label: "Heading" },
      { type: "textarea", name: "featured.text", label: "Intro", rows: 2, wide: true },
      { type: "heading", name: "_g", label: "Gallery" },
      { type: "text", name: "gallery.eyebrow", label: "Label" },
      { type: "text", name: "gallery.heading", label: "Heading" },
      { type: "textarea", name: "gallery.text", label: "Intro", rows: 2, wide: true },
      { type: "heading", name: "_p", label: "Process" },
      { type: "text", name: "process.eyebrow", label: "Label" },
      { type: "text", name: "process.heading", label: "Heading" },
      { type: "textarea", name: "process.text", label: "Intro", rows: 2, wide: true },
      { type: "heading", name: "_t", label: "Testimonials & FAQ" },
      { type: "text", name: "testimonials.eyebrow", label: "Testimonials label" },
      { type: "text", name: "testimonials.heading", label: "Testimonials heading" },
      { type: "text", name: "faq.eyebrow", label: "FAQ label" },
      { type: "text", name: "faq.heading", label: "FAQ heading" },
    ],
  },
  {
    title: "Why Choose Us",
    fields: [
      { type: "text", name: "why.eyebrow", label: "Label" },
      { type: "text", name: "why.heading", label: "Heading" },
      { type: "textarea", name: "why.text", label: "Intro", rows: 2, wide: true },
      { type: "list", name: "why.features", label: "Features", wide: true },
      { type: "image", name: "why.image", label: "Photo", folder: "pages" },
    ],
  },
  {
    title: "Service Area Preview",
    fields: [
      { type: "text", name: "serviceArea.eyebrow", label: "Label" },
      { type: "text", name: "serviceArea.heading", label: "Heading" },
      { type: "textarea", name: "serviceArea.text", label: "Text", rows: 3, wide: true },
      { type: "text", name: "serviceArea.buttonLabel", label: "Button label" },
    ],
  },
  {
    title: "Final Call to Action",
    fields: [
      { type: "text", name: "finalCta.heading", label: "Heading", wide: true },
      { type: "text", name: "finalCta.text", label: "Supporting line", wide: true },
      { type: "text", name: "finalCta.primaryLabel", label: "Primary button label" },
      { type: "text", name: "finalCta.primaryHref", label: "Primary button link", help: hrefHelp },
      { type: "text", name: "finalCta.secondaryLabel", label: "Call button label" },
      { type: "image", name: "finalCta.image", label: "Background image (1920 x 800)", folder: "pages", aspect: "aspect-[12/5]" },
    ],
  },
  { title: "Section Visibility & Order", description: "Show, hide and reorder homepage sections. The hero always appears first.", fields: [{ type: "sections", name: "sections", label: "Sections", labels: HOME_SECTION_LABELS, wide: true }] },
  {
    title: "Homepage SEO",
    fields: [
      { type: "text", name: "seoTitle", label: "SEO title", wide: true },
      { type: "textarea", name: "seoDescription", label: "Meta description", rows: 3, wide: true },
      { type: "image", name: "ogImage", label: "Social sharing image (1200 x 630)", folder: "pages", aspect: "aspect-[1200/630]" },
    ],
  },
];

export const SETTINGS_GROUPS: FieldGroup[] = [
  {
    title: "Business Details",
    description: "Public contact details. Confirm phone, email and domain with the client before launch.",
    fields: [
      { type: "text", name: "businessName", label: "Business name", required: true },
      { type: "text", name: "tagline", label: "Tagline" },
      { type: "text", name: "ownerName", label: "Owner name" },
      { type: "text", name: "serviceAreaLabel", label: "Service area label" },
      { type: "number", name: "yearsExperience", label: "Years of experience", min: 0 },
      { type: "number", name: "warrantyYears", label: "Warranty (years)", min: 0 },
      { type: "text", name: "phone", label: "Phone", required: true },
      { type: "email", name: "email", label: "Email", required: true },
    ],
  },
  { title: "Social Media", fields: [{ type: "url", name: "facebookUrl", label: "Facebook URL", wide: true }, { type: "url", name: "instagramUrl", label: "Instagram URL", wide: true }] },
  {
    title: "Branding",
    description: "Upload the original HIP_Master_Logo (transparent PNG or WebP). It replaces the placeholder badge everywhere.",
    fields: [
      { type: "image", name: "logoUrl", label: "Logo", folder: "misc", aspect: "aspect-square" },
      { type: "image", name: "faviconUrl", label: "Favicon (square, 512 x 512)", folder: "misc", aspect: "aspect-square" },
      { type: "boolean", name: "showTextLockup", label: "Show “HIP / Cabinet Painting” text next to the logo" },
      { type: "textarea", name: "footerDescription", label: "Footer description", rows: 3, wide: true },
    ],
  },
  {
    title: "Booking Settings",
    description: "Customers can only request dates and times inside these hours. Requests always stay pending until you confirm them.",
    fields: [
      { type: "hours", name: "booking.hours", label: "Weekly appointment hours", wide: true },
      { type: "number", name: "booking.slotMinutes", label: "Appointment length (minutes)", min: 15 },
      { type: "number", name: "booking.minNoticeDays", label: "Minimum notice (days)", min: 0 },
      { type: "number", name: "booking.maxAdvanceDays", label: "Book up to (days ahead)", min: 1 },
      { type: "list", name: "booking.unavailableDates", label: "Unavailable dates (YYYY-MM-DD)", placeholder: "2026-12-25", wide: true },
      { type: "textarea", name: "booking.note", label: "Booking note shown on the form", rows: 2, wide: true },
    ],
  },
];
