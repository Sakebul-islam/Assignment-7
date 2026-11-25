import {
  ArrowRightIcon,
  CreditCardIcon,
  type LucideIcon,
  ReceiptIcon,
  RotateCcwIcon,
  WalletIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ApiError,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/common";
import { EarningsChart } from "@/components/owner/earnings-chart";
import { AdminPageSkeleton } from "@/components/page-skeletons";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import { type MonthlyEarning, monthlyEarnings } from "@/lib/earnings";
import { dateTime, money } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { requestToday } from "@/lib/today";
import type { Payment } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Earnings" };

export default function EarningsPage() {
  return (
    <div className="grid gap-8">
      <PageHeader
        eyebrow="Owner"
        title="Earnings"
        description="Move-in payments collected for your rooms, month by month."
        actions={
          <Link
            href="/dashboard/payments"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            All payments <ArrowRightIcon />
          </Link>
        }
      />
      <Suspense fallback={<AdminPageSkeleton />}>
        <Earnings />
      </Suspense>
    </div>
  );
}

function StatCard({
  icon: Icon,
  title,
  value,
  tone,
}: {
  icon: LucideIcon;
  title: string;
  value: string | number;
  tone: string;
}) {
  return (
    <div className="grid gap-3 rounded-xl border bg-card p-4 sm:p-5">
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-md",
          tone,
        )}
      >
        <Icon className="size-4.5" />
      </span>
      <div>
        <p className="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
          {value}
        </p>
        <p className="text-sm text-muted-foreground">{title}</p>
      </div>
    </div>
  );
}

async function Earnings() {
  await requireSession("OWNER");
  const today = await requestToday();
  // Owners get the payments made for their own rooms
  const response = await api<Payment[]>("/payments", {
    query: { limit: 50, sortBy: "createdAt", sortOrder: "desc" },
  });
  if (!response.success) {
    return (
      <ApiError statusCode={response.statusCode} message={response.message} />
    );
  }

  const payments = response.data;
  const paid = payments.filter((payment) => payment.status === "PAID");
  const refunded = payments.filter((payment) => payment.status === "REFUNDED");
  const sum = (list: Payment[]) =>
    list.reduce((total, payment) => total + Number(payment.amount), 0);
  const thisMonth = today.slice(0, 7);

  const rows = monthlyEarnings(payments, today);

  return (
    <div className="grid gap-8">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={WalletIcon}
          title="Collected, all time"
          value={money(sum(paid))}
          tone="bg-success-soft text-success"
        />
        <StatCard
          icon={CreditCardIcon}
          title="Collected this month"
          value={money(
            sum(
              paid.filter((p) =>
                (p.paidAt ?? p.createdAt).startsWith(thisMonth),
              ),
            ),
          )}
          tone="bg-brand-soft text-brand"
        />
        <StatCard
          icon={ReceiptIcon}
          title="Paid move-ins"
          value={paid.length}
          tone="bg-muted text-foreground"
        />
        <StatCard
          icon={RotateCcwIcon}
          title="Refunded"
          value={money(sum(refunded))}
          tone="bg-warning-soft text-warning"
        />
      </div>

      <figure className="grid gap-3 rounded-xl border bg-card p-5">
        <figcaption className="grid gap-0.5">
          <h2 className="text-sm font-semibold">Collected per month</h2>
          <p className="text-xs text-muted-foreground">
            Last 12 months.{" "}
            {paid.length
              ? `Best month: ${
                  rows.reduce(
                    (best, row) => (row.amount > best.amount ? row : best),
                    rows[0] as MonthlyEarning,
                  ).label
                }.`
              : "No payments yet."}
          </p>
        </figcaption>
        <EarningsChart rows={rows} />
      </figure>

      <section className="grid gap-4">
        <h2 className="text-lg font-semibold tracking-tight">
          Latest payments
        </h2>
        {payments.length === 0 ? (
          <EmptyState icon={CreditCardIcon}>
            No payments yet. They appear here as soon as an approved applicant
            pays the move-in amount.
          </EmptyState>
        ) : (
          <div className="rounded-xl border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Paid</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.slice(0, 10).map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      <Link
                        href={`/dashboard/payments/${payment.id}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {payment.application?.room.title ?? "Payment"}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {payment.application?.room.property.title}
                      </p>
                    </TableCell>
                    <TableCell className="font-medium tabular-nums">
                      {money(payment.amount, payment.currency)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={payment.status} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {dateTime(payment.paidAt ?? payment.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
