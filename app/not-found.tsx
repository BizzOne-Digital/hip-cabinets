import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center bg-mist px-5 text-center">
      <div>
        <p className="eyebrow">404</p>
        <h1 className="h-section mt-3">This page could not be found</h1>
        <p className="mt-3">The link may be outdated or the page may have moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className={buttonClass("navy")}>Back to Home</Link>
          <Link href="/get-a-quote" className={buttonClass("sky")}>Get a Quote</Link>
        </div>
      </div>
    </main>
  );
}
