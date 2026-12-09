import { Schema } from "mongoose";
import { getModel, seoFields } from "./_util";

const block = new Schema({ heading: String, text: String }, { _id: false });
const schema = new Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    navLabel: { type: String, required: true },
    bannerEyebrow: { type: String, default: "" },
    bannerTitle: { type: String, required: true },
    bannerSubtitle: { type: String, default: "" },
    bannerImage: { type: String, default: "" },
    introHeading: { type: String, default: "" },
    introText: { type: String, default: "" },
    blocks: { type: [block], default: [] },
    published: { type: Boolean, default: true, index: true },
    ...seoFields,
  },
  { timestamps: true }
);
export const Page = getModel("Page", schema);
