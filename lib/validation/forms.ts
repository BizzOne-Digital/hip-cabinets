import { z } from "zod";

const phoneRe = /^[+()\d\s.-]{7,20}$/;
const trimmed = (max: number) => z.string().trim().max(max);

/** Anti-spam fields shared by every public form. */
export const antiSpam = {
  website: z.string().max(0, "Invalid submission").optional().or(z.literal("")),
  startedAt: z.number().int().optional(),
  submissionKey: z.string().uuid().optional(),
};

export const quoteSchema = z.object({
  fullName: trimmed(100).min(2, "Please enter your full name"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(160),
  phone: z.string().trim().regex(phoneRe, "Please enter a valid phone number"),
  city: trimmed(100).min(2, "Please enter your city or service location"),
  postalCode: trimmed(10).regex(/^$|^[A-Za-z]\d[A-Za-z][ -]?\d[A-Za-z]\d$/, "Please enter a valid Canadian postal code"),
  serviceType: trimmed(80).min(1, "Please choose a service"),
  doorCount: trimmed(40),
  cabinetMaterial: trimmed(80),
  preferredColour: trimmed(80),
  timeframe: trimmed(60),
  details: trimmed(3000),
  consent: z.literal(true, { errorMap: () => ({ message: "Please agree to the privacy terms to continue" }) }),
  ...antiSpam,
});
export type QuoteInput = z.infer<typeof quoteSchema>;

export const contactSchema = z.object({
  name: trimmed(100).min(2, "Please enter your name"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(160),
  phone: z.string().trim().regex(/^$|^[+()\d\s.-]{7,20}$/, "Please enter a valid phone number"),
  subject: trimmed(140).min(2, "Please add a subject"),
  message: trimmed(4000).min(10, "Please write a short message (at least 10 characters)"),
  ...antiSpam,
});
export type ContactInput = z.infer<typeof contactSchema>;

export const bookingSchema = z.object({
  fullName: trimmed(100).min(2, "Please enter your full name"),
  email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(160),
  phone: z.string().trim().regex(phoneRe, "Please enter a valid phone number"),
  location: trimmed(100).min(2, "Please enter your city or postal code"),
  service: trimmed(80).min(1, "Please choose a service"),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a date"),
  preferredTime: z.string().regex(/^\d{2}:\d{2}$/, "Please choose a time"),
  notes: trimmed(2000),
  consent: z.literal(true, { errorMap: () => ({ message: "Please agree to the privacy terms to continue" }) }),
  ...antiSpam,
});
export type BookingInput = z.infer<typeof bookingSchema>;

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password").max(200),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .min(12, "Use at least 12 characters")
      .max(200)
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
