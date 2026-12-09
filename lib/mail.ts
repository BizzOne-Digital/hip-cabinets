import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { siteUrl } from "@/lib/utils";

let transporter: Transporter | null = null;

export function isMailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && process.env.FROM_EMAIL);
}

function getTransporter() {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT || 587);
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

export type MailResult = "sent" | "skipped" | "failed";

/** Sends an email. Never throws: failures are returned so the caller can record them. */
export async function sendMail(opts: { to: string; subject: string; html: string; text: string; replyTo?: string }): Promise<{ status: MailResult; error?: string }> {
  if (!isMailConfigured()) return { status: "skipped", error: "SMTP not configured" };
  if (!opts.to) return { status: "skipped", error: "No recipient" };
  try {
    await getTransporter().sendMail({ from: process.env.FROM_EMAIL, ...opts });
    return { status: "sent" };
  } catch (err) {
    console.error("[mail] send failed:", (err as Error).message);
    return { status: "failed", error: "Email delivery failed" };
  }
}

export function notificationRecipient() {
  return process.env.NOTIFICATION_EMAIL || process.env.ADMIN_EMAIL || "";
}

const esc = (s: string) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

type Row = [label: string, value: string | undefined];

/** Branded, table-based layout for wide email client support. */
export function layout(opts: { heading: string; intro: string; rows?: Row[]; cta?: { label: string; href: string }; footer?: string }) {
  const rows = (opts.rows ?? []).filter(([, v]) => v);
  const html = `<!doctype html><html><body style="margin:0;background:#f4fafd;font-family:Arial,Helvetica,sans-serif;color:#012536">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4fafd;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dce8ee">
<tr><td style="background:#012536;padding:24px 28px"><div style="font-size:22px;font-weight:800;color:#ffffff;letter-spacing:.5px">HIP <span style="color:#87d9f6">CABINET PAINTING</span></div><div style="color:#87d9f6;font-size:12px;margin-top:4px">Your Cabinets. Only Cooler.</div></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 12px;font-size:22px;color:#012536">${esc(opts.heading)}</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#526674">${esc(opts.intro)}</p>
${rows.length ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">${rows
    .map(([l, v]) => `<tr><td style="padding:8px 10px;border-bottom:1px solid #dce8ee;color:#526674;width:40%;vertical-align:top">${esc(l)}</td><td style="padding:8px 10px;border-bottom:1px solid #dce8ee;color:#012536;white-space:pre-wrap">${esc(v!)}</td></tr>`)
    .join("")}</table>` : ""}
${opts.cta ? `<p style="margin:24px 0 0"><a href="${esc(opts.cta.href)}" style="display:inline-block;background:#87d9f6;color:#012536;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:12px">${esc(opts.cta.label)}</a></p>` : ""}
</td></tr>
<tr><td style="background:#eaf7fc;padding:16px 28px;font-size:12px;color:#526674">${esc(opts.footer ?? "HIP Cabinet Painting · Serving Simcoe County")}</td></tr>
</table></td></tr></table></body></html>`;
  const text = [opts.heading, "", opts.intro, "", ...rows.map(([l, v]) => `${l}: ${v}`), opts.cta ? `\n${opts.cta.label}: ${opts.cta.href}` : ""].join("\n");
  return { html, text };
}

export const adminLink = (path: string) => `${siteUrl()}${path}`;
