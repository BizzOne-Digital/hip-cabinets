import Link from "next/link";
import { AlertTriangle, CalendarCheck, CalendarClock, ClipboardList, Images, MailWarning, MessagesSquare, Sparkles } from "lucide-react";
import { connectDB } from "@/lib/db";
import { QuoteRequest } from "@/models/QuoteRequest";
import { Booking } from "@/models/Booking";
import { ContactMessage } from "@/models/ContactMessage";
import { GalleryProject } from "@/models/GalleryProject";
import { WebsiteSettings } from "@/models/WebsiteSettings";
import { AdminHeading } from "@/components/admin/admin-shell";
import { StatusBadge } from "@/components/admin/submissions-manager";
import { isMailConfigured } from "@/lib/mail";
import { formatDateTime } from "@/lib/utils";

type Recent = { _id: unknown; kind: string; href: string; name: string; detail: string; status: string; createdAt: Date; reference: string };

export default async function Dashboard() {
  await connectDB();
  const [quotes, newQuotes, bookings, pendingBookings, unread, published, failedMail, settings, rq, rb, rm] = await Promise.all([
    QuoteRequest.countDocuments(),
    QuoteRequest.countDocuments({ status: "New" }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: "Pending" }),
    ContactMessage.countDocuments({ status: "Unread" }),
    GalleryProject.countDocuments({ published: true }),
    Promise.all([
      QuoteRequest.countDocuments({ "notification.business": { $in: ["failed", "skipped"] }, status: "New" }),
      Booking.countDocuments({ "notification.business": { $in: ["failed", "skipped"] }, status: "Pending" }),
      ContactMessage.countDocuments({ "notification.business": { $in: ["failed", "skipped"] }, status: "Unread" }),
    ]).then((a) => a.reduce((x, y) => x + y, 0)),
    WebsiteSettings.findOne({ key: "main" }).select("logoUrl").lean<{ logoUrl?: string }>(),
    QuoteRequest.find().sort({ createdAt: -1 }).limit(5).select("fullName serviceType status createdAt reference").lean(),
    Booking.find().sort({ createdAt: -1 }).limit(5).select("fullName preferredDate status createdAt reference").lean(),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).select("name subject status createdAt reference").lean(),
  ]);

  const recent: Recent[] = [
    ...rq.map((d) => ({ _id: d._id, kind: "Quote", href: "/admin/quotes", name: d.fullName, detail: d.serviceType, status: d.status, createdAt: d.createdAt, reference: d.reference })),
    ...rb.map((d) => ({ _id: d._id, kind: "Booking", href: "/admin/bookings", name: d.fullName, detail: `Requested ${d.preferredDate}`, status: d.status, createdAt: d.createdAt, reference: d.reference })),
    ...rm.map((d) => ({ _id: d._id, kind: "Message", href: "/admin/messages", name: d.name, detail: d.subject, status: d.status, createdAt: d.createdAt, reference: d.reference })),
  ]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 8);

  const stats = [
    { label: "Total quote requests", value: quotes, icon: ClipboardList, href: "/admin/quotes" },
    { label: "New quote requests", value: newQuotes, icon: Sparkles, href: "/admin/quotes", hot: newQuotes > 0 },
    { label: "Total bookings", value: bookings, icon: CalendarCheck, href: "/admin/bookings" },
    { label: "Pending bookings", value: pendingBookings, icon: CalendarClock, href: "/admin/bookings", hot: pendingBookings > 0 },
    { label: "Unread messages", value: unread, icon: MessagesSquare, href: "/admin/messages", hot: unread > 0 },
    { label: "Published projects", value: published, icon: Images, href: "/admin/gallery" },
  ];

  const warnings = [
    !isMailConfigured() && "Email (SMTP) is not configured, so new requests are saved but no email notifications are sent. Check this dashboard regularly.",
    failedMail > 0 && `${failedMail} open request(s) did not trigger a business email. Please review them below.`,
    !settings?.logoUrl && "The original HIP logo has not been uploaded yet. Add it in Settings → Branding.",
    published === 0 && "No gallery projects are published. Add genuine client project photos in Gallery.",
  ].filter(Boolean) as string[];

  return (
    <>
      <AdminHeading title="Dashboard" description="Your leads, bookings and website status at a glance." />
      {warnings.length > 0 && (
        <ul className="mb-6 space-y-2">
          {warnings.map((w) => (
            <li key={w} className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              {w.startsWith("Email") ? <MailWarning className="size-5 shrink-0" aria-hidden="true" /> : <AlertTriangle className="size-5 shrink-0" aria-hidden="true" />} {w}
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(({ label, value, icon: I, href, hot }) => (
          <Link key={label} href={href} className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-5 transition-shadow hover:shadow-card">
            <span className={`grid size-12 place-items-center rounded-xl ${hot ? "bg-sky text-navy" : "bg-mist text-navy"}`}><I className="size-6" aria-hidden="true" /></span>
            <span>
              <span className="block font-heading text-3xl font-extrabold text-navy">{value}</span>
              <span className="text-sm">{label}</span>
            </span>
          </Link>
        ))}
      </div>
      <section className="mt-8 rounded-2xl border border-line bg-white">
        <h2 className="border-b border-line px-5 py-4 font-heading text-lg font-bold">Recent customer inquiries</h2>
        {recent.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm">No inquiries yet. New quote requests, bookings and messages will appear here.</p>
        ) : (
          <ul className="divide-y divide-line">
            {recent.map((r) => (
              <li key={String(r._id)}>
                <Link href={r.href} className="grid gap-1 px-5 py-3.5 hover:bg-mist sm:grid-cols-[90px_1fr_auto] sm:items-center sm:gap-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-600">{r.kind}</span>
                  <span className="min-w-0"><span className="font-semibold text-navy">{r.name}</span> <span className="text-sm">· {r.detail}</span></span>
                  <span className="flex items-center gap-3 text-xs"><span>{formatDateTime(r.createdAt)}</span><StatusBadge status={r.status} /></span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
