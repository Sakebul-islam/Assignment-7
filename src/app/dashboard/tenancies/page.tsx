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
import { TenancyActions } from "@/components/workflow-actions";
import { api } from "@/lib/api";
import { TENANCY_STATUSES } from "@/lib/constants";
import { date, money } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { requestToday } from "@/lib/today";
import type { Tenancy } from "@/lib/types";
import { isUuid } from "@/lib/utils";

export const metadata: Metadata = { title: "Tenancies" };

export default function TenanciesPage({
  searchParams,
}: PageProps<"/dashboard/tenancies">) {
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Tenancies"
        description="Stays that started after a successful move-in payment, with notice and end dates."
      />
      <Suspense fallback={<ListSkeleton />}>
        <TenancyList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TenancyList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const session = await requireSession();
  const sp = await searchParams;
  const roomId = param(sp, "roomId");
  const validRoomId = isUuid(roomId) ? roomId : undefined;
  const response = await api<Tenancy[]>("/tenancies", {
    query: {
      status: param(sp, "status"),
      searchTerm: param(sp, "searchTerm"),
      roomId: validRoomId,
      sortBy: param(sp, "sortBy"),
      sortOrder: param(sp, "sortOrder"),
      page: param(sp, "page"),
    },
  });
  const today = await requestToday();

  return (
    <div className="grid gap-4">
      <FilterBar action="/dashboard/tenancies">
        <FilterField label="Status" htmlFor="status">
          <EnumSelect
            id="status"
            name="status"
            options={TENANCY_STATUSES}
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
            options={["createdAt", "startDate"]}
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
        <EmptyState>No tenancies found.</EmptyState>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Room</TableHead>
                <TableHead>
                  {session.role === "TENANT" ? "Owner" : "Tenant"}
                </TableHead>
                <TableHead>Rent</TableHead>
                <TableHead>Start</TableHead>
                <TableHead>Notice / end</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {response.data.map((tenancy) => (
                <TableRow key={tenancy.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/tenancies/${tenancy.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {tenancy.room.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {tenancy.room.property.title} ·{" "}
                      {tenancy.room.property.area}
                    </p>
                  </TableCell>
                  <TableCell className="text-sm">
                    <span className="flex items-center gap-2.5">
                      <UserAvatar
                        name={
                          session.role === "TENANT"
                            ? tenancy.owner.name
                            : tenancy.tenant.name
                        }
                        className="size-7"
                      />
                      {session.role === "TENANT"
                        ? tenancy.owner.name
                        : tenancy.tenant.name}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {money(tenancy.monthlyRent)}
                  </TableCell>
                  <TableCell className="text-sm">
                    {date(tenancy.startDate)}
                  </TableCell>
                  <TableCell className="text-xs">
                    {tenancy.noticeDate
                      ? `notice ${date(tenancy.noticeDate)}`
                      : ""}
                    {tenancy.endDate ? (
                      <p>ends {date(tenancy.endDate)}</p>
                    ) : null}
                    {!tenancy.noticeDate && !tenancy.endDate ? "—" : null}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={tenancy.status} />
                  </TableCell>
                  <TableCell>
                    <TenancyActions
                      tenancy={tenancy}
                      role={session.role}
                      today={today}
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
        pathname="/dashboard/tenancies"
        searchParams={sp}
      />
    </div>
  );
}
