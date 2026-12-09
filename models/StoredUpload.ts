import { Schema } from "mongoose";
import { getModel } from "./_util";

export const UPLOAD_FOLDERS = ["products", "gallery", "pages", "misc"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

const schema = new Schema(
  {
    folder: { type: String, enum: UPLOAD_FOLDERS, required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    data: { type: Buffer, required: true, select: false },
    etag: { type: String, required: true },
    originalName: { type: String, default: "" },
  },
  { timestamps: true }
);
schema.index({ folder: 1, filename: 1 }, { unique: true });
export const StoredUpload = getModel("StoredUpload", schema);

/** Temporary chunks for uploads that exceed the platform request-body limit. Expire after one hour. */
const chunkSchema = new Schema({
  uploadId: { type: String, required: true },
  index: { type: Number, required: true },
  data: { type: Buffer, required: true },
  expiresAt: { type: Date, required: true },
});
chunkSchema.index({ uploadId: 1, index: 1 }, { unique: true });
chunkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
export const UploadChunk = getModel("UploadChunk", chunkSchema);
