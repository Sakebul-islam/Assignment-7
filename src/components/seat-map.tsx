import { cn } from "@/lib/utils";

// One tile per seat: taken (occupied), held (reserved for an approved applicant) or free
export function SeatMap({
  occupied,
  reserved,
  available,
}: {
  occupied: number;
  reserved: number;
  available: number;
}) {
  const seats = [
    ...Array.from({ length: occupied }, () => "taken" as const),
    ...Array.from({ length: reserved }, () => "held" as const),
    ...Array.from({ length: available }, () => "free" as const),
  ];

  return (
    <div className="grid gap-4">
      <ul className="flex flex-wrap gap-2.5">
        {seats.map((seat, index) => (
          <li
            // biome-ignore lint/suspicious/noArrayIndexKey: seats have no identity of their own
            key={index}
            className={cn(
              "flex size-16 flex-col items-center justify-center gap-0.5 rounded-2xl border text-xs font-medium",
              seat === "taken" &&
                "border-foreground bg-foreground text-background",
              seat === "held" &&
                "border-warning/40 bg-warning-soft text-warning",
              seat === "free" &&
                "border-success/40 bg-success-soft text-success",
            )}
          >
            <span className="text-[0.65rem] opacity-70">Seat {index + 1}</span>
            {seat === "taken" ? "Taken" : seat === "held" ? "Held" : "Free"}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        Held seats are reserved for an approved applicant for up to 48 hours
        while they pay.
      </p>
    </div>
  );
}
