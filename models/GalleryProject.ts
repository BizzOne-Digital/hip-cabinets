import { Schema } from "mongoose";
import { getModel } from "./_util";

export const GALLERY_CATEGORIES = ["kitchen-cabinets", "bathroom-vanities", "built-in-cabinetry", "before-after"] as const;
const schema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, maxlength: 140 },
    description: { type: String, default: "" },
    location: { type: String, default: "" },
    categories: { type: [String], enum: GALLERY_CATEGORIES, default: [] },
    image: { type: String, required: true },
    imageAlt: { type: String, default: "" },
    beforeImage: { type: String, default: "" },
    afterImage: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
schema.index({ published: 1, order: 1 });
schema.index({ categories: 1 });
export const GalleryProject = getModel("GalleryProject", schema);
