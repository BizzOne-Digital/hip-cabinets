import { Mail, MapPin, Phone } from "lucide-react";
import type { Settings } from "@/types/content";
import { telHref } from "@/lib/utils";
import { FacebookIcon, InstagramIcon } from "./social-icons";

export function TopBar({ settings }: { settings: Settings }) {
  return (
    <div className="bg-navy text-white">
      <div className="container-x flex h-10 items-center justify-between gap-4 text-[13px] lg:h-[42px] lg:justify-end lg:gap-10 lg:pl-[220px] xl:pl-[260px]">
        <p className="hidden items-center gap-2 md:flex">
          <MapPin className="size-4 text-sky" aria-hidden="true" />
          {settings.serviceAreaLabel}
        </p>
        <a href={telHref(settings.phone)} className="flex items-center gap-2 font-semibold transition-colors hover:text-sky">
          <Phone className="size-4 text-sky" aria-hidden="true" />
          <span>{settings.phone}</span>
        </a>
        <a href={`mailto:${settings.email}`} className="hidden items-center gap-2 transition-colors hover:text-sky sm:flex">
          <Mail className="size-4 text-sky" aria-hidden="true" />
          {settings.email}
        </a>
        <div className="flex items-center gap-1">
          {settings.facebookUrl && (
            <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="HIP Cabinet Painting on Facebook" className="grid size-8 place-items-center rounded-full transition-colors hover:bg-white/10 hover:text-sky">
              <FacebookIcon className="size-[18px]" />
            </a>
          )}
          {settings.instagramUrl && (
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label="HIP Cabinet Painting on Instagram" className="grid size-8 place-items-center rounded-full transition-colors hover:bg-white/10 hover:text-sky">
              <InstagramIcon className="size-[18px]" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
