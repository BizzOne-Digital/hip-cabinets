import { Schema } from "mongoose";
import { getModel } from "./_util";

const schema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "check" },
    published: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
schema.index({ published: 1, order: 1 });
export const ProcessStep = getModel("ProcessStep", schema);
