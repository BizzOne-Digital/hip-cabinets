import { AdminHeading } from "@/components/admin/admin-shell";
import { SubmissionsManager } from "@/components/admin/submissions-manager";

export default function Page() {
  return (
    <>
      <AdminHeading title="Bookings" description="Appointment requests. Confirm, reschedule or cancel; the customer can be emailed automatically." />
      <SubmissionsManager kind="bookings" />
    </>
  );
}
