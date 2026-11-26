import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { verifyPropertyAction } from "@/actions/admin";
import { deletePropertyAction } from "@/actions/property";
import { ActionDialog } from "@/components/action-dialog";
import { ApprovePropertyButton } from "@/components/admin/approve-property";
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
import { FilterBar, FilterField } from "@/components/filter-bar";
import { RhfTextArea } from "@/components/form/rhf-fields";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { PROPERTY_STATUSES } from "@/lib/constants";
import { dateTime, label } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { AdminProperty } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Property review" };

export default function AdminPropertiesPage({
  searchParams,
}: PageProps<"/dashboard/admin/properties">) {
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Property review"
        description="New and edited listings waiting for review, oldest first. Approve them to make them public, or reject with a reason."
      />
      <Suspense fallback={<ListSkeleton />}>
        <ReviewQueue searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ReviewQueue({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireSession("ADMIN");
  const sp = await searchParams;
  const status = param(sp, "status") ?? "PENDING";
  const response = await api<AdminProperty[]>("/admin/properties", {
    query: {
      status,
      city: param(sp, "city"),
      searchTerm: param(sp, "searchTerm"),
      sortOrder: param(sp, "sortOrder"),
      page: param(sp, "page"),
    },
  });

  return (
    <div className="grid gap-4">
      <div className="flex gap-1 border-b">
        {PROPERTY_STATUSES.map((item) => (
          <Link
            key={item}
            href={`/dashboard/admin/properties?status=${item}`}
            className={cn(
              "-mb-px border-b-2 px-3 py-2 text-sm",
              item === status
                ? "border-foreground font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {label(item)}
          </Link>
        ))}
      </div>

      <FilterBar action="/dashboard/admin/properties">
        <input type="hidden" name="status" value={status} />
        <FilterField label="Search" htmlFor="searchTerm">
          <Input
            id="searchTerm"
            name="searchTerm"
            defaultValue={param(sp, "searchTerm")}
          />
        </FilterField>
        <FilterField label="City" htmlFor="city" className="w-32">
          <Input id="city" name="city" defaultValue={param(sp, "city")} />
        </FilterField>
      </FilterBar>

      {!response.success ? (
        <ApiError statusCode={response.statusCode} message={response.message} />
      ) : response.data.length === 0 ? (
        <EmptyState>No {label(status).toLowerCase()} properties.</EmptyState>
      ) : (
        <div className="grid gap-4">
          {response.data.map((property) => (
            <Card key={property.id}>
              <CardHeader>
                <CardTitle className="flex flex-wrap items-center gap-2">
                  {property.title} <StatusBadge status={property.status} />
                </CardTitle>
                <CardDescription>
                  {property.address} · {property.area}, {property.city} · owner{" "}
                  {property.owner.name} ({property.owner.email}) ·{" "}
                  {property.roomsCount} rooms · submitted{" "}
                  {dateTime(property.createdAt)}
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                <p className="line-clamp-3 text-sm">{property.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {property.amenities.map((amenity) => (
                    <Badge key={amenity} variant="outline">
                      {label(amenity)}
                    </Badge>
                  ))}
                </div>
                {property.rejectionReason ? (
                  <p className="text-sm text-muted-foreground">
                    Rejection reason: {property.rejectionReason}
                  </p>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/properties/${property.id}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    Open
                  </Link>
                  {property.status !== "APPROVED" ? (
                    <ApprovePropertyButton
                      propertyId={property.id}
                      status={property.status}
                    />
                  ) : null}
                  {property.status !== "REJECTED" ? (
                    <ActionDialog
                      action={verifyPropertyAction.bind(null, property.id)}
                      triggerLabel="Reject"
                      title={`Reject ${property.title}`}
                      description="The owner sees this reason and can edit the property to send it back for review."
                      submitLabel="Reject"
                      submitVariant="destructive"
                      schema={{ key: "reason" }}
                      defaultValues={{ reason: "" }}
                    >
                      <input type="hidden" name="decision" value="REJECT" />
                      <RhfTextArea
                        label="Reason"
                        name="reason"
                        maxLength={300}
                        rows={3}
                        hint="10–300 characters. The owner sees this."
                      />
                    </ActionDialog>
                  ) : null}
                  <ActionDialog
                    action={deletePropertyAction.bind(null, property.id, null)}
                    triggerLabel="Delete"
                    triggerVariant="destructive"
                    title={`Delete ${property.title}?`}
                    description="The property and its rooms are hidden from search. This is not possible while anyone lives in one of its rooms."
                    submitLabel="Delete property"
                    submitVariant="destructive"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Pagination
        meta={response.meta}
        pathname="/dashboard/admin/properties"
        searchParams={{ ...sp, status }}
      />
    </div>
  );
}
