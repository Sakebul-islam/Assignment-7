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
import { PAYMENT_STATUSES } from "@/lib/constants";
import { dateTime, label, money, shortId } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { Payment } from "@/lib/types";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage({
  searchParams,
}: PageProps<"/dashboard/payments">) {
  return (
    <div className="grid gap-5">
      <PageHeader
        title="Payments"
        description="Move-in payments made by card through Stripe, with their status."
      />
      <Suspense fallback={<ListSkeleton />}>
        <PaymentList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function PaymentList({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireSession();
  const sp = await searchParams;
  const response = await api<Payment[]>("/payments", {
    query: {
      status: param(sp, "status"),
      purpose: param(sp, "purpose"),
      from: param(sp, "from"),
      to: param(sp, "to"),
      sortBy: param(sp, "sortBy"),
      sortOrder: param(sp, "sortOrder"),
      page: param(sp, "page"),
    },
  });

  return (
    <div className="grid gap-4">
      <FilterBar action="/dashboard/payments">
        <FilterField label="Status" htmlFor="status">
          <EnumSelect
            id="status"
            name="status"
            options={PAYMENT_STATUSES}
            emptyOption="Any"
            defaultValue={param(sp, "status") ?? ""}
          />
        </FilterField>
        <FilterField label="Purpose" htmlFor="purpose">
          <EnumSelect
            id="purpose"
            name="purpose"
            options={["MOVE_IN"]}
            emptyOption="Any"
            defaultValue={param(sp, "purpose") ?? ""}
          />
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
        <FilterField label="Sort by" htmlFor="sortBy">
          <EnumSelect
            id="sortBy"
            name="sortBy"
            options={["createdAt", "amount"]}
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
        <EmptyState>No payments found.</EmptyState>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Payment</TableHead>
                <TableHead>Room</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {response.data.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/payments/${payment.id}`}
                      className="font-mono text-xs underline-offset-4 hover:underline"
                    >
                      …{shortId(payment.id)}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {label(payment.purpose)}
                    </p>
                  </TableCell>
                  <TableCell className="text-sm">
                    {payment.application ? (
                      <>
                        {payment.application.room.title}
                        <p className="text-xs text-muted-foreground">
                          {payment.application.room.property.title}
                        </p>
                      </>
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {money(payment.amount, payment.currency)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={payment.status} />
                    {payment.failureReason ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {payment.failureReason}
                      </p>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-xs">
                    {dateTime(payment.paidAt)}
                  </TableCell>
                  <TableCell className="text-xs">
                    {dateTime(payment.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <Pagination
        meta={response.meta}
        pathname="/dashboard/payments"
        searchParams={sp}
      />
    </div>
  );
}
