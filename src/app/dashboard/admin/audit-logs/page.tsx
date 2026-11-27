import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ApiError,
  EmptyState,
  ListSkeleton,
  PageHeader,
  Pagination,
  param,
  type SearchParams,
} from "@/components/common";
import { EnumSelect, UuidFilter } from "@/components/fields";
import { FilterBar, FilterField } from "@/components/filter-bar";
import { Badge } from "@/components/ui/badge";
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
import { dateTime, shortId } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { AuditLog } from "@/lib/types";
import { isUuid } from "@/lib/utils";

export const metadata: Metadata = { title: "Audit logs" };

export default function AuditLogsPage({
  searchParams,
}: PageProps<"/dashboard/admin/audit-logs">) {
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Audit logs"
        description="Every change across the platform: who made it, when, and the values before and after."
      />
      <Suspense fallback={<ListSkeleton rows={8} />}>
        <AuditLogList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function Json({ value }: { value: unknown }) {
  if (value === null || value === undefined)
    return <span className="text-muted-foreground">—</span>;
  return (
    <pre className="max-w-80 overflow-x-auto whitespace-pre font-mono text-[11px] leading-4">
      {JSON.stringify(value, null, 1)}
    </pre>
  );
}

async function AuditLogList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireSession("ADMIN");
  const sp = await searchParams;
  const actorId = param(sp, "actorId");
  const validActorId = isUuid(actorId) ? actorId : undefined;
  const response = await api<AuditLog[]>("/admin/audit-logs", {
    query: {
      limit: 20,
      entity: param(sp, "entity"),
      action: param(sp, "action"),
      actorId: validActorId,
      from: param(sp, "from"),
      to: param(sp, "to"),
      sortOrder: param(sp, "sortOrder"),
      page: param(sp, "page"),
    },
  });

  return (
    <div className="grid gap-4">
      <FilterBar action="/dashboard/admin/audit-logs">
        <FilterField label="Entity" htmlFor="entity">
          <EnumSelect
            id="entity"
            name="entity"
            options={[
              "User",
              "Property",
              "Room",
              "Application",
              "Payment",
              "Tenancy",
            ]}
            emptyOption="Any"
            defaultValue={param(sp, "entity") ?? ""}
          />
        </FilterField>
        <FilterField label="Action" htmlFor="action">
          <Input
            id="action"
            name="action"
            defaultValue={param(sp, "action")}
            placeholder="e.g. APPLICATION_APPROVED"
          />
        </FilterField>
        <FilterField
          label="Actor UUID (optional)"
          htmlFor="actorId"
          className="w-72"
        >
          <UuidFilter id="actorId" name="actorId" defaultValue={validActorId} />
        </FilterField>
        <FilterField label="From" htmlFor="from">
          <Input
            id="from"
            name="from"
            type="date"
            defaultValue={param(sp, "from")}
          />
        </FilterField>
        <FilterField label="To" htmlFor="to">
          <Input id="to" name="to" type="date" defaultValue={param(sp, "to")} />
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

      {actorId && !validActorId ? (
        <p role="alert" className="text-sm text-destructive">
          The actor UUID filter is invalid, so it was ignored.
        </p>
      ) : null}

      {!response.success ? (
        <ApiError statusCode={response.statusCode} message={response.message} />
      ) : response.data.length === 0 ? (
        <EmptyState>No audit entries match.</EmptyState>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>When</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Entity</TableHead>
                <TableHead>Actor</TableHead>
                <TableHead>Before</TableHead>
                <TableHead>After</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {response.data.map((log) => (
                <TableRow key={log.id} className="align-top">
                  <TableCell className="text-xs whitespace-nowrap">
                    {dateTime(log.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono">
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">
                    {log.entity}
                    <p className="font-mono text-muted-foreground">
                      …{shortId(log.entityId)}
                    </p>
                  </TableCell>
                  <TableCell className="text-xs">
                    {log.actor ? (
                      log.actor.name
                    ) : (
                      <span className="text-muted-foreground">System</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Json value={log.before} />
                  </TableCell>
                  <TableCell>
                    <Json value={log.after} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Pagination
        meta={response.meta}
        pathname="/dashboard/admin/audit-logs"
        searchParams={sp}
      />
    </div>
  );
}
