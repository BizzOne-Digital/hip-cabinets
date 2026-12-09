import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Admin Login | HIP Cabinet Painting", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center bg-[linear-gradient(160deg,#0a3a50,#012536)] px-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-lift sm:p-10">
        <div className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-xl border-2 border-sky bg-navy font-heading text-sm font-extrabold text-white">HIP</span>
          <div>
            <h1 className="font-heading text-xl font-extrabold">Admin Sign In</h1>
            <p className="text-sm">HIP Cabinet Painting</p>
          </div>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
