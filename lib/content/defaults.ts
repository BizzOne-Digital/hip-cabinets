import type {
  FaqItem,
  GalleryItem,
  Homepage,
  PageContent,
  ProcessItem,
  ServiceAreaItem,
  ServiceItem,
  Settings,
  TestimonialItem,
} from "@/types/content";

/**
 * Initial website content. Used by the idempotent seed script and as a safe
 * fallback while the database is unreachable. Everything here is editable in /admin.
 */

export const HOME_SECTION_KEYS = [
  "benefits",
  "about",
  "ctaBanner",
  "featured",
  "gallery",
  "why",
  "process",
  "testimonials",
  "serviceArea",
  "faq",
  "finalCta",
] as const;

export const HOME_SECTION_LABELS: Record<string, string> = {
  benefits: "Trust and benefits strip",
  about: "About and services preview",
  ctaBanner: "Quote CTA banner",
  featured: "Featured services",
  gallery: "Transformation gallery",
  why: "Why choose us",
  process: "10-step process",
  testimonials: "Testimonials",
  serviceArea: "Service area preview",
  faq: "FAQ",
  finalCta: "Final call to action",
};

const weekday = { open: true, start: "09:00", end: "17:00" };

export const defaultSettings: Settings = {
  businessName: "HIP Cabinet Painting",
  tagline: "Your Cabinets. Only Cooler.",
  ownerName: "Anthony Parker",
  yearsExperience: 12,
  warrantyYears: 7,
  phone: "249-481-3400",
  email: "contact@hipcabinetpainting.ca",
  serviceAreaLabel: "Serving Simcoe County",
  facebookUrl: "https://www.facebook.com/profile.php?id=61597505182850",
  instagramUrl: "https://www.instagram.com/hipcabinetpainting/",
  logoUrl: "/images/branding/HIP_Master_Logo.webp",
  faviconUrl: "/images/branding/favicon.png",
  footerDescription:
    "Cabinet painting isn't just something we do. It's all we do. Factory-quality, on-site cabinet spraying for kitchens, vanities and built-ins across Simcoe County.",
  showTextLockup: true,
  booking: {
    hours: [
      { open: false, start: "09:00", end: "17:00" },
      weekday,
      weekday,
      weekday,
      weekday,
      weekday,
      { open: false, start: "09:00", end: "13:00" },
    ],
    slotMinutes: 60,
    minNoticeDays: 1,
    maxAdvanceDays: 90,
    unavailableDates: [],
    note: "Consultations are requests only. We will confirm your appointment by phone or email.",
  },
};

