import {
  Bath, BadgeCheck, Brush, CalendarDays, ChefHat, CircleDot, ClipboardCheck, Clock, DoorOpen, Gem, Hammer, Home, Layers,
  Library, MapPin, Paintbrush, Palette, PanelsTopLeft, Ruler, ShieldCheck, Sparkles, SprayCan, Star, ThumbsUp, Wrench,
  type LucideIcon,
} from "lucide-react";

/** Icons selectable by name in the admin. Unknown names fall back to a check badge. */
export const ICONS: Record<string, LucideIcon> = {
  calendar: CalendarDays,
  shield: ShieldCheck,
  diamond: Gem,
  "map-pin": MapPin,
  "chef-hat": ChefHat,
  bath: Bath,
  library: Library,
  wrench: Wrench,
  palette: Palette,
  "spray-can": SprayCan,
  paintbrush: Paintbrush,
  "door-open": DoorOpen,
  sparkles: Sparkles,
  "circle-dot": CircleDot,
  layers: Layers,
  brush: Brush,
  "panels-top-left": PanelsTopLeft,
  "clipboard-check": ClipboardCheck,
  check: BadgeCheck,
  clock: Clock,
  hammer: Hammer,
  home: Home,
  ruler: Ruler,
  star: Star,
  "thumbs-up": ThumbsUp,
};

export const ICON_NAMES = Object.keys(ICONS);

export function Icon({ name, className, strokeWidth = 1.75 }: { name: string; className?: string; strokeWidth?: number }) {
  const C = ICONS[name] ?? BadgeCheck;
  return <C className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
