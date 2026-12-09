import type { NextRequest } from "next/server";
import { bookingSchema } from "@/lib/validation/forms";
import { guardSubmission, isDuplicateKeyError } from "@/lib/submissions";
import { jsonError, jsonOk, makeReference } from "@/lib/security";
import { Booking } from "@/models/Booking";
import { adminLink, layout, notificationRecipient, sendMail } from "@/lib/mail";
import { getSettings } from "@/lib/data/public";
import { formatLongDate, formatTime, isDateAvailable, timeSlots, torontoNow } from "@/lib/booking";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const guard = await guardSubmission(req, bookingSchema, "booking");
  if (guard.error) return guard.error;
  const { website: _w, startedAt: _s, submissionKey, ...data } = guard.data;

  const settings = await getSettings();
  if (!isDateAvailable(data.preferredDate, settings.booking, torontoNow())) {
    return jsonError("That date is not available for appointments. Please choose another date.", 422, { fieldErrors: { preferredDate: ["Please choose an available date"] } });
  }
  if (!timeSlots(data.preferredDate, settings.booking).includes(data.preferredTime)) {
    return jsonError("That time is outside our appointment hours.", 422, { fieldErrors: { preferredTime: ["Please choose an available time"] } });
  }

  if (submissionKey) {
    const existing = await Booking.findOne({ submissionKey }).select("reference").lean<{ reference: string }>();
    if (existing) return jsonOk({ reference: existing.reference, duplicate: true });
  }
  let doc;
  try {
    doc = await Booking.create({ ...data, submissionKey, reference: makeReference("B"), ipHash: guard.ipHash });
  } catch (err) {
    if (isDuplicateKeyError(err)) return jsonOk({ reference: "RECEIVED", duplicate: true });
    console.error("[bookings] save failed", (err as Error).message);
    return jsonError("We could not save your booking request. Please try again or call us.", 500);
  }

  const when = `${formatLongDate(data.preferredDate)} at ${formatTime(data.preferredTime)}`;
  const rows: [string, string][] = [["Reference", doc.reference], ["Name", data.fullName], ["Email", data.email], ["Phone", data.phone], ["Location", data.location], ["Service", data.service], ["Requested time", when], ["Notes", data.notes]];
  const biz = layout({ heading: "New booking request", intro: `${data.fullName} requested an appointment on ${when}.`, rows, cta: { label: "Review booking", href: adminLink("/admin/bookings") } });
  const cust = layout({
    heading: "Your appointment request is pending",
    intro: `Thanks ${data.fullName.split(" ")[0]}! We received your request for ${when}. This is not yet confirmed. We will contact you to confirm the appointment or suggest another time. Your reference is ${doc.reference}.`,
    rows: rows.slice(5, 7),
    footer: `${settings.businessName} · ${settings.phone} · ${settings.email}`,
  });
  const [b, c] = await Promise.all([
    sendMail({ to: notificationRecipient(), subject: `New booking request ${doc.reference} – ${data.fullName}`, ...biz, replyTo: data.email }),
    sendMail({ to: data.email, subject: `Appointment request received (${doc.reference})`, ...cust }),
  ]);
  await Booking.updateOne({ _id: doc._id }, { notification: { business: b.status, customer: c.status, error: b.error || c.error } });
  return jsonOk({ reference: doc.reference }, 201);
}