export const defaultHomepage: Homepage = {
  hero: {
    eyebrow: "Simcoe County's Cabinet Painting Experts",
    titleLine1: "Your Professional",
    titleLine2: "Cabinet Painter",
    description:
      "Give your kitchen a fresh, modern look with our professional on-site cabinet spraying service. High-quality, durable finishes in just 4–6 days.",
    primaryLabel: "Get a Free Quote",
    primaryHref: "/get-a-quote",
    secondaryLabel: "See Our Work",
    secondaryHref: "/our-work",
    image: "/images/hero/hero-kitchen.webp",
    mobileImage: "/images/hero/hero-kitchen-mobile.webp",
    imageAlt: "Bright kitchen with white painted cabinets, a navy blue island, brass hardware and glass pendant lights",
  },
  benefits: [
    { icon: "calendar", title: "4–6 Day Service", text: "On-site cabinet spraying" },
    { icon: "shield", title: "7-Year Warranty", text: "Long-lasting, durable finish" },
    { icon: "diamond", title: "Premium Coatings", text: "Renner 2K polyurethane" },
    { icon: "map-pin", title: "Locally Trusted", text: "Serving Simcoe County" },
  ],
  about: {
    heading: "A Little About Us",
    text:
      "At HIP Cabinet Painting, cabinet painting isn't just something we do — it's ALL we do! Led by Anthony, our team specializes in transforming kitchens, bathroom vanities and built-in cabinetry throughout Simcoe County. With meticulous preparation and the exclusive use of Renner's premium Italian coatings, we create stunning, durable finishes that last.",
    buttonLabel: "Learn More About Us",
    buttonHref: "/about",
    beforeImage: "/images/about/comparison-before.webp",
    afterImage: "/images/about/comparison-after.webp",
    comparisonIllustrative: true,
    servicesHeading: "Our Services",
  },
  ctaBanner: {
    heading: "Ready to Transform Your Cabinets?",
    text: "Get a free, no-obligation quote and see how new your cabinets can look.",
    buttonLabel: "Request a Free Quote",
    buttonHref: "/get-a-quote",
    image: "/images/misc/navy-cabinets.webp",
  },
  featured: {
    eyebrow: "What We Do",
    heading: "Give Your Cabinets a Brand-New Look",
    text: "Specialist cabinet refinishing for every room in your home, sprayed on-site with a factory-quality finish.",
  },
  gallery: {
    eyebrow: "Our Work",
    heading: "Real Transformations. Remarkable Results.",
    text: "A look at cabinetry we have refinished across Simcoe County.",
  },
  why: {
    eyebrow: "Why HIP",
    heading: "Why Choose HIP Cabinet Painting?",
    text: "We focus on one thing and do it exceptionally well: making your existing cabinets look brand new.",
    image: "/images/about/why-choose.webp",
    features: [
      "12 years of experience",
      "Cabinet painting specialists",
      "Professional on-site spraying",
      "Meticulous surface preparation",
      "Premium Italian coatings",
      "Factory-quality finishes",
      "7-year warranty",
      "Cost-effective alternative to cabinet replacement",
    ],
  },
  process: {
    eyebrow: "Our 10-Step Process",
    heading: "From Outdated to Outstanding",
    text: "A proven, careful process that protects your home and delivers a finish built to last.",
  },
  testimonials: { eyebrow: "Testimonials", heading: "Creating Happiness, One Kitchen at a Time" },
  serviceArea: {
    eyebrow: "Service Area",
    heading: "Proudly Serving Simcoe County",
    text:
      "HIP Cabinet Painting is a local, owner-led business bringing professional on-site cabinet spraying to homeowners across Simcoe County. Not sure if we cover your community? Get in touch and we will let you know.",
    buttonLabel: "Explore Our Service Areas",
  },
  faq: { eyebrow: "FAQ", heading: "Frequently Asked Questions" },
  finalCta: {
    heading: "Your Dream Kitchen Is Closer Than You Think.",
    text: "Refresh your cabinets without the expense and disruption of a full replacement.",
    image: "/images/misc/final-cta.webp",
    primaryLabel: "Get Your Free Quote",
    primaryHref: "/get-a-quote",
    secondaryLabel: "Call Us Today",
  },
  sections: HOME_SECTION_KEYS.map((key) => ({ key, visible: true })),
  seoTitle: "Cabinet Painting in Simcoe County | HIP Cabinet Painting",
  seoDescription:
    "Professional on-site cabinet spraying in Simcoe County. Kitchen cabinets, bathroom vanities and built-ins refinished in 4–6 days with Renner premium coatings and a 7-year warranty.",
  ogImage: "",
};

const page = (p: Partial<PageContent> & Pick<PageContent, "slug" | "navLabel" | "bannerTitle">): PageContent => ({
  bannerEyebrow: "",
  bannerSubtitle: "",
  bannerImage: "",
  introHeading: "",
  introText: "",
  blocks: [],
  published: true,
  seoTitle: "",
  seoDescription: "",
  ogImage: "",
  ...p,
});

