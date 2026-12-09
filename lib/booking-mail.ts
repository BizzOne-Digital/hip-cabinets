import "server-only";
import { layout, sendMail } from "@/lib/mail";
import { getSettings } from "@/lib/data/public";
import { formatLongDate, formatTime } from "@/lib/booking";
import { Booking } from "@/models/Booking";

/** Emails the customer when a booking is confirmed, rescheduled or cancelled. Returns a status label. */
export async function notifyBookingChange(b: Record<string, unknown>) {
  const status = String(b.status);
  if (!["Confirmed", "Rescheduled", "Cancelled"].includes(status)) return "skipped";
  const settings = await getSettings();
  const date = String(b.confirmedDate || b.preferredDate);
  const time = String(b.confirmedTime || b.preferredTime);
  const when = `${formatLongDate(date)} at ${formatTime(time)}`;
  const first = String(b.fullName).split(" ")[0];
  const copy = {
    Confirmed: { subject: "Your appointment is confirmed", heading: "Your appointment is confirmed", intro: `Hi ${first}, your appointment with ${settings.businessName} is confirmed for ${when}.` },
    Rescheduled: { subject: "Your appointment has been rescheduled", heading: "Your appointment has been rescheduled", intro: `Hi ${first}, your appointment with ${settings.businessName} has been moved to ${when}. If this time does not work, please reply or call us.` },
    Cancelled: { subject: "Your appointment has been cancelled", heading: "Your appointment has been cancelled", intro: `Hi ${first}, your appointment request (${b.reference}) has been cancelled. Please contact us if you would like to arrange another time.` },
  }[status as "Confirmed" | "Rescheduled" | "Cancelled"];
  const mail = layout({
    heading: copy.heading,
    intro: copy.intro,
    rows: [["Reference", String(b.reference)], ["Service", String(b.service)]],
    footer: `${settings.businessName} · ${settings.phone} · ${settings.email}`,
  });
  const res = await sendMail({ to: String(b.email), subject: `${copy.subject} (${b.reference})`, ...mail });
  await Booking.updateOne({ _id: b._id }, { "notification.customer": res.status, ...(res.error ? { "notification.error": res.error } : {}) });
  return res.status;
}
