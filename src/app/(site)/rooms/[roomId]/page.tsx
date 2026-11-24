import {
  CalendarDaysIcon,
  ChevronRightIcon,
  InfoIcon,
  MapPinIcon,
  ScrollTextIcon,
  UsersRoundIcon,
  VenusAndMarsIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { applyForRoomAction } from "@/actions/application";
import { deleteRoomAction } from "@/actions/property";
import { ActionDialog } from "@/components/action-dialog";
import { AmenityList } from "@/components/amenities";
import { ApiError } from "@/components/common";
import { RhfText, RhfTextArea } from "@/components/form/rhf-fields";
import { RhfForm, RhfSubmitButton } from "@/components/form/rhf-form";
import { ImageGallery, SeatChip } from "@/components/listing-cards";
import { SeatMap } from "@/components/seat-map";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { api } from "@/lib/api";
import { date, label, money } from "@/lib/format";
import { getSession } from "@/lib/session";
import { requestToday } from "@/lib/today";
import type { RoomDetail } from "@/lib/types";
import { cn } from "@/lib/utils";

// Title and social preview come from the room itself
export async function generateMetadata({
  params,
}: PageProps<"/rooms/[roomId]">): Promise<Metadata> {
  const { roomId } = await params;
  const response = await api<RoomDetail>(`/rooms/${roomId}`, { token: null });
  if (!response.success) return { title: "Room" };
  const room = response.data;
  const title = `${room.title} in ${room.property.area}`;
  const description = `${label(room.roomType)} room at ${room.property.title}, ${room.property.area}, ${room.property.city}. ${money(room.monthlyRent)} per month, ${room.availableSeats} of ${room.capacity} seats free.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function RoomPage({ params }: PageProps<"/rooms/[roomId]">) {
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
        <RoomDetailView params={params} />
      </Suspense>
    </div>
  );
}

function Fact({
  icon: Icon,
  label: title,
  value,
}: {
  icon: typeof MapPinIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="grid gap-2 rounded-2xl border bg-card p-4">
      <Icon className="size-4.5 text-muted-foreground" />
      <div>
        <p className="text-xs text-muted-foreground">{title}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-4 border-t pt-8">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

async function RoomDetailView({
  params,
}: Pick<PageProps<"/rooms/[roomId]">, "params">) {
  const { roomId } = await params;
  const [response, session] = await Promise.all([
    api<RoomDetail>(`/rooms/${roomId}`),
    getSession(),
  ]);

  if (!response.success) {
    return (
      <div className="grid gap-4 py-10">
        <h1 className="text-2xl font-semibold">Room not available</h1>
        <ApiError statusCode={response.statusCode} message={response.message} />
        <Link
          href="/rooms"
          className={buttonVariants({ variant: "outline", className: "w-fit" })}
        >
          Back to all rooms
        </Link>
      </div>
    );
  }

  const room = response.data;
  const isOwner =
    session?.role === "OWNER" && session.userId === room.property.owner.id;
  const today = await requestToday();
  const availableFrom = room.availableFrom.slice(0, 10);
  const earliestMoveIn = availableFrom > today ? availableFrom : today;
  const moveInTotal = Number(room.monthlyRent) + Number(room.deposit);

  return (
    <div className="grid gap-8">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground"
      >
        <Link href="/rooms" className="hover:text-foreground">
          Rooms
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <Link
          href={`/properties/${room.property.id}`}
          className="hover:text-foreground"
        >
          {room.property.title}
        </Link>
        <ChevronRightIcon className="size-3.5" />
        <span className="text-foreground">{room.title}</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            {room.title}
          </h1>
          <p className="flex items-start gap-1.5 text-muted-foreground">
            <MapPinIcon className="mt-1 size-4 shrink-0" />
            <span>
              {room.property.area}, {room.property.city} ·{" "}
              <Link
                href={`/properties/${room.property.id}`}
                className="underline-offset-4 hover:text-foreground hover:underline"
              >
                {room.property.title}
              </Link>
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isOwner ? (
            <Link
              href={`/dashboard/rooms/${room.id}`}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "rounded-md",
              )}
            >
              Manage room
            </Link>
          ) : null}
          {session?.role === "ADMIN" ? (
            <ActionDialog
              action={deleteRoomAction.bind(null, room.id, "/rooms")}
              triggerLabel="Remove listing"
              triggerVariant="destructive"
              title="Remove this room?"
              description="The room is hidden from search and can no longer receive applications. This is not possible while someone lives in it or holds a seat."
              submitLabel="Remove room"
              submitVariant="destructive"
            />
          ) : null}
        </div>
      </div>

      <div className="relative">
        <ImageGallery
          id={room.id}
          images={room.images}
          alt={room.title}
          kind={room.roomType}
        />
        <div className="absolute top-4 left-4">
          <SeatChip available={room.availableSeats} capacity={room.capacity} />
        </div>
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="grid content-start gap-8">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Fact
              icon={UsersRoundIcon}
              label="Room type"
              value={`${label(room.roomType)} · ${room.capacity} seat${room.capacity === 1 ? "" : "s"}`}
            />
            <Fact
              icon={CalendarDaysIcon}
              label="Available from"
              value={date(room.availableFrom)}
            />
            <Fact
              icon={VenusAndMarsIcon}
              label="Who can live here"
              value={
                room.genderPreference === "ANY"
                  ? "Everyone"
                  : `${label(room.genderPreference)} only`
              }
            />
            <Fact icon={MapPinIcon} label="Area" value={room.property.area} />
          </div>

          <Section title="Seats in this room">
            <SeatMap
              occupied={room.occupiedSeats}
              reserved={room.reservedSeats}
              available={room.availableSeats}
            />
          </Section>

          <Section title="What this place offers">
            <AmenityList amenities={room.property.amenities} />
          </Section>

          <Section title="Location">
            <p className="text-sm">
              {room.property.address}
              <span className="text-muted-foreground">
                {" "}
                · {room.property.area}, {room.property.city}
              </span>
            </p>
          </Section>

          {room.property.houseRules ? (
            <Section title="House rules">
              <div className="flex gap-3 rounded-2xl border bg-card p-4 text-sm">
                <ScrollTextIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <p className="whitespace-pre-line">
                  {room.property.houseRules}
                </p>
              </div>
            </Section>
          ) : null}

          <Section title="Listed by">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={room.property.owner.name}
                src={room.property.owner.avatarUrl}
                className="size-11"
              />
              <div className="grid">
                <p className="font-medium">{room.property.owner.name}</p>
                <p className="text-sm text-muted-foreground">
                  Property owner · listed {date(room.createdAt)}
                </p>
              </div>
              <Link
                href={`/properties/${room.property.id}`}
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "ml-auto rounded-md",
                )}
              >
                View property
              </Link>
            </div>
          </Section>
        </div>

        {/* booking card */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="grid gap-5 rounded-xl border bg-card p-6 shadow-float">
            <div className="flex items-baseline justify-between gap-2">
              <p>
                <span className="text-3xl font-semibold tracking-tight">
                  {money(room.monthlyRent)}
                </span>
                <span className="text-muted-foreground"> / month</span>
              </p>
            </div>
            <dl className="grid gap-2 rounded-2xl bg-surface p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Deposit</dt>
                <dd>{money(room.deposit)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">First month</dt>
                <dd>{money(room.monthlyRent)}</dd>
              </div>
              <div className="flex justify-between border-t pt-2 font-medium">
                <dt>Due at move-in</dt>
                <dd>{money(moveInTotal)}</dd>
              </div>
            </dl>

            {session?.role === "TENANT" ? (
              <RhfForm
                schema={{
                  key: "application",
                  params: { earliest: earliestMoveIn, today },
                }}
                defaultValues={{ moveInDate: earliestMoveIn, message: "" }}
                action={applyForRoomAction.bind(null, room.id)}
                className="grid gap-5"
              >
                <RhfText
                  label="Move-in date"
                  name="moveInDate"
                  type="date"
                  min={earliestMoveIn}
                  hint="Within the next 60 days."
                />
                <RhfTextArea
                  label="A note for the owner (optional)"
                  name="message"
                  maxLength={500}
                  rows={3}
                  placeholder="Say a little about yourself"
                />
                <RhfSubmitButton
                  disabled={room.availableSeats === 0}
                  className="h-11 rounded-md"
                >
                  {room.availableSeats === 0
                    ? "No free seats"
                    : "Apply for a seat"}
                </RhfSubmitButton>
              </RhfForm>
            ) : session ? (
              <p className="rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
                You're signed in as {label(session.role).toLowerCase()}. Only
                tenant accounts can apply for a seat.
              </p>
            ) : (
              <div className="grid gap-2">
                <Link
                  href={`/login?next=/rooms/${room.id}`}
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "h-11 rounded-md",
                  )}
                >
                  Log in to apply
                </Link>
                <Link
                  href="/register"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "h-11 rounded-md",
                  )}
                >
                  Create a free account
                </Link>
              </div>
            )}

            <p className="flex gap-2 text-xs text-muted-foreground">
              <InfoIcon className="mt-px size-3.5 shrink-0" />
              You pay nothing until the owner approves. Then your seat is held
              for 48 hours and the price is locked.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