export const defaultPages: PageContent[] = [
  page({
    slug: "about",
    navLabel: "About Us",
    bannerEyebrow: "About HIP Cabinet Painting",
    bannerTitle: "Cabinet Painting Is All We Do",
    bannerSubtitle: "An owner-led Simcoe County business focused entirely on beautiful, durable cabinet finishes.",
    bannerImage: "/images/banners/about.webp",
    introHeading: "Specialists, Not Generalists",
    introText:
      "At HIP Cabinet Painting, cabinet painting isn't just something we do — it's all we do! Led by Anthony, our team specializes in transforming kitchens, bathroom vanities and built-in cabinetry throughout Simcoe County.\n\nWith meticulous preparation, attention to detail and the use of Renner's premium Italian coatings, we create stunning, durable finishes that last. Our specialized process provides a factory-quality appearance without the cost and disruption of replacing existing cabinets.",
    blocks: [
      { heading: "Our Mission", text: "To give Simcoe County homeowners a kitchen they love, by refinishing the cabinets they already have to a standard that looks and performs like new." },
      { heading: "Preparation First", text: "A finish is only as good as the preparation underneath it. Every surface is degreased, sanded and primed with a cabinet-specific primer before any colour goes on." },
      { heading: "Respect for Your Home", text: "Countertops and surrounding areas are protected, the work area is cleaned and restored, and we finish with a walkthrough together." },
      { heading: "Honest Communication", text: "Clear quotes, realistic timelines and straight answers. If something is not right, we make it right." },
    ],
    seoTitle: "About Us | HIP Cabinet Painting, Simcoe County",
    seoDescription: "Meet HIP Cabinet Painting: owner-led cabinet painting specialists with 12 years of experience, Renner premium coatings and a 7-year warranty.",
  }),
  page({
    slug: "services",
    navLabel: "Services",
    bannerEyebrow: "Our Services",
    bannerTitle: "Cabinet Painting & Refinishing Services",
    bannerSubtitle: "Kitchens, vanities and built-ins sprayed on-site to a durable, factory-quality finish.",
    bannerImage: "/images/banners/services.webp",
    introHeading: "One Specialty, Done Properly",
    introText: "Every project is quoted individually based on the size of your cabinetry, its current condition and the finish you want. There are no hidden extras, and no fixed packages that do not fit your home.",
    seoTitle: "Cabinet Painting Services | Kitchens, Vanities & Built-Ins | HIP",
    seoDescription: "Kitchen cabinet painting, bathroom vanity painting, built-in refinishing and on-site cabinet spraying across Simcoe County. Request a free quote.",
  }),
  page({
    slug: "get-a-quote",
    navLabel: "Get a Quote",
    bannerEyebrow: "Free, No-Obligation Quote",
    bannerTitle: "Let's Transform Your Cabinets",
    bannerSubtitle: "Tell us about your project and we will get back to you with next steps.",
    bannerImage: "/images/banners/get-a-quote.webp",
    introHeading: "Let's Transform Your Cabinets.",
    introText: "Share a few details about your cabinets and the look you want. We will review your request and contact you to arrange your quote.",
    seoTitle: "Get a Free Cabinet Painting Quote | HIP Cabinet Painting",
    seoDescription: "Request a free, no-obligation cabinet painting quote in Simcoe County. On-site spraying, Renner coatings and a 7-year warranty.",
  }),
  page({
    slug: "contact",
    navLabel: "Contact",
    bannerEyebrow: "Contact Us",
    bannerTitle: "Let's Talk About Your Cabinets",
    bannerSubtitle: "Questions, project ideas or quote requests. We are happy to help.",
    bannerImage: "/images/banners/contact.webp",
    introHeading: "Get in Touch",
    introText: "Call, email or send us a message using the form. We respond as quickly as possible during business days.",
    seoTitle: "Contact HIP Cabinet Painting | Simcoe County",
    seoDescription: "Contact HIP Cabinet Painting for kitchen cabinet painting, vanity refinishing and on-site spraying in Simcoe County.",
  }),
  page({
    slug: "our-work",
    navLabel: "Our Work",
    bannerEyebrow: "Portfolio",
    bannerTitle: "Our Cabinet Transformations",
    bannerSubtitle: "Real projects completed by HIP Cabinet Painting.",
    bannerImage: "/images/banners/our-work.webp",
    introHeading: "Real Transformations. Remarkable Results.",
    introText: "Browse completed cabinet painting projects. Filter by room or view before-and-after transformations.",
    seoTitle: "Our Work | Cabinet Painting Before & After | HIP Cabinet Painting",
    seoDescription: "See cabinet painting projects by HIP Cabinet Painting: kitchens, bathroom vanities and built-in cabinetry across Simcoe County.",
  }),
  page({
    slug: "service-areas",
    navLabel: "Service Areas",
    bannerEyebrow: "Service Areas",
    bannerTitle: "Professional Cabinet Painting Across Simcoe County",
    bannerSubtitle: "Local, owner-led cabinet refinishing brought right to your home.",
    bannerImage: "/images/banners/service-areas.webp",
    introHeading: "Local Cabinet Painting, Done On-Site",
    introText:
      "Because we spray your cabinets on-site, there is no hauling doors across the county and no weeks without a kitchen. Most projects are completed in 4–6 days.\n\nIf you are in Simcoe County and are not sure whether your community is covered, contact us. We are happy to confirm.",
    seoTitle: "Cabinet Painting Service Areas | Simcoe County | HIP Cabinet Painting",
    seoDescription: "HIP Cabinet Painting provides on-site cabinet spraying across Simcoe County, Ontario. Check our service areas and request a free quote.",
  }),
  page({
    slug: "booking",
    navLabel: "Booking",
    bannerEyebrow: "Book a Consultation",
    bannerTitle: "Request a Cabinet Painting Assessment",
    bannerSubtitle: "Choose a preferred date and time. We will confirm availability with you.",
    bannerImage: "/images/banners/booking.webp",
    introHeading: "How Booking Works",
    introText: "Your request is pending until we confirm it. We will contact you to confirm the appointment or suggest an alternative time.",
    seoTitle: "Book a Cabinet Painting Consultation | HIP Cabinet Painting",
    seoDescription: "Request an in-home cabinet painting consultation or assessment with HIP Cabinet Painting in Simcoe County.",
  }),
  page({
    slug: "privacy",
    navLabel: "Privacy Policy",
    bannerTitle: "Privacy Policy",
    bannerImage: "/images/banners/contact.webp",
    introText: "This policy explains how HIP Cabinet Painting collects and uses personal information submitted through this website. [Draft: review with the business owner before publication.]",
    blocks: [
      { heading: "Information We Collect", text: "When you request a quote, book a consultation or contact us, we collect the details you provide, such as your name, email address, phone number, location and project information." },
      { heading: "How We Use It", text: "We use your information only to respond to your request, prepare quotes, schedule appointments and provide our services. We do not sell your personal information." },
      { heading: "Storage and Security", text: "Submissions are stored securely and are accessible only to authorized staff. We keep information only as long as needed for business and legal purposes." },
      { heading: "Your Choices", text: "You may ask us to access, correct or delete your personal information by contacting us using the details on our Contact page." },
    ],
    seoTitle: "Privacy Policy | HIP Cabinet Painting",
  }),
  page({
    slug: "terms",
    navLabel: "Terms of Service",
    bannerTitle: "Terms of Service",
    bannerImage: "/images/banners/services.webp",
    introText: "These terms govern your use of the HIP Cabinet Painting website. [Draft: review with the business owner before publication.]",
    blocks: [
      { heading: "Website Information", text: "Content on this website is provided for general information. Quotes, timelines and warranty terms are confirmed in writing for each individual project." },
      { heading: "Quotes and Bookings", text: "Submitting a quote request or booking request does not create a contract. Appointments are confirmed only when we contact you to approve them." },
      { heading: "Warranty", text: "Warranty coverage and conditions are provided with your written quote. Contact us for full details." },
      { heading: "Contact", text: "Questions about these terms can be sent using the details on our Contact page." },
    ],
    seoTitle: "Terms of Service | HIP Cabinet Painting",
  }),
];

