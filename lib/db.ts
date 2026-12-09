import "server-only";
import mongoose from "mongoose";

type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };

const globalForMongoose = globalThis as unknown as { __hipMongoose?: Cache };
const cached: Cache = globalForMongoose.__hipMongoose ?? { conn: null, promise: null };
globalForMongoose.__hipMongoose = cached;

export function isDbConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

/** Reuses one connection per serverless instance instead of reconnecting per request. */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  if (cached.conn && cached.conn.connection.readyState === 1) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, { bufferCommands: false, maxPoolSize: 10, serverSelectionTimeoutMS: 8000 })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
