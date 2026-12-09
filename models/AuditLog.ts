import { Schema } from "mongoose";
import { getModel } from "./_util";

const schema = new Schema(
  {
    actor: { type: String, default: "system" },
    action: { type: String, required: true },
    resource: { type: String, required: true },
    resourceId: { type: String, default: "" },
    detail: { type: String, default: "" },
  },
  { timestamps: true }
);
schema.index({ createdAt: -1 });
export const AuditLog = getModel("AuditLog", schema);
