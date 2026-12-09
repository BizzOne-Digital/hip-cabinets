"use client";

import { useCallback, useRef, useState } from "react";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

function newKey() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (Math.random() * 16) >> (+c / 4)).toString(16));
}

/** Submits JSON with an idempotency key and fill-time marker; maps server field errors back to the form. */
export function useSubmit<T extends FieldValues>(endpoint: string, setError: UseFormSetError<T>) {
  const [reference, setReference] = useState<string | null>(null);
  const key = useRef(newKey());
  const startedAt = useRef(Date.now());
  const inFlight = useRef(false);

  const submit = useCallback(
    async (values: T) => {
      if (inFlight.current) return;
      inFlight.current = true;
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...values, submissionKey: key.current, startedAt: startedAt.current }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
          if (data.fieldErrors) {
            for (const [field, msgs] of Object.entries(data.fieldErrors as Record<string, string[]>)) {
              if (msgs?.[0]) setError(field as Path<T>, { message: msgs[0] });
            }
          }
          toast.error(data.error || "Something went wrong. Please try again or call us.");
          return;
        }
        setReference(data.reference);
        toast.success("Thank you! Your request has been received.");
      } catch {
        toast.error("Network error. Please check your connection and try again.");
      } finally {
        inFlight.current = false;
      }
    },
    [endpoint, setError]
  );

  const reset = useCallback(() => {
    key.current = newKey();
    startedAt.current = Date.now();
    setReference(null);
  }, []);

  return { submit, reference, reset };
}
