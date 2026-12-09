import { Schema } from "mongoose";
import { getModel } from "./_util";

export interface IAdminUser { email: string; name: string; passwordHash: string; role: "owner" | "editor"; lastLoginAt?: Date; passwordChangedAt?: Date }
const schema = new Schema<IAdminUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: "Administrator" },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["owner", "editor"], default: "owner" },
    lastLoginAt: Date,
    passwordChangedAt: Date,
  },
  { timestamps: true }
);
export const AdminUser = getModel("AdminUser", schema);
