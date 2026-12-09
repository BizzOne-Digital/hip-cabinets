import { Schema } from "mongoose";
import { getModel } from "./_util";

const schema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    location: { type: String, default: "" },
    quote: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    showRating: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
schema.index({ published: 1, order: 1 });
export const Testimonial = getModel("Testimonial", schema);
