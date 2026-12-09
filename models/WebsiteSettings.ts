import { Schema } from "mongoose";
import { getModel } from "./_util";

const dayHours = new Schema({ open: { type: Boolean, default: true }, start: { type: String, default: "09:00" }, end: { type: String, default: "17:00" } }, { _id: false });

const schema = new Schema(
  {
    key: { type: String, default: "main", unique: true },
    businessName: String,
    tagline: String,
    ownerName: String,
    yearsExperience: Number,
    warrantyYears: Number,
    phone: String,
    email: String,
    serviceAreaLabel: String,
    facebookUrl: String,
    instagramUrl: String,
    logoUrl: String,
    faviconUrl: String,
    footerDescription: String,
    showTextLockup: { type: Boolean, default: true },
    booking: {
      hours: { type: [dayHours], default: undefined },
      slotMinutes: Number,
      minNoticeDays: Number,
      maxAdvanceDays: Number,
      unavailableDates: { type: [String], default: [] },
      note: String,
    },
  },
  { timestamps: true, minimize: false }
);
export const WebsiteSettings = getModel("WebsiteSettings", schema);