const svc = (s: Omit<ServiceItem, "id" | "published"> & { published?: boolean }): ServiceItem => ({ id: s.slug, published: true, ...s });

export const defaultServices: ServiceItem[] = [
  svc({
    slug: "kitchen-cabinet-painting",
    title: "Kitchen Cabinet Painting",
    shortDescription: "Transform dated kitchen cabinets into a fresh, modern space with a durable, factory-quality sprayed finish.",
    description:
      "Your kitchen cabinets set the tone for the whole room. Instead of tearing them out, we refinish the cabinets you already have with a cabinet-specific primer and two coats of Renner 2K polyurethane, giving you a smooth, durable finish in the colour you choose.",
    benefits: ["A fraction of the cost and disruption of replacement", "Completed in 4–6 days on-site", "Smooth, factory-quality sprayed finish", "Durable 2K polyurethane topcoats"],
    processNote: "Doors and drawers are removed, prepared and sprayed, while cabinet boxes are masked and sprayed in place.",
    icon: "chef-hat",
    image: "/images/services/kitchen-cabinet-painting.webp",
    imageAlt: "Kitchen with white upper cabinets, light blue lower cabinets and a navy island with brass hardware",
    featured: true,
    order: 1,
  }),
  svc({
    slug: "bathroom-vanity-painting",
    title: "Bathroom Vanity Painting",
    shortDescription: "Give your bathroom a high-end update by refinishing vanities with a moisture-tough coating system.",
    description:
      "Bathroom vanities take a lot of daily wear. Our coating system creates a hard, cleanable finish that stands up to busy bathrooms, letting you update the whole room without replacing the vanity.",
    benefits: ["Quick, affordable bathroom refresh", "Hard-wearing, easy-to-clean finish", "Matches or complements new fixtures", "Pairs perfectly with hardware updates"],
    processNote: "Vanities are degreased, sanded and primed before two coats of 2K polyurethane are sprayed.",
    icon: "bath",
    image: "/images/services/bathroom-vanity-painting.webp",
    imageAlt: "Navy painted double bathroom vanity with brass hardware, white countertop and arched mirrors",
    featured: true,
    order: 2,
  }),
  svc({
    slug: "built-in-cabinet-refinishing",
    title: "Built-In Cabinet Refinishing",
    shortDescription: "Refresh built-in shelving, entertainment units, mudroom lockers and bar cabinetry throughout your home.",
    description:
      "Built-ins add character and storage, but dated finishes can drag a room down. We refinish built-in cabinetry to match your current style, so it feels like a deliberate design feature again.",
    benefits: ["Built-ins coordinated with your décor", "Same premium coating system as kitchens", "No need to rebuild custom millwork", "Clean, consistent sprayed finish"],
    processNote: "Built-ins are protected, prepared and sprayed on-site with careful masking of surrounding walls and floors.",
    icon: "library",
    image: "/images/services/built-in-cabinet-refinishing.webp",
    imageAlt: "Living room built-in entertainment unit with navy lower cabinets and white shelving",
    featured: true,
    order: 3,
  }),
  svc({
    slug: "hardware-removal-reinstallation",
    title: "Hardware Removal & Reinstallation",
    shortDescription: "Hardware is carefully removed before painting and reinstalled once your finish has cured, or upgraded if you choose.",
    description:
      "Every hinge, knob and pull is removed and labelled before we start. Thinking about new hardware? Existing holes can be filled where required so new pulls sit exactly where you want them.",
    benefits: ["Clean lines with no painted-over hardware", "Hardware holes filled where required", "Option to install new hardware", "Doors and drawers reinstalled and adjusted"],
    processNote: "Hardware holes are filled before priming if you are changing hardware sizes or positions.",
    icon: "wrench",
    image: "/images/services/hardware-removal-reinstallation.webp",
    imageAlt: "Gloved hands installing a brass pull on a navy cabinet door, with new hardware laid out",
    featured: false,
    order: 4,
  }),
  svc({
    slug: "cabinet-colour-updates",
    title: "Cabinet Refresh & Colour Updates",
    shortDescription: "From crisp whites to bold navy, update your cabinet colour to suit your countertops, floors and style.",
    description:
      "A new colour can completely change how a room feels. We help you choose a cabinet colour that works with your countertops, flooring and lighting, then apply it with a durable, even finish.",
    benefits: ["Wide range of colour options", "Two-tone kitchen and island combinations", "Modernize oak and dated finishes", "Consistent, even colour across every door"],
    processNote: "Your chosen colour is applied in two coats of Renner 2K polyurethane over a cabinet-specific primer.",
    icon: "palette",
    image: "/images/services/cabinet-colour-updates.webp",
    imageAlt: "Cabinet door colour samples in navy, light blue and white on a marble countertop",
    featured: false,
    order: 5,
  }),
  svc({
    slug: "on-site-cabinet-spraying",
    title: "Professional On-Site Cabinet Spraying",
    shortDescription: "Our professional 4–6 day on-site spraying service delivers a smooth finish without weeks of disruption.",
    description:
      "Spraying gives a smooth, even finish that brushes and rollers cannot match. We bring the equipment to your home, protect your space properly and complete most projects in 4–6 days.",
    benefits: ["Most projects complete in 4–6 days", "No brush marks or roller texture", "Full protection of your home", "Work area cleaned and restored daily"],
    processNote: "Countertops and surrounding areas are protected before any preparation or spraying begins.",
    icon: "spray-can",
    image: "/images/services/on-site-cabinet-spraying.webp",
    imageAlt: "Professional spraying a navy cabinet door in a protected on-site spray area",
    featured: false,
    order: 6,
  }),
];

