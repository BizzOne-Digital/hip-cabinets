"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { contactSchema, type ContactInput } from "@/lib/validation/forms";
import { buttonClass } from "@/components/ui/button";
import { Honeypot, TextArea, TextField } from "./fields";
import { useSubmit } from "./use-submit";
import { SuccessPanel } from "./success-panel";

export function ContactForm() {
  const { register, handleSubmit, setError, reset: resetForm, formState: { errors, isSubmitting } } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "", website: "" },
  });
  const { submit, reference, reset } = useSubmit<ContactInput>("/api/contact", setError);

  if (reference)
    return (
      <SuccessPanel title="Message sent" reference={reference} onReset={() => { reset(); resetForm(); }} resetLabel="Send another message">
        <p>Thanks for reaching out. We will get back to you as soon as possible.</p>
      </SuccessPanel>
    );

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="relative grid gap-5 sm:grid-cols-2">
      <TextField label="Name" required autoComplete="name" error={errors.name?.message} {...register("name")} />
      <TextField label="Email" required type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <TextField label="Phone" type="tel" autoComplete="tel" error={errors.phone?.message} {...register("phone")} />
      <TextField label="Subject" required error={errors.subject?.message} {...register("subject")} />
      <TextArea className="sm:col-span-2" label="Message" required error={errors.message?.message} {...register("message")} />
      <Honeypot register={register("website")} />
      <div className="sm:col-span-2">
        <button type="submit" disabled={isSubmitting} className={buttonClass("navy", "lg", "w-full sm:w-auto")}>
          {isSubmitting ? <Loader2 className="size-5 animate-spin" aria-hidden="true" /> : <Send className="size-5" aria-hidden="true" />}
          {isSubmitting ? "Sending..." : "Send Message"}
        </button>
      </div>
    </form>
  );
}
