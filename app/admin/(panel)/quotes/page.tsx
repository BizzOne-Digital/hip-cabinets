import { AdminHeading } from "@/components/admin/admin-shell";
import { SubmissionsManager } from "@/components/admin/submissions-manager";

export default function Page() {
  return (
    <>
      <AdminHeading title="Quote Requests" description="Every quote request submitted on the website. Update the status as you follow up." />
      <SubmissionsManager kind="quotes" />
    </>
  );
}
