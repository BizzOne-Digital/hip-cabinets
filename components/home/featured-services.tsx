import Image from "next/image";
import Link from "next/link";
import type { ServiceItem } from "@/types/content";
import { ArrowNudge } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Stagger, StaggerItem } from "@/components/ui/motion";

export function ServiceCards({ services }: { services: ServiceItem[] }) {
  return (
    <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
      {services.map((s) => (
        <StaggerItem as="article" key={s.slug} className="h-full">
          <Link href={`/services#${s.slug}`} className="group/card flex h-full flex-col overflow-hidden rounded-[24px] border border-line bg-white shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src={s.image} alt={s.imageAlt || s.title} fill sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover/card:scale-[1.05]" unoptimized={s.image.startsWith("/api/uploads/")} />
</div>
<span className="relative z-10 -mb-7 -mt-7 ml-6 grid size-14 place-items-center rounded-2xl border-4 border-white bg-navy text-sky">
  <Icon name={s.icon} className="size-6" />
</span>
            <div className="flex flex-1 flex-col px-6 pb-7 pt-10">
              <h3 className="h-card">{s.title}</h3>
              <p className="mt-3 flex-1">{s.shortDescription}</p>
              <span className="mt-6 inline-flex items-center gap-2 font-heading font-bold text-navy group-hover/card:text-sky-600">
                Learn More <ArrowNudge />
              </span>
            </div>
          </Link>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