const step = (order: number, slug: string, title: string, description: string, icon: string): ProcessItem => ({ id: slug, slug, title, description, icon, published: true, order });

export const defaultProcess: ProcessItem[] = [
  step(1, "protect", "Protect Your Space", "Countertops and surrounding areas are covered and protected before work begins.", "shield"),
  step(2, "remove", "Remove Doors & Drawers", "Cabinet doors and drawers are removed and labelled for accurate reinstallation.", "door-open"),
  step(3, "prepare", "Degrease, Sand & Prepare", "Every surface is degreased, sanded and prepared for maximum adhesion.", "sparkles"),
  step(4, "fill", "Fill Hardware Holes", "Existing hardware holes are filled if required for new hardware.", "circle-dot"),
  step(5, "prime", "Spray Primer", "A cabinet-specific primer is sprayed for a strong, even base.", "spray-can"),
  step(6, "topcoat", "Two Coats of 2K Polyurethane", "Two coats of Renner 2K polyurethane are sprayed for a durable finish.", "layers"),
  step(7, "hardware", "Install Hardware", "Cabinet hardware is installed, including any new hardware you have chosen.", "wrench"),
  step(8, "clean", "Clean & Restore", "The work area is cleaned and restored to how we found it.", "brush"),
  step(9, "reinstall", "Reinstall Doors & Drawers", "Doors and drawers are reinstalled and adjusted for a proper fit.", "panels-top-left"),
  step(10, "walkthrough", "Final Walkthrough", "We walk through the finished project with you to make sure you are delighted.", "clipboard-check"),
];

