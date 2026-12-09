import { AdminHeading } from "@/components/admin/admin-shell";
import { SubmissionsManager } from "@/components/admin/submissions-manager";

export default function Page() {
  return (
    <>
      <AdminHeading title="Messages" description="Contact form messages. Opening a message marks it as read." />
      <SubmissionsManager kind="messages" />
    </>
  );
}
