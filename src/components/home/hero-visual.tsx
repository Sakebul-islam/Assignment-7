import {
  BadgeCheckIcon,
  CalendarClockIcon,
  CreditCardIcon,
  LockKeyholeIcon,
  MapPinIcon,
} from "lucide-react";
import { ListingCover } from "@/components/listing-cards";
import { api } from "@/lib/api";
import { money } from "@/lib/format";
import type { RoomListItem, RoomType } from "@/lib/types";
import { cn } from "@/lib/utils";

// Product preview made of real UI pieces. The three cards use the newest rooms
// from the API; the floating cards around them are illustration only.

function FloatingCard({
  children,
  className,
  delay = "0s",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: string;
}) {
  return (
    <div
      className={cn(
        "absolute z-10 rounded-2xl border bg-card/90 p-3 shadow-float backdrop-blur-xl motion-safe:animate-float",
        className,
      )}
      style={{ animationDelay: delay }}
    >
      {children}
    </div>
  );
}

function SeatDots() {
  const seats = ["occupied", "reserved", "free"] as const;
  return (
    <div className="flex items-center gap-1.5">
      {seats.map((seat) => (
        <span
          key={seat}
          title={seat}
          className={cn(
            "size-2.5 rounded-full",
            seat === "occupied" && "bg-foreground",
            seat === "reserved" && "bg-warning",
            seat === "free" && "bg-success",
          )}
        />
      ))}
    </div>
  );
}

type PreviewRoom = {
  id: string;
  title: string;
  location: string;
  rent: string;
  type: RoomType;
  thumbnail: string | null;
};

// Shown while the API call streams in, and if it fails
const FALLBACK_ROOMS: PreviewRoom[] = [
  {
    id: "hero-shared",
    title: "Sunny shared room",
    location: "Dhanmondi, Dhaka",
    rent: "৳6,500",
    type: "SHARED",
    thumbnail: null,
  },
  {
    id: "hero-single-x",
    title: "Quiet single room",
    location: "Uttara, Dhaka",
    rent: "৳8,000",
    type: "SINGLE",
    thumbnail: null,
  },
  {
    id: "hero-master-q",
    title: "Master bedroom",
    location: "Gulshan, Dhaka",
    rent: "৳14,000",
    type: "MASTER",
    thumbnail: null,
  },
];

function HeroVisualFrame({ rooms }: { rooms: PreviewRoom[] }) {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto mt-16 w-full max-w-5xl select-none sm:mt-20"
    >
      {/* soft glow behind the preview */}
      <div className="absolute inset-x-10 -top-10 bottom-0 -z-10 rounded-lg bg-[radial-gradient(60%_60%_at_50%_40%,color-mix(in_oklch,var(--brand)_22%,transparent),transparent_70%)] blur-2xl" />

      <div className="grid gap-4 rounded-2xl border bg-card/60 p-3 shadow-float backdrop-blur-sm sm:grid-cols-3 sm:p-4">
        {rooms.map((room, index) => (
          <div
            key={room.id}
            className={cn(
              "overflow-hidden rounded-2xl border bg-card",
              index > 0 && "hidden sm:block",
            )}
          >
            <div className="relative aspect-[4/3]">
              <ListingCover
                id={room.id}
                src={room.thumbnail}
                alt=""
                kind={room.type}
              />
            </div>
            <div className="grid gap-2 p-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-medium">{room.title}</p>
                <p className="text-sm font-semibold">
                  {room.rent}
                  <span className="font-normal text-muted-foreground">/mo</span>
                </p>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPinIcon className="size-3.5" /> {room.location}
                </span>
                <SeatDots />
              </div>
            </div>
          </div>
        ))}
      </div>

      <FloatingCard className="-top-8 left-2 w-60 sm:-left-6" delay="0s">
        <div className="flex items-start gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-success-soft text-success">
            <BadgeCheckIcon className="size-4" />
          </span>
          <div className="grid gap-0.5">
            <p className="text-sm font-medium">Application approved</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground">
              <CalendarClockIcon className="size-3.5" /> Seat held for 48 hours
            </p>
          </div>
        </div>
      </FloatingCard>

      <FloatingCard
        className="-right-2 -bottom-8 hidden w-64 sm:block md:-right-8"
        delay="1.2s"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
            <CreditCardIcon className="size-4" />
          </span>
          <div className="grid flex-1 gap-0.5">
            <p className="text-sm font-medium">Move-in paid</p>
            <p className="text-xs text-muted-foreground">
              Deposit + first month · Stripe
            </p>
          </div>
          <span className="text-sm font-semibold">৳13,000</span>
        </div>
      </FloatingCard>

      <FloatingCard
        className="top-1/3 -right-4 hidden w-48 lg:block xl:-right-16"
        delay="2.4s"
      >
        <div className="flex items-center gap-2.5">
          <LockKeyholeIcon className="size-4 text-brand" />
          <p className="text-xs">
            <span className="font-medium">Price locked</span>
            <span className="text-muted-foreground"> at approval</span>
          </p>
        </div>
      </FloatingCard>
    </div>
  );
}

export async function HeroVisual() {
  const response = await api<RoomListItem[]>("/rooms", {
    token: null,
    query: {
      limit: 3,
      onlyAvailable: "true",
      sortBy: "createdAt",
      sortOrder: "desc",
    },
  });

  const rooms = response.success
    ? response.data.slice(0, 3).map((room) => ({
        id: room.id,
        title: room.title,
        location: `${room.property.area}, ${room.property.city}`,
        rent: money(room.monthlyRent),
        type: room.roomType,
        thumbnail: room.thumbnail,
      }))
    : [];

  return <HeroVisualFrame rooms={rooms.length ? rooms : FALLBACK_ROOMS} />;
}

export function HeroVisualFallback() {
  return <HeroVisualFrame rooms={FALLBACK_ROOMS} />;
}
