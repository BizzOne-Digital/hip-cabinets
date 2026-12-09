"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "./dialogs";
import { inputCls } from "./field-renderer";

export function PasswordForm() {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) return toast.error("New passwords do not match.");
    setBusy(true);
    const d = await api<{ message?: string }>("/api/auth/password", { method: "POST", body: JSON.stringify(form) });
    setBusy(false);
    if (!d.success) return toast.error(d.error ?? "Could not update password.");
    toast.success(d.message ?? "Password updated.");
    setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };
  const field = (key: keyof typeof form, label: string, auto: string) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-navy">{label}</span>
      <input type="password" required autoComplete={auto} className={inputCls} value={form[key]} onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
    </label>
  );
  return (
    <form onSubmit={submit} className="max-w-md space-y-4 rounded-2xl border border-line bg-white p-6">
      <h2 className="font-heading text-lg font-bold">Change password</h2>
      {field("currentPassword", "Current password", "current-password")}
      {field("newPassword", "New password (12+ characters, letters and numbers)", "new-password")}
      {field("confirmPassword", "Confirm new password", "new-password")}
      <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60">
        {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />} Update password
      </button>
    </form>
  );
}
