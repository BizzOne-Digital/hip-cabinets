import { Schema, Types } from "mongoose";
import { getModel } from "./_util";

export interface IAdminSession { tokenHash: string; user: Types.ObjectId; expiresAt: Date; userAgent?: string; ip?: string }
const schema = new Schema<IAdminSession>(
  {
    tokenHash: { type: String, required: true, unique: true },
    user: { type: Schema.Types.ObjectId, ref: "AdminUser", required: true, index: true },
    expiresAt: { type: Date, required: true },
    userAgent: String,
    ip: String,
  },
  { timestamps: true }
);
schema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const AdminSession = getModel("AdminSession", schema);