export const defaultTestimonials: TestimonialItem[] = [
  {
    id: "lauren-matt-m",
    slug: "lauren-matt-m",
    name: "Lauren & Matt M.",
    location: "",
    quote:
      "Our kitchen cabinets look awesome! We were tired of the dated oak and picked a beautiful white to go with the countertops to update the kitchen....Anthony came in and did a great job! He added soft-close hinges and new hardware and the result is gorgeous! In-and-out in less than a week and no construction mess. We're delighted with the new cabinet colour!",
    rating: 5,
    showRating: false,
    published: true,
    order: 1,
  },
];

const area = (order: number, name: string, published = false, description = ""): ServiceAreaItem => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name,
  description,
  confirmed: published,
  published,
  order,
});

export const defaultServiceAreas: ServiceAreaItem[] = [
  area(0, "Simcoe County", true, "On-site cabinet painting and spraying for homeowners throughout Simcoe County, Ontario. Contact us to confirm availability for your address."),
  area(1, "Barrie"),
  area(2, "Orillia"),
  area(3, "Innisfil"),
  area(4, "Midland"),
  area(5, "Collingwood"),
  area(6, "Wasaga Beach"),
  area(7, "Bradford"),
];

const faq = (order: number, slug: string, question: string, answer: string, pages = ["home", "services"]): FaqItem => ({ id: slug, slug, question, answer, pages, published: true, order });

export const defaultFaqs: FaqItem[] = [
  faq(1, "how-long", "How long does cabinet painting take?", "Our professional on-site cabinet spraying service typically takes 4–6 days, depending on the size of your project. We will confirm the timeline with your quote."),
  faq(2, "coating", "What type of coating do you use?", "We use Renner premium Italian coatings: a cabinet-specific primer followed by two coats of Renner 2K polyurethane for a durable, factory-quality finish."),
  faq(3, "keep-cabinets", "Can I keep my existing cabinets?", "Yes. That is the whole idea. Refinishing your existing cabinets gives you a fresh new look without the cost and disruption of replacing them. We will assess their condition when we quote."),
  faq(4, "vanities", "Do you paint bathroom vanities?", "Yes. We refinish bathroom vanities as well as kitchen cabinets and built-in cabinetry."),
  faq(5, "hardware", "Can cabinet hardware be updated?", "Yes. Hardware is removed before painting and reinstalled afterwards. If you are switching to new hardware, existing holes can be filled where required."),
  faq(6, "quote", "How do I request a quote?", "Use our Get a Quote form, call us or send us an email. Quotes are free and there is no obligation."),
  faq(7, "warranty", "Is there a warranty?", "Yes. Our work is backed by a 7-year workmanship warranty. Full warranty terms are provided with your quote, so please contact us for details."),
];

export const defaultGallery: GalleryItem[] = [];

export const SERVICE_TYPE_OPTIONS = [
  "Kitchen Cabinet Painting",
  "Bathroom Vanity Painting",
  "Built-In Cabinet Refinishing",
  "Hardware Removal & Reinstallation",
  "Cabinet Colour Update",
  "Multiple Services / Not Sure",
];

export const GALLERY_CATEGORY_LABELS: Record<string, string> = {
  "kitchen-cabinets": "Kitchen Cabinets",
  "bathroom-vanities": "Bathroom Vanities",
  "built-in-cabinetry": "Built-In Cabinetry",
  "before-after": "Before & After",
};
