import Image from "next/image";
import { Send } from "lucide-react";
import { ArrowNudge, ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/motion";

export function CtaBand({ heading, text, buttonLabel, buttonHref, image }: { heading: string; text: string; buttonLabel: string; buttonHref: string; image?: string }) {
  return (
    <Reveal className="container-x">
      <div className="relative isolate overflow-hidden rounded-[28px] bg-navy shadow-lift">
        {image && (
          <div className="absolute inset-y-0 left-0 -z-10 hidden w-[30%] md:block">
            <Image src={image} alt="" fill sizes="30vw" className="object-cover" unoptimized={image.startsWith("/api/uploads/")} />
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(1_37_54/0.55),rgb(1_37_54/1))]" />
          </div>
        )}
        <div className="grid items-center gap-6 px-6 py-10 sm:px-10 md:grid-cols-[30%_1fr_auto] md:gap-8 md:px-0 md:py-12 md:pr-12">
          <div className="hidden justify-end md:flex">
            <svg viewBox="0 0 64 64" className="size-16 text-sky" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <rect x="6" y="8" width="52" height="48" rx="4" />
              <path d="M32 8v48M24 26v12M40 26v12" strokeLinecap="round" />
            </svg>
          </div>
          <div className="md:border-l md:border-white/20 md:pl-8">
            <h2 className="text-white" style={{ fontSize: "clamp(1.5rem,1.1rem + 1.4vw,2.35rem)", fontWeight: 800 }}>{heading}</h2>
            <p className="mt-2 text-white/80">{text}</p>
          </div>
          <ButtonLink href={buttonHref} size="lg" className="w-full md:w-auto">
            <Send className="size-5" aria-hidden="true" />
            {buttonLabel}
            <ArrowNudge />
          </ButtonLink>
        </div>
      </div>
    </Reveal>
  );
}
