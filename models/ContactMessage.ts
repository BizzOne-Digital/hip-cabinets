import { Schema } from "mongoose";
import { getModel } from "./_util";

export const MESSAGE_STATUSES = ["Unread", "Read", "Replied", "Archived"] as const;
const schema = new Schema(
  {
    reference: { type: String, required: true, unique: true },
    submissionKey: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: "" },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: MESSAGE_STATUSES, default: "Unread" },
    adminNotes: { type: String, default: "" },
    notification: { business: { type: String, default: "pending" }, error: String },
    ipHash: String,
  },
  { timestamps: true }
);
schema.index({ status: 1, createdAt: -1 });
schema.index({ createdAt: -1 });
export const ContactMessage = getModel("ContactMessage", schema);
