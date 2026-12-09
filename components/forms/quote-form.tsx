"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { quoteSchema, type QuoteInput } from "@/lib/validation/forms";
import { SERVICE_TYPE_OPTIONS } from "@/lib/content/defaults";
import { buttonClass } from "@/components/ui/button";
import { ConsentField, Honeypot, SelectField, TextArea, TextField } from "./fields";
import { useSubmit } from "./use-submit";
import { SuccessPanel } from "./success-panel";

const empty: Partial<QuoteInput> = { fullName: "", email: "", phone: "", city: "", postalCode: "", serviceType: "", doorCount: "", cabinetMaterial: "", preferredColour: "", timeframe: "", details: "", website: "" };

export function QuoteForm({ defaultService = "" }: { defaultService?: string }) {
  const { register, handleSubmit, setError, reset: resetForm, formState: { errors, isSubmitting } } = useForm<QuoteInput>({
    resolver: zodResolver(quoteSchema),
    defaultValues: { ...empty, serviceType: defaultService } as QuoteInput,
  });
  const { submit, reference, reset } = useSubmit<QuoteInput>("/api/quotes", setError);

  if (reference)
    return (
      <SuccessPanel title="Quote request received" reference={reference} onReset={() => { reset(); resetForm(); }}>
        <p>Thank you. We will review your project details and contact you shortly to discuss your quote. A confirmation has been sent to your email if email delivery is available.</p>
      </SuccessPanel>
    );

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <p className="text-sm sm:col-span-2">Fields marked <span className="text-red-600">*</span> are required.</p>
      <TextField label="Full name" required autoComplete="name" error={errors.fullName?.message} {...register("fullName")} />
      <TextField label="Email address" required type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField label="Phone number" required type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
      <TextField label="City or service location" required autoComplete="address-level2" placeholder="e.g. Barrie" error={errors.city?.message} {...register("city")} />
      <TextField label="Postal code" autoComplete="postal-code" placeholder="L4M 1A1" error={errors.postalCode?.message} {...register("postalCode")} />
      <SelectField label="Service type" required options={SERVICE_TYPE_OPTIONS} error={errors.serviceType?.message} {...register("serviceType")} />
      <SelectField label="Approx. number of doors & drawers" options={["Under 15", "15–25", "26–40", "41–60", "More than 60", "Not sure"]} error={errors.doorCount?.message} {...register("doorCount")} />
      <SelectField label="Existing cabinet material" options={["Solid wood (e.g. oak, maple)", "MDF", "Thermofoil / laminate", "Previously painted", "Not sure"]} error={errors.cabinetMaterial?.message} {...register("cabinetMaterial")} />
      <TextField label="Preferred cabinet colour" placeholder="e.g. White, navy, two-tone" error={errors.preferredColour?.message} {...register("preferredColour")} />
      <SelectField label="Preferred project timeframe" options={["As soon as possible", "Within 1 month", "1–3 months", "3+ months", "Just exploring"]} error={errors.timeframe?.message} {...register("timeframe")} />
      <TextArea className="sm:col-span-2" label="Additional project details" placeholder="Tell us about your cabinets, any hardware changes, and the look you want." error={errors.details?.message} {...register("details")} />
      <div className="sm:col-span-2">
        <ConsentField error={errors.consent?.message} {...register("consent")} />
      </div>
      <Honeypot register={register("website")} />
      <div className="sm:col-span-2">
        <button type="submit" disabled={isSubmitting} className={buttonClass("navy", "lg", "w-full sm:w-auto")}>
          {isSubmitting ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-5" aria-hidden="true" />}
          {isSubmitting ? "Sending request..." : "Request My Free Quote"}
        </button>
      </div>
    </form>
  );
}
