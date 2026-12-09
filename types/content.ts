export type DayHours = { open: boolean; start: string; end: string };

export type BookingSettings = {
  hours: DayHours[]; // index 0 = Sunday
  slotMinutes: number;
  minNoticeDays: number;
  maxAdvanceDays: number;
  unavailableDates: string[]; // YYYY-MM-DD
  note: string;
};

export type Settings = {
  businessName: string;
  tagline: string;
  ownerName: string;
  yearsExperience: number;
  warrantyYears: number;
  phone: string;
  email: string;
  serviceAreaLabel: string;
  facebookUrl: string;
  instagramUrl: string;
  logoUrl: string;
  faviconUrl: string;
  footerDescription: string;
  showTextLockup: boolean;
  booking: BookingSettings;
};

export type Benefit = { icon: string; title: string; text: string };
export type SectionToggle = { key: string; visible: boolean };

export type Homepage = {
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    description: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    image: string;
    mobileImage: string;
    imageAlt: string;
  };
  benefits: Benefit[];
  about: {
    heading: string;
    text: string;
    buttonLabel: string;
    buttonHref: string;
    beforeImage: string;
    afterImage: string;
    comparisonIllustrative: boolean;
    servicesHeading: string;
  };
  ctaBanner: { heading: string; text: string; buttonLabel: string; buttonHref: string; image: string };
  featured: { eyebrow: string; heading: string; text: string };
  gallery: { eyebrow: string; heading: string; text: string };
  why: { eyebrow: string; heading: string; text: string; image: string; features: string[] };
  process: { eyebrow: string; heading: string; text: string };
  testimonials: { eyebrow: string; heading: string };
  serviceArea: { eyebrow: string; heading: string; text: string; buttonLabel: string };
  faq: { eyebrow: string; heading: string };
  finalCta: { heading: string; text: string; image: string; primaryLabel: string; primaryHref: string; secondaryLabel: string };
  sections: SectionToggle[];
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
};

export type PageBlock = { heading: string; text: string };
export type PageContent = {
  slug: string;
  navLabel: string;
  bannerEyebrow: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerImage: string;
  introHeading: string;
  introText: string;
  blocks: PageBlock[];
  published: boolean;
  seoTitle: string;
  seoDescription: string;
  ogImage: string;
};

export type ServiceItem = {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  benefits: string[];
  processNote: string;
  icon: string;
  image: string;
  imageAlt: string;
  featured: boolean;
  published: boolean;
  order: number;
};

export type GalleryItem = {
  id: string;
  slug: string;
  title: string;
  description: string;
  location: string;
  categories: string[];
  image: string;
  imageAlt: string;
  beforeImage: string;
  afterImage: string;
  featured: boolean;
  published: boolean;
  order: number;
};

export type ProcessItem = { id: string; slug: string; title: string; description: string; icon: string; published: boolean; order: number };
export type TestimonialItem = { id: string; slug: string; name: string; location: string; quote: string; rating: number; showRating: boolean; published: boolean; order: number };
export type ServiceAreaItem = { id: string; slug: string; name: string; description: string; confirmed: boolean; published: boolean; order: number };
export type FaqItem = { id: string; slug: string; question: string; answer: string; pages: string[]; published: boolean; order: number };
