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
import { EnumSelect, UuidFilter } from "@/components/fields";
import { FilterBar, FilterField } from "@/components/filter-bar";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { ApplicationActions } from "@/components/workflow-actions";
import { api } from "@/lib/api";
import { APPLICATION_STATUSES } from "@/lib/constants";
import { date, dateTime, label, money } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { Application } from "@/lib/types";
import { isUuid } from "@/lib/utils";

export const metadata: Metadata = { title: "Applications" };

export default function ApplicationsPage({
  searchParams,
}: PageProps<"/dashboard/applications">) {
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Applications"
        description="Applications you have sent, or received for your rooms, with their current status."
      />
      <Suspense fallback={<ListSkeleton />}>
        <ApplicationList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ApplicationList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await requireSession();
  const sp = await searchParams;
  const roomId = param(sp, "roomId");
  const validRoomId = isUuid(roomId) ? roomId : undefined;
  const response = await api<Application[]>("/applications", {
    query: {
      status: param(sp, "status"),
      roomId: validRoomId,
      searchTerm: param(sp, "searchTerm"),
      sortBy: param(sp, "sortBy"),
      sortOrder: param(sp, "sortOrder"),
      page: param(sp, "page"),
    },
  });

  return (
    <div className="grid gap-4">
      <FilterBar action="/dashboard/applications">
        <FilterField label="Status" htmlFor="status">
          <EnumSelect
            id="status"
            name="status"
            options={APPLICATION_STATUSES}
            emptyOption="Any"
            defaultValue={param(sp, "status") ?? ""}
          />
        </FilterField>
        <FilterField label="Search" htmlFor="searchTerm">
          <Input
            id="searchTerm"
            name="searchTerm"
            defaultValue={param(sp, "searchTerm")}
            placeholder="Room or tenant name"
          />
        </FilterField>
        <FilterField
          label="Room UUID (optional)"
          htmlFor="roomId"
          className="w-72"
        >
          <UuidFilter id="roomId" name="roomId" defaultValue={validRoomId} />
        </FilterField>
        <FilterField label="Sort by" htmlFor="sortBy">
          <EnumSelect
            id="sortBy"
            name="sortBy"
            options={["createdAt", "moveInDate"]}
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

      {roomId && !validRoomId ? (
        <p role="alert" className="text-sm text-destructive">
          The room UUID filter is invalid, so it was ignored.
        </p>
      ) : null}

      {!response.success ? (
        <ApiError statusCode={response.statusCode} message={response.message} />
      ) : response.data.length === 0 ? (
        <EmptyState>No applications found.</EmptyState>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room</TableHead>
                <TableHead>
                  {session.role === "TENANT" ? "Owner" : "Tenant"}
                </TableHead>
                <TableHead>Move-in</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Locked price</TableHead>
                <TableHead>Reserved until</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {response.data.map((application) => (
                <TableRow key={application.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/applications/${application.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {application.room.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {application.room.property.title} ·{" "}
                      {application.room.property.area}
                    </p>
                  </TableCell>
                  <TableCell className="text-sm">
                    <span className="flex items-center gap-2.5">
                      <UserAvatar
                        name={
                          session.role === "TENANT"
                            ? application.owner.name
                            : application.tenant.name
                        }
                        className="size-7"
                      />
                      <span>
                        {session.role === "TENANT"
                          ? application.owner.name
                          : application.tenant.name}
                        {session.role !== "TENANT" &&
                        application.tenant.gender ? (
                          <span className="block text-xs text-muted-foreground">
                            {label(application.tenant.gender)}
                          </span>
                        ) : null}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {date(application.moveInDate)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={application.status} />
                  </TableCell>
                  <TableCell className="text-sm">
                    {application.quotedRent
                      ? `${money(application.quotedRent)} + ${money(application.quotedDeposit)}`
                      : "—"}
                  </TableCell>
                  <TableCell className="text-xs">
                    {dateTime(application.reservedUntil)}
                  </TableCell>
                  <TableCell>
                    <ApplicationActions
                      application={application}
                      role={session.role}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Pagination
        meta={response.meta}
        pathname="/dashboard/applications"
        searchParams={sp}
      />
    </div>
  );
}
