import { pageMetadata } from "@/lib/page-meta";
import { LegalPage } from "@/components/shared/legal-page";

export const revalidate = 3600;
export const generateMetadata = pageMetadata("terms", "Terms of Service");

export default function TermsPage() {
  return <LegalPage slug="terms" crumb="Terms of Service" />;
}
