"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck, Info, Loader2 } from "lucide-react";
import { bookingSchema, type BookingInput } from "@/lib/validation/forms";
import { SERVICE_TYPE_OPTIONS } from "@/lib/content/defaults";
import type { BookingSettings } from "@/types/content";
import { dateBounds, formatLongDate, formatTime, isDateAvailable, timeSlots } from "@/lib/booking";
import { buttonClass } from "@/components/ui/button";
import { ConsentField, Honeypot, SelectField, TextArea, TextField } from "./fields";
import { useSubmit } from "./use-submit";
import { SuccessPanel } from "./success-panel";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function BookingForm({ settings }: { settings: BookingSettings }) {
  const { register, handleSubmit, setError, watch, reset: resetForm, formState: { errors, isSubmitting } } = useForm<BookingInput>({
    resolver: zodResolver(
      bookingSchema.superRefine((v, ctx) => {
        if (v.preferredDate && !isDateAvailable(v.preferredDate, settings)) ctx.addIssue({ code: "custom", path: ["preferredDate"], message: "We are not taking appointments on that date. Please choose another." });
      })
    ),
    defaultValues: { fullName: "", email: "", phone: "", location: "", service: "", preferredDate: "", preferredTime: "", notes: "", website: "" },
  });
  const { submit, reference, reset } = useSubmit<BookingInput>("/api/bookings", setError);
  const bounds = useMemo(() => dateBounds(settings), [settings]);
  const date = watch("preferredDate");
  const available = date && isDateAvailable(date, settings);
  const slots = available ? timeSlots(date, settings) : [];
  const openDays = settings.hours.map((h, i) => (h.open ? DAYS[i] : null)).filter(Boolean);

  if (reference)
    return (
      <SuccessPanel title="Appointment request received" reference={reference} onReset={() => { reset(); resetForm(); }}>
        <p>
          Your request is <strong>pending</strong> and not yet confirmed. We will contact you to confirm your appointment or suggest another time. Please keep your reference number for your records.
        </p>
      </SuccessPanel>
    );

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <div className="flex gap-3 rounded-2xl border border-sky/60 bg-sky-100 p-4 text-sm text-navy sm:col-span-2">
        <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <p>{settings.note} Appointments are available {openDays.join(", ")}.</p>
      </div>
      <TextField label="Full name" required autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
      <TextField label="Email" required type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField label="Phone" required type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
      <TextField label="City or postal code" required error={errors.location?.message} {...register("location")} />
      <SelectField className="sm:col-span-2" label="Required service" required options={["Free consultation / assessment", ...SERVICE_TYPE_OPTIONS]} error={errors.service?.message} {...register("service")} />
      <TextField label="Preferred date" required type="date" min={bounds.min} max={bounds.max} hint={date && available ? formatLongDate(date) : undefined} error={errors.preferredDate?.message ?? (date && !available ? "We are not taking appointments on that date. Please choose another." : undefined)} {...register("preferredDate")} />
      <SelectField label="Preferred time" required disabled={!slots.length} placeholder={slots.length ? "Select a time" : "Choose a date first"} options={slots.map((t) => ({ value: t, label: formatTime(t) }))} error={errors.preferredTime?.message} {...register("preferredTime")} />
      <TextArea className="sm:col-span-2" label="Additional notes" placeholder="Anything we should know before the visit?" error={errors.notes?.message} {...register("notes")} />
      <div className="sm:col-span-2"><ConsentField error={errors.consent?.message} {...register("consent")} /></div>
      <Honeypot register={register("website")} />
      <div className="sm:col-span-2">
        <button type="submit" disabled={isSubmitting} className={buttonClass("navy", "lg", "w-full sm:w-auto")}>
          {isSubmitting ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <CalendarCheck className="size-5" aria-hidden="true" />}
          {isSubmitting ? "Sending request..." : "Request Appointment"}
        </button>
      </div>
    </form>
  );
}
