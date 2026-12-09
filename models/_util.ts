import mongoose, { Schema, type Model } from "mongoose";

export function getModel<T>(name: string, schema: Schema<T>): Model<T> {
  return (mongoose.models[name] as Model<T>) ?? mongoose.model<T>(name, schema);
}

export const seoFields = {
  seoTitle: { type: String, default: "", maxlength: 120 },
  seoDescription: { type: String, default: "", maxlength: 320 },
  ogImage: { type: String, default: "" },
};
