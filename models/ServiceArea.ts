import { Schema } from "mongoose";
import { getModel } from "./_util";

const schema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    confirmed: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
schema.index({ published: 1, order: 1 });
export const ServiceArea = getModel("ServiceArea", schema);
