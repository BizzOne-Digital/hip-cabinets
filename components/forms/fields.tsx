"use client";

import { forwardRef, useId } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const control = "w-full rounded-xl border bg-white px-4 text-[15px] text-navy placeholder:text-body/60 transition-colors focus:border-sky-600 focus:outline-none focus:ring-4 focus:ring-sky/30 disabled:bg-mist";

type BaseProps = { label: string; error?: string; required?: boolean; hint?: string; className?: string };

function Wrap({ id, label, error, required, hint, className, children }: BaseProps & { id: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-navy">
        {label}
        {required ? <span className="text-red-600" aria-hidden="true"> *</span> : <span className="font-normal text-body"> (optional)</span>}
      </label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="mt-1 text-xs text-body">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}

const aria = (id: string, error?: string, hint?: string, required?: boolean) => ({
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
  "aria-required": required || undefined,
});

export const TextField = forwardRef<HTMLInputElement, BaseProps & React.InputHTMLAttributes<HTMLInputElement>>(function TextField({ label, error, required, hint, className, ...props }, ref) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} required={required} hint={hint} className={className}>
      <input ref={ref} id={id} className={cn(control, "h-12", error ? "border-red-400" : "border-line")} {...aria(id, error, hint, required)} {...props} />
    </Wrap>
  );
});

export const TextArea = forwardRef<HTMLTextAreaElement, BaseProps & React.TextareaHTMLAttributes<HTMLTextAreaElement>>(function TextArea({ label, error, required, hint, className, ...props }, ref) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} required={required} hint={hint} className={className}>
      <textarea ref={ref} id={id} rows={5} className={cn(control, "resize-y py-3", error ? "border-red-400" : "border-line")} {...aria(id, error, hint, required)} {...props} />
    </Wrap>
  );
});

export const SelectField = forwardRef<HTMLSelectElement, BaseProps & React.SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { value: string; label: string })[]; placeholder?: string }>(function SelectField(
  { label, error, required, hint, className, options, placeholder = "Select an option", ...props },
  ref
) {
  const id = useId();
  return (
    <Wrap id={id} label={label} error={error} required={required} hint={hint} className={className}>
      <select ref={ref} id={id} className={cn(control, "h-12 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23012536%22 stroke-width=%222%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:18px] bg-[right_14px_center] bg-no-repeat pr-10", error ? "border-red-400" : "border-line")} {...aria(id, error, hint, required)} {...props}>
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const v = typeof o === "string" ? { value: o, label: o } : o;
          return <option key={v.value} value={v.value}>{v.label}</option>;
        })}
      </select>
    </Wrap>
  );
});

export const ConsentField = forwardRef<HTMLInputElement, { error?: string } & React.InputHTMLAttributes<HTMLInputElement>>(function ConsentField({ error, ...props }, ref) {
  const id = useId();
  return (
    <div>
      <div className="flex items-start gap-3">
        <input ref={ref} id={id} type="checkbox" className="mt-1 size-5 shrink-0 accent-navy" aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-error` : undefined} aria-required {...props} />
        <label htmlFor={id} className="text-sm">
          I agree that HIP Cabinet Painting may use my details to respond to this request, as described in the{" "}
          <a href="/privacy" target="_blank" className="font-semibold text-navy underline decoration-sky decoration-2 underline-offset-2">Privacy Policy</a>.
          <span className="text-red-600" aria-hidden="true"> *</span>
        </label>
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-red-700"><AlertCircle className="size-4" aria-hidden="true" /> {error}</p>}
    </div>
  );
});

/** Hidden honeypot that real visitors never see or fill. */
export function Honeypot({ register }: { register: object }) {
  return (
    <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" tabIndex={-1} autoComplete="off" {...register} />
      </label>
    </div>
  );
}
