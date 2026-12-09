import { pageMetadata } from "@/lib/page-meta";
import { LegalPage } from "@/components/shared/legal-page";

export const revalidate = 3600;
export const generateMetadata = pageMetadata("privacy", "Privacy Policy");

export default function PrivacyPage() {
  return <LegalPage slug="privacy" crumb="Privacy Policy" />;
}
