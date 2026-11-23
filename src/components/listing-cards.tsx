import {
  BedDoubleIcon,
  BedSingleIcon,
  Building2Icon,
  CrownIcon,
  MapPinIcon,
  UsersRoundIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Gallery } from "@/components/gallery";
import { date, label, money } from "@/lib/format";
import type { PropertyListItem, RoomListItem, RoomType } from "@/lib/types";
import { cn } from "@/lib/utils";

// Soft gradient pairs. A listing always gets the same one, picked from its id.
const PALETTES = [
  ["oklch(0.86 0.08 285)", "oklch(0.9 0.07 220)"],
  ["oklch(0.91 0.08 60)", "oklch(0.86 0.09 25)"],
  ["oklch(0.9 0.07 160)", "oklch(0.88 0.07 200)"],
  ["oklch(0.93 0.08 95)", "oklch(0.88 0.08 60)"],
  ["oklch(0.88 0.07 330)", "oklch(0.88 0.06 285)"],
  ["oklch(0.87 0.06 250)", "oklch(0.92 0.05 180)"],
] as const;

function hash(text: string) {
  let value = 0;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return value;
}

const ROOM_ICONS: Record<RoomType, typeof BedDoubleIcon> = {
  SINGLE: BedSingleIcon,
  SHARED: BedDoubleIcon,
  MASTER: CrownIcon,
};

export function ListingCover({
  id,
  src,
  alt,
  kind,
  className,
}: {
  id: string;
  src: string | null;
  alt: string;
  kind: RoomType | "PROPERTY";
  className?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className={cn(
          "object-cover transition-transform duration-500 group-hover:scale-[1.03]",
          className,
        )}
      />
    );
  }

  const n = hash(id);
  const [from, to] = PALETTES[n % PALETTES.length] ?? PALETTES[0];
  const Icon = kind === "PROPERTY" ? Building2Icon : ROOM_ICONS[kind];

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "relative size-full overflow-hidden transition-transform duration-500 group-hover:scale-[1.03] dark:brightness-[0.62] dark:saturate-150",
        className,
      )}
      style={{
        backgroundImage: `radial-gradient(120% 90% at ${20 + (n % 50)}% 0%, ${from}, transparent 70%), linear-gradient(135deg, ${from}, ${to})`,
      }}
    >
      <div className="absolute inset-0 bg-dots opacity-40 mix-blend-overlay" />
      <Icon
        strokeWidth={1.2}
        className="absolute -right-4 -bottom-6 size-40 text-white/45"
      />
    </div>
  );
}

function GlassChip({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md bg-background/85 px-2.5 py-1 text-xs font-medium text-foreground shadow-sm backdrop-blur-md",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SeatChip({
  available,
  capacity,
}: {
  available: number;
  capacity: number;
}) {
  return (
    <GlassChip>
      <span
        className={cn(
          "size-1.5 rounded-full",
          available > 0
            ? "animate-pulse-ring bg-success"
            : "bg-muted-foreground",
        )}
      />
      {available > 0
        ? `${available} of ${capacity} seat${capacity === 1 ? "" : "s"} free`
        : "Full"}
    </GlassChip>
  );
}

export function RoomCard({ room }: { room: RoomListItem }) {
  return (
    <Link href={`/rooms/${room.id}`} className="group grid gap-3 outline-none">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/5 transition-shadow group-hover:shadow-float group-focus-visible:ring-3 group-focus-visible:ring-ring/50">
        <ListingCover
          id={room.id}
          src={room.thumbnail}
          alt={room.title}
          kind={room.roomType}
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <SeatChip available={room.availableSeats} capacity={room.capacity} />
          <GlassChip>{label(room.roomType)}</GlassChip>
        </div>
      </div>
      <div className="grid gap-1 px-0.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="line-clamp-1 font-medium">{room.title}</h3>
          <p className="shrink-0 text-sm">
            <span className="font-semibold">{money(room.monthlyRent)}</span>
            <span className="text-muted-foreground">/mo</span>
          </p>
        </div>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPinIcon className="size-3.5 shrink-0" />
          <span className="line-clamp-1">
            {room.property.area}, {room.property.city} · {room.property.title}
          </span>
        </p>
        <p className="text-xs text-muted-foreground">
          From {date(room.availableFrom)} ·{" "}
          {room.genderPreference === "ANY"
            ? "Open to everyone"
            : `${label(room.genderPreference)} only`}
        </p>
      </div>
    </Link>
  );
}

export function PropertyCard({ property }: { property: PropertyListItem }) {
  return (
    <Link
      href={`/properties/${property.id}`}
      className="group grid gap-3 outline-none"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted ring-1 ring-foreground/5 transition-shadow group-hover:shadow-float group-focus-visible:ring-3 group-focus-visible:ring-ring/50">
        <ListingCover
          id={property.id}
          src={property.thumbnail}
          alt={property.title}
          kind="PROPERTY"
        />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <GlassChip>
            <UsersRoundIcon className="size-3.5" />
            {property.availableSeats} seat
            {property.availableSeats === 1 ? "" : "s"} free
          </GlassChip>
          <GlassChip>
            {property.roomsCount} room{property.roomsCount === 1 ? "" : "s"}
          </GlassChip>
        </div>
      </div>
      <div className="grid gap-1 px-0.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="line-clamp-1 font-medium">{property.title}</h3>
          {property.minRent ? (
            <p className="shrink-0 text-sm">
              <span className="text-muted-foreground">from </span>
              <span className="font-semibold">{money(property.minRent)}</span>
            </p>
          ) : null}
        </div>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPinIcon className="size-3.5 shrink-0" />
          <span className="line-clamp-1">
            {property.area}, {property.city} · by {property.owner.name}
          </span>
        </p>
        {property.amenities.length ? (
          <p className="line-clamp-1 text-xs text-muted-foreground">
            {property.amenities.slice(0, 4).map(label).join(" · ")}
            {property.amenities.length > 4
              ? ` · +${property.amenities.length - 4}`
              : ""}
          </p>
        ) : null}
      </div>
    </Link>
  );
}

// The banner and clickable thumbnails live in a client component.
// With no images, the generated cover fills the space.
export function ImageGallery({
  id,
  images,
  alt,
  kind,
}: {
  id: string;
  images: { id: string; url: string }[];
  alt: string;
  kind: RoomType | "PROPERTY";
}) {
  if (images.length === 0) {
    return (
      <div className="aspect-[16/7] overflow-hidden rounded-2xl">
        <ListingCover id={id} src={null} alt={alt} kind={kind} />
      </div>
    );
  }
  return <Gallery images={images} alt={alt} />;
}
