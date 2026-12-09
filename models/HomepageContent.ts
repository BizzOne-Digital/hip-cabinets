import { Schema } from "mongoose";
import { getModel, seoFields } from "./_util";

/** Singleton document holding every editable homepage section. Stored loosely so new fields never need a migration. */
const schema = new Schema(
  {
    key: { type: String, default: "main", unique: true },
    hero: { type: Schema.Types.Mixed, default: {} },
    benefits: { type: [Schema.Types.Mixed], default: [] },
    about: { type: Schema.Types.Mixed, default: {} },
    ctaBanner: { type: Schema.Types.Mixed, default: {} },
    featured: { type: Schema.Types.Mixed, default: {} },
    gallery: { type: Schema.Types.Mixed, default: {} },
    why: { type: Schema.Types.Mixed, default: {} },
    process: { type: Schema.Types.Mixed, default: {} },
    testimonials: { type: Schema.Types.Mixed, default: {} },
    serviceArea: { type: Schema.Types.Mixed, default: {} },
    faq: { type: Schema.Types.Mixed, default: {} },
    finalCta: { type: Schema.Types.Mixed, default: {} },
    sections: { type: [{ key: String, visible: Boolean, _id: false }], default: [] },
    ...seoFields,
  },
  { timestamps: true, minimize: false }
);
export const HomepageContent = getModel("HomepageContent", schema);
