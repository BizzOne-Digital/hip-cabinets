import type { NextRequest } from "next/server";
import { contactSchema } from "@/lib/validation/forms";
import { guardSubmission, isDuplicateKeyError } from "@/lib/submissions";
import { jsonError, jsonOk, makeReference } from "@/lib/security";
import { ContactMessage } from "@/models/ContactMessage";
import { adminLink, layout, notificationRecipient, sendMail } from "@/lib/mail";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const guard = await guardSubmission(req, contactSchema, "contact");
  if (guard.error) return guard.error;
  const { website: _w, startedAt: _s, submissionKey, ...data } = guard.data;

  if (submissionKey) {
    const existing = await ContactMessage.findOne({ submissionKey }).select("reference").lean<{ reference: string }>();
    if (existing) return jsonOk({ reference: existing.reference, duplicate: true });
  }
  let doc;
  try {
    doc = await ContactMessage.create({ ...data, submissionKey, reference: makeReference("M"), ipHash: guard.ipHash });
  } catch (err) {
    if (isDuplicateKeyError(err)) return jsonOk({ reference: "RECEIVED", duplicate: true });
    console.error("[contact] save failed", (err as Error).message);
    return jsonError("We could not send your message. Please try again or call us.", 500);
  }

  const mail = layout({
    heading: "New contact message",
    intro: `${data.name} sent a message: "${data.subject}".`,
    rows: [["Reference", doc.reference], ["Name", data.name], ["Email", data.email], ["Phone", data.phone], ["Subject", data.subject], ["Message", data.message]],
    cta: { label: "Open in admin", href: adminLink("/admin/messages") },
  });
  const b = await sendMail({ to: notificationRecipient(), subject: `New message: ${data.subject}`, ...mail, replyTo: data.email });
  await ContactMessage.updateOne({ _id: doc._id }, { notification: { business: b.status, error: b.error } });
  return jsonOk({ reference: doc.reference }, 201);
}
