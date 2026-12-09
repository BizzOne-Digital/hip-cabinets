import type { ProcessItem } from "@/types/content";
import { Icon } from "@/components/ui/icon";
import { Stagger, StaggerItem } from "@/components/ui/motion";

/** Desktop: 5 x 2 grid with connecting lines. Mobile: vertical timeline. */
export function ProcessTimeline({ steps }: { steps: ProcessItem[] }) {
  return (
    <Stagger as="ol" className="relative grid gap-0 md:grid-cols-2 md:gap-x-8 md:gap-y-10 lg:grid-cols-5 lg:gap-x-6 lg:gap-y-14">
      {steps.map((s, i) => (
        <StaggerItem as="li" key={s.id} className="relative flex gap-5 pb-8 last:pb-0 md:block md:pb-0 md:text-center">
          {/* connectors */}
          {i < steps.length - 1 && <span className="absolute left-[27px] top-14 h-[calc(100%-56px)] w-[3px] rounded bg-sky md:hidden" aria-hidden="true" />}
          {(i + 1) % 5 !== 0 && i < steps.length - 1 && <span className="absolute left-[calc(50%+36px)] top-7 hidden h-[3px] w-[calc(100%-48px)] rounded bg-sky lg:block" aria-hidden="true" />}
          <span className="relative z-10 grid size-14 shrink-0 place-items-center rounded-full bg-navy font-heading text-lg font-extrabold text-white ring-[6px] ring-sky-100 md:mx-auto">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="md:mt-5">
            <span className="mb-2 hidden size-10 place-items-center rounded-xl bg-white text-sky-600 shadow-card md:mx-auto md:grid">
              <Icon name={s.icon} className="size-5" />
            </span>
            <h3 className="font-heading text-[17px] font-bold">{s.title}</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed">{s.description}</p>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
