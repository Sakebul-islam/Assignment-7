import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ApiError,
  EmptyState,
  ListSkeleton,
  PageHeader,
  Pagination,
  param,
  type SearchParams,
  StatusBadge,
} from "@/components/common";
import { EnumSelect } from "@/components/fields";
import { FilterBar, FilterField } from "@/components/filter-bar";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { PROPERTY_STATUSES } from "@/lib/constants";
import { date } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { MyProperty } from "@/lib/types";

export const metadata: Metadata = { title: "My properties" };

export default function MyPropertiesPage({
  searchParams,
}: PageProps<"/dashboard/properties">) {
  return (
    <div className="grid gap-5">
      <PageHeader
        title="My properties"
        description="All your listings with their review status and seat totals across rooms."
        actions={
          <Link
            href="/dashboard/properties/new"
            className={buttonVariants({ size: "sm" })}
          >
            New property
          </Link>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <MyPropertyList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function MyPropertyList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireSession("OWNER");
  const sp = await searchParams;
  const response = await api<MyProperty[]>("/properties/mine", {
    query: {
      status: param(sp, "status"),
      searchTerm: param(sp, "searchTerm"),
      sortBy: param(sp, "sortBy"),
      sortOrder: param(sp, "sortOrder"),
      page: param(sp, "page"),
    },
  });

  return (
    <div className="grid gap-4">
      <FilterBar action="/dashboard/properties">
        <FilterField label="Status" htmlFor="status">
          <EnumSelect
            id="status"
            name="status"
            options={PROPERTY_STATUSES}
            emptyOption="Any"
            defaultValue={param(sp, "status") ?? ""}
          />
        </FilterField>
        <FilterField label="Search" htmlFor="searchTerm">
          <Input
            id="searchTerm"
            name="searchTerm"
            defaultValue={param(sp, "searchTerm")}
          />
        </FilterField>
        <FilterField label="Sort by" htmlFor="sortBy">
          <EnumSelect
            id="sortBy"
            name="sortBy"
            options={["createdAt", "title"]}
            defaultValue={param(sp, "sortBy") ?? "createdAt"}
          />
        </FilterField>
        <FilterField label="Order" htmlFor="sortOrder">
          <EnumSelect
            id="sortOrder"
            name="sortOrder"
            options={["desc", "asc"]}
            defaultValue={param(sp, "sortOrder") ?? "desc"}
          />
        </FilterField>
      </FilterBar>

      {!response.success ? (
        <ApiError statusCode={response.statusCode} message={response.message} />
      ) : response.data.length === 0 ? (
        <EmptyState>
          No properties yet. Create one; an admin must approve it before it is
          public.
        </EmptyState>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Rooms</TableHead>
                <TableHead>Seats (total / taken / held / free)</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {response.data.map((property) => (
                <TableRow key={property.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/properties/${property.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {property.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {property.area}, {property.city}
                    </p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={property.status} />
                    {property.rejectionReason ? (
                      <p className="mt-1 max-w-56 text-xs text-muted-foreground">
                        {property.rejectionReason}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-sm">
                    {property.roomsCount}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {property.seats.capacity} / {property.seats.occupiedSeats} /{" "}
                    {property.seats.reservedSeats} /{" "}
                    {property.seats.availableSeats}
                  </TableCell>
                  <TableCell className="text-xs">
                    {date(property.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Pagination
        meta={response.meta}
        pathname="/dashboard/properties"
        searchParams={sp}
      />
    </div>
  );
}
