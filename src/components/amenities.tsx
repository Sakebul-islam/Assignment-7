import {
  AirVentIcon,
  ArrowUpDownIcon,
  CarIcon,
  CctvIcon,
  CheckIcon,
  CookingPotIcon,
  FlameIcon,
  type LucideIcon,
  ShieldCheckIcon,
  WashingMachineIcon,
  WifiIcon,
  ZapIcon,
} from "lucide-react";
import { label } from "@/lib/format";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  WIFI: WifiIcon,
  LIFT: ArrowUpDownIcon,
  GENERATOR: ZapIcon,
  PARKING: CarIcon,
  AC: AirVentIcon,
  GAS: FlameIcon,
  SECURITY: ShieldCheckIcon,
  CCTV: CctvIcon,
  KITCHEN: CookingPotIcon,
  WASHING_MACHINE: WashingMachineIcon,
};

export function AmenityList({
  amenities,
  className,
}: {
  amenities: string[];
  className?: string;
}) {
  if (!amenities.length) {
    return (
      <p className="text-sm text-muted-foreground">No amenities listed.</p>
    );
  }
  return (
    <ul className={cn("grid gap-3 sm:grid-cols-2", className)}>
      {amenities.map((amenity) => {
        const Icon = ICONS[amenity] ?? CheckIcon;
        return (
          <li key={amenity} className="flex items-center gap-3 text-sm">
            <span className="flex size-9 items-center justify-center rounded-xl border bg-card">
              <Icon className="size-4" />
            </span>
            {label(amenity)}
          </li>
        );
      })}
    </ul>
  );
}
