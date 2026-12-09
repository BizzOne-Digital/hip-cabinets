import type { Benefit } from "@/types/content";
import { Icon } from "@/components/ui/icon";
import { Stagger, StaggerItem } from "@/components/ui/motion";

export function Benefits({ items }: { items: Benefit[] }) {
  return (
    <section aria-label="Why homeowners choose us" className="relative z-10 bg-white">
      <div className="container-x">
        <Stagger className="grid grid-cols-2 gap-x-4 gap-y-8 py-8 lg:grid-cols-4 lg:gap-0 lg:py-6">
          {items.map((b, i) => (
            <StaggerItem key={i} className="flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left lg:justify-center lg:border-l lg:border-line lg:px-6 lg:first:border-l-0">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-sky-100 text-navy">
                <Icon name={b.icon} className="size-7" />
              </span>
              <span>
                <span className="block font-heading text-base font-bold text-navy sm:text-lg">{b.title}</span>
                <span className="block text-sm">{b.text}</span>
              </span>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
