import { AdminHeading } from "@/components/admin/admin-shell";
import { CollectionManager } from "@/components/admin/collection-manager";
import { RESOURCE_UI } from "@/lib/admin/fields";

export default function Page() {
  const ui = RESOURCE_UI["service-areas"];
  return (
    <>
      <AdminHeading title={ui.title} description={ui.description} />
      <CollectionManager resource="service-areas" />
    </>
  );
}
