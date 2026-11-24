import { SearchXIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ChoiceSelect } from "@/components/choice-select";
import {
  ApiError,
  CardGridSkeleton,
  EmptyState,
  Pagination,
  param,
  type SearchParams,
} from "@/components/common";
import { EnumSelect } from "@/components/fields";
import { Accent } from "@/components/home/section-heading";
import { RoomCard } from "@/components/listing-cards";
import {
  ActiveFilters,
  BarInput,
  BarSelect,
  ListingSearch,
  MoreField,
} from "@/components/listing-search";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { GENDER_PREFERENCES } from "@/lib/constants";
import { date, label } from "@/lib/format";
import { getPublicRooms } from "@/lib/public-cache";
import { POPULAR_AREAS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Browse rooms",
  description:
    "Search rooms with free seats in verified properties across Dhaka.",
  openGraph: {
    title: "Browse rooms · RoomMate Hub",
    description:
      "Search rooms with free seats in verified properties across Dhaka.",
  },
};

export default function RoomsPage({ searchParams }: PageProps<"/rooms">) {
  return (
    <div className="container-page pt-10 pb-8 sm:pt-14">
      <div className="mb-8 grid gap-3">
        <p className="text-xs font-medium tracking-wide text-brand uppercase">
          Browse rooms
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Find your <Accent>room</Accent>
        </h1>
        <p className="max-w-xl text-muted-foreground">
          Every room below belongs to a property our team has verified. Filter
          by area, budget and move-in date.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="grid gap-8">
            <Skeleton className="h-14 w-full rounded-md" />
            <CardGridSkeleton count={6} />
          </div>
        }
      >
        <RoomResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const KEYS = [
  "searchTerm",
  "city",
  "area",
  "minRent",
  "maxRent",
  "roomType",
  "genderPreference",
  "availableBy",
  "onlyAvailable",
  "sortBy",
  "sortOrder",
  "page",
  "limit",
] as const;

// Filters that open the "More filters" drawer when set ("free seats only" comes from home page links, so it doesn't)
const MORE_KEYS = [
  "city",
  "minRent",
  "genderPreference",
  "availableBy",
  "sortBy",
  "sortOrder",
];

const RENT_OPTIONS = ["5000", "8000", "12000", "20000"];

const ROOM_TYPE_CHOICES = [
  { value: "", label: "Any room" },
  { value: "SINGLE", label: "Single room" },
  { value: "SHARED", label: "Shared room" },
  { value: "MASTER", label: "Master bedroom" },
];

const taka = (value: string) => `৳${Number(value).toLocaleString("en-BD")}`;

const CHIP_LABELS: Record<string, (value: string) => string> = {
  searchTerm: (value) => `“${value}”`,
  area: (value) => value,
  city: (value) => value,
  minRent: (value) => `From ${taka(value)}`,
  maxRent: (value) => `Up to ${taka(value)}`,
  roomType: (value) => `${label(value)} room`,
  genderPreference: (value) =>
    value === "ANY" ? "Open to everyone" : `${label(value)} only`,
  availableBy: (value) => `Free by ${date(value)}`,
  onlyAvailable: (value) =>
    value === "true" ? "Free seats only" : "Including full rooms",
};

async function RoomResults({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const query = Object.fromEntries(KEYS.map((key) => [key, param(sp, key)]));
  const response = await getPublicRooms({ limit: 12, ...query });
  const maxRent = param(sp, "maxRent");

  return (
    <div className="grid gap-8">
      <div className="grid gap-4">
        <ListingSearch
          action="/rooms"
          moreOpen={MORE_KEYS.some((key) => param(sp, key))}
          primary={
            <>
              <BarInput
                label="Search"
                name="searchTerm"
                defaultValue={param(sp, "searchTerm")}
                placeholder="Search rooms or properties"
              />
              <BarInput
                label="Area"
                name="area"
                list="room-areas"
                divider
                defaultValue={param(sp, "area")}
                placeholder="Any area"
                autoComplete="off"
              />
              <datalist id="room-areas">
                {POPULAR_AREAS.map((area) => (
                  <option key={area} value={area} />
                ))}
              </datalist>
              <BarSelect
                label="Budget"
                name="maxRent"
                divider
                defaultValue={maxRent ?? ""}
                choices={[
                  { value: "", label: "Any budget" },
                  ...(maxRent && !RENT_OPTIONS.includes(maxRent)
                    ? [{ value: maxRent, label: `Up to ${taka(maxRent)}` }]
                    : []),
                  ...RENT_OPTIONS.map((rent) => ({
                    value: rent,
                    label: `Up to ${taka(rent)}`,
                  })),
                ]}
              />
              <BarSelect
                label="Room type"
                name="roomType"
                divider
                defaultValue={param(sp, "roomType") ?? ""}
                choices={ROOM_TYPE_CHOICES}
              />
            </>
          }
          more={
            <>
              <MoreField label="City" htmlFor="city">
                <Input
                  id="city"
                  name="city"
                  defaultValue={param(sp, "city")}
                  placeholder="Dhaka"
                />
              </MoreField>
              <MoreField label="Minimum rent (৳)" htmlFor="minRent">
                <Input
                  id="minRent"
                  name="minRent"
                  type="number"
                  min={0}
                  step={500}
                  defaultValue={param(sp, "minRent")}
                />
              </MoreField>
              <MoreField label="Who can live here" htmlFor="genderPreference">
                <EnumSelect
                  id="genderPreference"
                  name="genderPreference"
                  options={GENDER_PREFERENCES}
                  emptyOption="Anyone"
                  defaultValue={param(sp, "genderPreference") ?? ""}
                />
              </MoreField>
              <MoreField label="Free to move in by" htmlFor="availableBy">
                <Input
                  id="availableBy"
                  name="availableBy"
                  type="date"
                  defaultValue={param(sp, "availableBy")}
                />
              </MoreField>
              <MoreField label="Seats" htmlFor="onlyAvailable">
                <ChoiceSelect
                  id="onlyAvailable"
                  name="onlyAvailable"
                  defaultValue={param(sp, "onlyAvailable") ?? ""}
                  choices={[
                    { value: "", label: "All rooms" },
                    { value: "true", label: "Only rooms with free seats" },
                  ]}
                />
              </MoreField>
              <MoreField label="Sort by" htmlFor="sortBy">
                <ChoiceSelect
                  id="sortBy"
                  name="sortBy"
                  defaultValue={param(sp, "sortBy") ?? "createdAt"}
                  choices={[
                    { value: "createdAt", label: "Date listed" },
                    { value: "monthlyRent", label: "Rent" },
                    { value: "availableFrom", label: "Move-in date" },
                  ]}
                />
              </MoreField>
              <MoreField label="Order" htmlFor="sortOrder">
                <ChoiceSelect
                  id="sortOrder"
                  name="sortOrder"
                  defaultValue={param(sp, "sortOrder") ?? "desc"}
                  choices={[
                    { value: "desc", label: "Highest / newest first" },
                    { value: "asc", label: "Lowest / oldest first" },
                  ]}
                />
              </MoreField>
            </>
          }
        />
        <ActiveFilters
          pathname="/rooms"
          searchParams={sp}
          labels={CHIP_LABELS}
        />
      </div>

      {!response.success ? (
        <ApiError statusCode={response.statusCode} message={response.message} />
      ) : response.data.length === 0 ? (
        <EmptyState
          icon={SearchXIcon}
          action={
            <Link
              href="/rooms"
              className={buttonVariants({ variant: "outline" })}
            >
              Clear filters
            </Link>
          }
        >
          No rooms match these filters. Try a wider budget or another area.
        </EmptyState>
      ) : (
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {response.data.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      )}
      <Pagination
        meta={response.meta}
        pathname="/rooms"
        searchParams={sp}
        noun="room"
      />
    </div>
  );
}
