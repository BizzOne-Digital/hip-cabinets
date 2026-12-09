import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { WaveDivider } from "@/components/ui/dividers";

export function PageBanner({ eyebrow, title, subtitle, image, crumb }: { eyebrow?: string; title: string; subtitle?: string; image?: string; crumb: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy">
      {image && <Image src={image} alt="" fill priority sizes="100vw" className="-z-20 animate-hero-img object-cover" unoptimized={image.startsWith("/api/uploads/")} />}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgb(1_37_54/0.95)_0%,rgb(1_37_54/0.82)_45%,rgb(1_37_54/0.45)_100%)]" />
      <div className="container-x pb-24 pt-16 md:pb-32 md:pt-24">
        <nav aria-label="Breadcrumb" className="animate-hero-in">
          <ol className="flex items-center gap-2 text-sm text-white/75">
            <li><Link href="/" className="hover:text-sky">Home</Link></li>
            <li aria-hidden="true"><ChevronRight className="size-4" /></li>
            <li aria-current="page" className="font-semibold text-sky">{crumb}</li>
          </ol>
        </nav>
        {eyebrow && <p className="eyebrow mt-6 animate-hero-in text-sky [animation-delay:80ms]">{eyebrow}</p>}
        <h1 className="mt-3 max-w-3xl animate-hero-in text-white [animation-delay:140ms]" style={{ fontSize: "clamp(2rem,1.3rem + 3vw,3.75rem)", fontWeight: 800 }}>{title}</h1>
        {subtitle && <p className="lead mt-4 max-w-2xl animate-hero-in text-white/85 [animation-delay:220ms]">{subtitle}</p>}
      </div>
      <div className="absolute inset-x-0 bottom-[-1px]">
        <WaveDivider fill="#ffffff" />
      </div>
    </section>
  );
}
