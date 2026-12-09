import type { NextRequest } from "next/server";
import { quoteSchema } from "@/lib/validation/forms";
import { guardSubmission, isDuplicateKeyError } from "@/lib/submissions";
import { jsonError, jsonOk, makeReference } from "@/lib/security";
import { QuoteRequest } from "@/models/QuoteRequest";
import { adminLink, layout, notificationRecipient, sendMail } from "@/lib/mail";
import { getSettings } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const guard = await guardSubmission(req, quoteSchema, "quote");
  if (guard.error) return guard.error;
  const { website: _w, startedAt: _s, submissionKey, ...data } = guard.data;

  if (submissionKey) {
    const existing = await QuoteRequest.findOne({ submissionKey }).select("reference").lean<{ reference: string }>();
    if (existing) return jsonOk({ reference: existing.reference, duplicate: true });
  }

  let doc;
  try {
    doc = await QuoteRequest.create({ ...data, submissionKey, reference: makeReference("Q"), ipHash: guard.ipHash });
  } catch (err) {
    if (isDuplicateKeyError(err) && submissionKey) {
      const existing = await QuoteRequest.findOne({ submissionKey }).select("reference").lean<{ reference: string }>();
      if (existing) return jsonOk({ reference: existing.reference, duplicate: true });
    }
    console.error("[quotes] save failed", (err as Error).message);
    return jsonError("We could not save your request. Please try again or call us.", 500);
  }

  const settings = await getSettings();
  const rows: [string, string][] = [
    ["Reference", doc.reference],
    ["Name", data.fullName],
    ["Email", data.email],
    ["Phone", data.phone],
    ["Location", data.city],
    ["Postal code", data.postalCode],
    ["Service", data.serviceType],
    ["Doors & drawers", data.doorCount],
    ["Cabinet material", data.cabinetMaterial],
    ["Preferred colour", data.preferredColour],
    ["Timeframe", data.timeframe],
    ["Details", data.details],
  ];
  const biz = layout({ heading: "New quote request", intro: `${data.fullName} requested a quote for ${data.serviceType}.`, rows, cta: { label: "Open in admin", href: adminLink("/admin/quotes") } });
  const cust = layout({
    heading: "We received your quote request",
    intro: `Thanks ${data.fullName.split(" ")[0]}! We have received your cabinet painting quote request and will contact you soon. Your reference is ${doc.reference}.`,
    rows: rows.slice(5),
    footer: `${settings.businessName} · ${settings.phone} · ${settings.email}`,
  });
  const [b, c] = await Promise.all([
    sendMail({ to: notificationRecipient(), subject: `New quote request ${doc.reference} – ${data.fullName}`, ...biz, replyTo: data.email }),
    sendMail({ to: data.email, subject: `Your quote request with ${settings.businessName} (${doc.reference})`, ...cust }),
  ]);
  await QuoteRequest.updateOne({ _id: doc._id }, { notification: { business: b.status, customer: c.status, error: b.error || c.error } });

  return jsonOk({ reference: doc.reference }, 201);
}
