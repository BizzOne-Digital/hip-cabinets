import { AdminHeading } from "@/components/admin/admin-shell";
import { DocumentForm } from "@/components/admin/document-form";
import { PasswordForm } from "@/components/admin/password-form";

export default function Page() {
  return (
    <>
      <AdminHeading title="Settings" description="Business details, branding, social links and booking availability." />
      <DocumentForm doc="settings" />
      <div className="mt-10">
        <PasswordForm />
      </div>
    </>
  );
}
