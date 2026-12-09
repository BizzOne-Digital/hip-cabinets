import { Schema } from "mongoose";
import { getModel } from "./_util";

const schema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    question: { type: String, required: true },
    answer: { type: String, required: true },
    pages: { type: [String], default: ["home"] },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
schema.index({ published: 1, order: 1 });
export const FAQ = getModel("FAQ", schema);
