import { Schema } from "mongoose";
import { getModel } from "./_util";

const schema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, maxlength: 120 },
    shortDescription: { type: String, default: "", maxlength: 300 },
    description: { type: String, default: "" },
    benefits: { type: [String], default: [] },
    processNote: { type: String, default: "" },
    icon: { type: String, default: "paintbrush" },
    image: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
schema.index({ published: 1, order: 1 });
export const Service = getModel("Service", schema);
