/**
 * Idempotent seed. Safe to run repeatedly: it only INSERTS documents that do not exist yet
 * ($setOnInsert), so it never overwrites edits made in the admin dashboard.
 *
 *   npm run seed
 */
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { loadEnv } from "./env";
import { defaultFaqs, defaultHomepage, defaultPages, defaultProcess, defaultServiceAreas, defaultServices, defaultSettings, defaultTestimonials } from "../lib/content/defaults";
import { WebsiteSettings } from "../models/WebsiteSettings";
import { HomepageContent } from "../models/HomepageContent";
import { Page } from "../models/Page";
import { Service } from "../models/Service";
import { ProcessStep } from "../models/ProcessStep";
import { Testimonial } from "../models/Testimonial";
import { ServiceArea } from "../models/ServiceArea";
import { FAQ } from "../models/FAQ";
import { AdminUser } from "../models/AdminUser";
import { GalleryProject } from "../models/GalleryProject";
import { QuoteRequest } from "../models/QuoteRequest";
import { Booking } from "../models/Booking";
import { ContactMessage } from "../models/ContactMessage";
import { StoredUpload, UploadChunk } from "../models/StoredUpload";
import { AdminSession } from "../models/AdminSession";
import { RateLimit } from "../models/RateLimit";
import { AuditLog } from "../models/AuditLog";

loadEnv();

async function insertMissing(model: mongoose.Model<any>, items: { slug: string }[], label: string) { // eslint-disable-line @typescript-eslint/no-explicit-any
  let created = 0;
  for (const { id: _id, ...item } of items as ({ slug: string; id?: string })[]) {
    const res = await model.updateOne({ slug: item.slug }, { $setOnInsert: item }, { upsert: true });
    created += res.upsertedCount;
  }
  console.log(`  ${label}: ${created} created, ${items.length - created} already present`);
}

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Add it to .env.local first.");
  await mongoose.connect(uri);
  console.log("Connected. Seeding initial content (existing content is never overwritten)...");

  // Build indexes for every collection.
  for (const m of [WebsiteSettings, HomepageContent, Page, Service, ProcessStep, Testimonial, ServiceArea, FAQ, AdminUser, GalleryProject, QuoteRequest, Booking, ContactMessage, StoredUpload, UploadChunk, AdminSession, RateLimit, AuditLog]) {
    await (m as mongoose.Model<unknown>).syncIndexes();
  }

  // Use the client's original logo automatically if it has been added to public/images/branding.
  const settings = { ...defaultSettings };
  for (const name of ["HIP_Master_Logo.webp", "HIP_Master_Logo.png", "hip-logo.webp", "hip-logo.png"]) {
    if (fs.existsSync(path.join(process.cwd(), "public/images/branding", name))) {
      settings.logoUrl = `/images/branding/${name}`;
      console.log(`  Found logo: ${settings.logoUrl}`);
      break;
    }
  }

  const s = await WebsiteSettings.updateOne({ key: "main" }, { $setOnInsert: { key: "main", ...settings } }, { upsert: true });
  console.log(`  settings: ${s.upsertedCount ? "created" : "already present"}`);
  const h = await HomepageContent.updateOne({ key: "main" }, { $setOnInsert: { key: "main", ...defaultHomepage } }, { upsert: true });
  console.log(`  homepage: ${h.upsertedCount ? "created" : "already present"}`);

  await insertMissing(Page, defaultPages, "pages");
  await insertMissing(Service, defaultServices, "services");
  await insertMissing(ProcessStep, defaultProcess, "process steps");
  await insertMissing(Testimonial, defaultTestimonials, "testimonials");
  await insertMissing(ServiceArea, defaultServiceAreas, "service areas (cities unpublished until confirmed)");
  await insertMissing(FAQ, defaultFaqs, "faqs");

  // Optional first admin from env (never overwrites an existing admin's password).
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const pass = process.env.ADMIN_INITIAL_PASSWORD;
  if (email && pass) {
    if (pass.length < 12) throw new Error("ADMIN_INITIAL_PASSWORD must be at least 12 characters.");
    const res = await AdminUser.updateOne({ email }, { $setOnInsert: { email, name: "Administrator", role: "owner", passwordHash: await bcrypt.hash(pass, 12) } }, { upsert: true });
    console.log(`  admin ${email}: ${res.upsertedCount ? "created" : "already exists (password unchanged)"}`);
  } else {
    console.log("  admin: skipped (set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD, or run npm run create-admin)");
  }

  await mongoose.disconnect();
  console.log("Done.");
}

main().catch(async (e) => {
  console.error("Seed failed:", e.message);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
