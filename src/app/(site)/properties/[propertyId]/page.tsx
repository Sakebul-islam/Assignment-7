import {
  BedDoubleIcon,
  CalendarDaysIcon,
  ChevronRightIcon,
  MapPinIcon,
  ScrollTextIcon,
  UsersRoundIcon,
  WalletIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { deletePropertyAction } from "@/actions/property";
import { ActionDialog } from "@/components/action-dialog";
import { AmenityList } from "@/components/amenities";
import { ApiError, EmptyState, StatusBadge } from "@/components/common";
import { ImageGallery, RoomCard } from "@/components/listing-cards";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { api } from "@/lib/api";
import { date, money } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { PropertyDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

// Title and social preview come from the property itself
export async function generateMetadata({
  params,
}: PageProps<"/properties/[propertyId]">): Promise<Metadata> {
  const { propertyId } = await params;
  const response = await api<PropertyDetail>(`/properties/${propertyId}`, {
    token: null,
  });
  if (!response.success) return { title: "Property" };
  const property = response.data;
  const title = `${property.title}, ${property.area}`;
  const description = `${property.roomsCount} room${property.roomsCount === 1 ? "" : "s"} in ${property.area}, ${property.city}${property.minRent ? `, from ${money(property.minRent)} per month` : ""}. ${property.availableSeats} seat${property.availableSeats === 1 ? "" : "s"} free.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function PropertyPage({
  params,
}: PageProps<"/properties/[propertyId]">) {
  return (
    <div className="container-page pt-6 pb-8">
      <Suspense
        fallback={
          <div className="grid gap-6">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="aspect-[16/7] w-full rounded-lg" />
          </div>
        }
      >
        <PropertyDetailView params={params} />
      </Suspense>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPinIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-card p-4">
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
        <Icon className="size-4.5" />
      </span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}

async function PropertyDetailView({
  params,
}: Pick<PageProps<"/properties/[propertyId]">, "params">) {
  const { propertyId } = await params;
  // Sent with the user's token: owners and admins can also see properties that are not approved yet
  const [response, session] = await Promise.all([
    api<PropertyDetail>(`/properties/${propertyId}`),
    getSession(),
  ]);

  if (!response.success) {
    return (
      <div className="grid gap-4 py-10">
        <h1 className="text-2xl font-semibold">Property not available</h1>
        <ApiError statusCode={response.statusCode} message={response.message} />
        <Link
          href="/properties"
          className={buttonVariants({ variant: "outline", className: "w-fit" })}
        >
          Back to all properties
        </Link>
      </div>
    );
  }

  const property = response.data;
  const isOwner =
    session?.role === "OWNER" && session.userId === property.owner.id;

  return (
    <div className="grid gap-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1 text-sm text-muted-foreground"
      >
        <Link href="/properties" className="hover:text-foreground">
          Properties
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <span className="text-foreground">{property.title}</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {property.title}
            </h1>
            {property.status && property.status !== "APPROVED" ? (
              <StatusBadge status={property.status} />
            ) : null}
          </div>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPinIcon className="size-4" />
            {property.address} · {property.area}, {property.city}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isOwner ? (
            <Link
              href={`/dashboard/properties/${property.id}`}
              className={cn(buttonVariants(), "rounded-md")}
            >
              Manage property
            </Link>
          ) : null}
          {session?.role === "ADMIN" ? (
            <ActionDialog
              action={deletePropertyAction.bind(
                null,
                property.id,
                "/properties",
              )}
              triggerLabel="Remove listing"
              triggerVariant="destructive"
              title="Remove this property?"
              description="The property and its rooms are hidden from search. This is not possible while anyone lives in one of its rooms."
              submitLabel="Remove property"
              submitVariant="destructive"
            />
          ) : null}
        </div>
      </div>

      <ImageGallery
        id={property.id}
        images={property.images}
        alt={property.title}
        kind="PROPERTY"
      />

      {property.rejectionReason ? (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm">
          <p className="font-medium text-destructive">Not approved</p>
          <p className="text-muted-foreground">{property.rejectionReason}</p>
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          icon={BedDoubleIcon}
          label="Rooms"
          value={String(property.roomsCount)}
        />
        <Stat
          icon={UsersRoundIcon}
          label="Free seats"
          value={String(property.availableSeats)}
        />
        <Stat
          icon={WalletIcon}
          label="Rent from"
          value={money(property.minRent)}
        />
        <Stat
          icon={CalendarDaysIcon}
          label="Listed"
          value={date(property.createdAt)}
        />
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div className="grid content-start gap-8">
          <section className="grid gap-3">
            <h2 className="text-lg font-semibold tracking-tight">
              About this place
            </h2>
            <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {property.description}
            </p>
          </section>
          <section className="grid gap-4 border-t pt-8">
            <h2 className="text-lg font-semibold tracking-tight">Amenities</h2>
            <AmenityList amenities={property.amenities} />
          </section>
          {property.houseRules ? (
            <section className="grid gap-4 border-t pt-8">
              <h2 className="text-lg font-semibold tracking-tight">
                House rules
              </h2>
              <div className="flex gap-3 rounded-2xl border bg-card p-4 text-sm">
                <ScrollTextIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <p className="whitespace-pre-line">{property.houseRules}</p>
              </div>
            </section>
          ) : null}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="grid gap-4 rounded-xl border bg-card p-6 shadow-float">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={property.owner.name}
                src={property.owner.avatarUrl}
                className="size-11"
              />
              <div>
                <p className="font-medium">{property.owner.name}</p>
                <p className="text-sm text-muted-foreground">Property owner</p>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Apply for a seat in any room below. The owner reviews your note
              and move-in date before approving.
            </p>
            <a
              href="#rooms"
              className={cn(buttonVariants({ size: "lg" }), "rounded-md")}
            >
              See {property.roomsCount} room
              {property.roomsCount === 1 ? "" : "s"}
            </a>
          </div>
        </aside>
      </div>

      <section id="rooms" className="grid gap-6 border-t pt-10">
        <h2 className="text-2xl font-semibold tracking-tight">
          Rooms in {property.title}
        </h2>
        {property.rooms.length === 0 ? (
          <EmptyState icon={BedDoubleIcon}>
            This property has no rooms listed yet.
          </EmptyState>
        ) : (
          <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {property.rooms.map((room) => (
              <RoomCard
                key={room.id}
                room={{
                  ...room,
                  property: room.property ?? {
                    id: property.id,
                    title: property.title,
                    city: property.city,
                    area: property.area,
                    amenities: property.amenities,
                  },
                }}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
