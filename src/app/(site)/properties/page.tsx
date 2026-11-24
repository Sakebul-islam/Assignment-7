import { Building2Icon } from "lucide-react";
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
import { CheckboxGroup } from "@/components/fields";
import { Accent } from "@/components/home/section-heading";
import { PropertyCard } from "@/components/listing-cards";
import {
  ActiveFilters,
  BarInput,
  ListingSearch,
  MoreField,
} from "@/components/listing-search";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AMENITIES } from "@/lib/constants";
import { label } from "@/lib/format";
import { getPublicProperties } from "@/lib/public-cache";
import { POPULAR_AREAS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Properties",
  description: "Verified buildings and flats with rooms to rent in Dhaka.",
  openGraph: {
    title: "Properties · RoomMate Hub",
    description: "Verified buildings and flats with rooms to rent in Dhaka.",
  },
};

export default function PropertiesPage({
  searchParams,
}: PageProps<"/properties">) {
  return (
    <div className="container-page pt-10 pb-8 sm:pt-14">
      <div className="mb-8 grid gap-3">
        <p className="text-xs font-medium tracking-wide text-brand uppercase">
          Properties
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Verified <Accent>places</Accent> to live
        </h1>
        <p className="max-w-xl text-muted-foreground">
          Buildings and flats reviewed by our team. Open one to see its rooms
          and free seats.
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
        <PropertyResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const CHIP_LABELS: Record<string, (value: string) => string> = {
  searchTerm: (value) => `“${value}”`,
  area: (value) => value,
  city: (value) => value,
  amenities: (value) => value.split(",").map(label).join(" + "),
};

async function PropertyResults({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  // Checkboxes send ?amenities=WIFI&amenities=AC; the API wants amenities=WIFI,AC
  const amenities = [sp.amenities ?? []]
    .flat()
    .flatMap((value) => value.split(","))
    .filter(Boolean);

  const response = await getPublicProperties({
    limit: 12,
    searchTerm: param(sp, "searchTerm"),
    city: param(sp, "city"),
    area: param(sp, "area"),
    amenities: amenities.join(","),
    sortBy: param(sp, "sortBy"),
    sortOrder: param(sp, "sortOrder"),
    page: param(sp, "page"),
  });
  const normalised = { ...sp, amenities: amenities.join(",") };

  return (
    <div className="grid gap-8">
      <div className="grid gap-4">
        <ListingSearch
          action="/properties"
          moreOpen={Boolean(
            amenities.length ||
              param(sp, "city") ||
              param(sp, "sortBy") ||
              param(sp, "sortOrder"),
          )}
          primary={
            <>
              <BarInput
                label="Search"
                name="searchTerm"
                defaultValue={param(sp, "searchTerm")}
                placeholder="Search by property name"
              />
              <BarInput
                label="Area"
                name="area"
                list="property-areas"
                divider
                defaultValue={param(sp, "area")}
                placeholder="Any area"
                autoComplete="off"
              />
              <datalist id="property-areas">
                {POPULAR_AREAS.map((area) => (
                  <option key={area} value={area} />
                ))}
              </datalist>
            </>
          }
          more={
            <>
              <MoreField
                label="Must have (all selected)"
                htmlFor="amenities"
                className="sm:col-span-2 lg:col-span-4"
              >
                <CheckboxGroup
                  name="amenities"
                  options={AMENITIES}
                  defaultChecked={amenities}
                />
              </MoreField>
              <MoreField label="City" htmlFor="city">
                <input
                  id="city"
                  name="city"
                  defaultValue={param(sp, "city")}
                  placeholder="Dhaka"
                  className="h-9 rounded-lg border border-input bg-card px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                />
              </MoreField>
              <MoreField label="Sort by" htmlFor="sortBy">
                <ChoiceSelect
                  id="sortBy"
                  name="sortBy"
                  defaultValue={param(sp, "sortBy") ?? "createdAt"}
                  choices={[
                    { value: "createdAt", label: "Date listed" },
                    { value: "title", label: "Name" },
                  ]}
                />
              </MoreField>
              <MoreField label="Order" htmlFor="sortOrder">
                <ChoiceSelect
                  id="sortOrder"
                  name="sortOrder"
                  defaultValue={param(sp, "sortOrder") ?? "desc"}
                  choices={[
                    { value: "desc", label: "Newest / Z to A" },
                    { value: "asc", label: "Oldest / A to Z" },
                  ]}
                />
              </MoreField>
            </>
          }
        />
        <ActiveFilters
          pathname="/properties"
          searchParams={normalised}
          labels={CHIP_LABELS}
        />
      </div>

      {!response.success ? (
        <ApiError statusCode={response.statusCode} message={response.message} />
      ) : response.data.length === 0 ? (
        <EmptyState
          icon={Building2Icon}
          action={
            <Link
              href="/properties"
              className={buttonVariants({ variant: "outline" })}
            >
              Clear filters
            </Link>
          }
        >
          No properties match these filters.
        </EmptyState>
      ) : (
        <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {response.data.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
      <Pagination
        meta={response.meta}
        pathname="/properties"
        searchParams={normalised}
        noun="property"
        plural="properties"
      />
    </div>
  );
}
