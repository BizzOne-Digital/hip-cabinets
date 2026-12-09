import { Schema } from "mongoose";
import { getModel } from "./_util";

export const QUOTE_STATUSES = ["New", "Contacted", "Quoted", "Accepted", "Declined", "Completed"] as const;
const schema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    submissionKey: { type: String, unique: true, sparse: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String, default: "" },
    serviceType: { type: String, required: true },
    doorCount: { type: String, default: "" },
    cabinetMaterial: { type: String, default: "" },
    preferredColour: { type: String, default: "" },
    timeframe: { type: String, default: "" },
    details: { type: String, default: "" },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: QUOTE_STATUSES, default: "New" },
    adminNotes: { type: String, default: "" },
    notification: { business: { type: String, default: "pending" }, customer: { type: String, default: "pending" }, error: String },
    ipHash: String,
  },
  { timestamps: true }
);
schema.index({ status: 1, createdAt: -1 });
schema.index({ createdAt: -1 });
export const QuoteRequest = getModel("QuoteRequest", schema);
