import { AdminHeading } from "@/components/admin/admin-shell";
import { MediaLibrary } from "@/components/admin/media-library";

export default function Page() {
  return (
    <>
      <AdminHeading title="Media Library" description="All images uploaded through the admin, stored securely in the database. Images in use cannot be deleted." />
      <MediaLibrary />
    </>
  );
}
