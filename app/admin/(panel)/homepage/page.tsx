import { AdminHeading } from "@/components/admin/admin-shell";
import { DocumentForm } from "@/components/admin/document-form";

export default function Page() {
  return (
    <>
      <AdminHeading title="Homepage" description="Edit every homepage section, images, visibility and order. Changes go live when you save." action={<a href="/" target="_blank" className="text-sm font-semibold text-navy underline decoration-sky decoration-2 underline-offset-4">Preview homepage</a>} />
      <DocumentForm doc="homepage" />
    </>
  );
}
