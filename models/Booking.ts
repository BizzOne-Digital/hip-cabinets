import { Schema } from "mongoose";
import { getModel } from "./_util";

export const BOOKING_STATUSES = ["Pending", "Confirmed", "Rescheduled", "Cancelled", "Completed"] as const;
const schema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    submissionKey: { type: String, unique: true, sparse: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    location: { type: String, required: true },
    service: { type: String, required: true },
    preferredDate: { type: String, required: true },
    preferredTime: { type: String, required: true },
    confirmedDate: { type: String, default: "" },
    confirmedTime: { type: String, default: "" },
    notes: { type: String, default: "" },
    consent: { type: Boolean, required: true },
    status: { type: String, enum: BOOKING_STATUSES, default: "Pending" },
    adminNotes: { type: String, default: "" },
    notification: { business: { type: String, default: "pending" }, customer: { type: String, default: "pending" }, error: String },
    ipHash: String,
  },
  { timestamps: true }
);
schema.index({ status: 1, preferredDate: 1 });
schema.index({ createdAt: -1 });
export const Booking = getModel("Booking", schema);
