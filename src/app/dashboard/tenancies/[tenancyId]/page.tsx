import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ApiError,
  DetailList,
  ListSkeleton,
  PageHeader,
  StatusBadge,
} from "@/components/common";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TenancyActions } from "@/components/workflow-actions";
import { api } from "@/lib/api";
import { date, dateTime, money } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { requestToday } from "@/lib/today";
import type { Tenancy } from "@/lib/types";

export const metadata: Metadata = { title: "Tenancy" };

export default function TenancyPage({
  params,
}: PageProps<"/dashboard/tenancies/[tenancyId]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={8} />}>
      <TenancyDetail params={params} />
    </Suspense>
  );
}

async function TenancyDetail({
  params,
}: Pick<PageProps<"/dashboard/tenancies/[tenancyId]">, "params">) {
  const session = await requireSession();
  const { tenancyId } = await params;
  const response = await api<Tenancy>(`/tenancies/${tenancyId}`);
  const today = await requestToday();

  if (!response.success) {
    return (
      <div className="grid gap-4">
        <PageHeader title="Tenancy" />
        <ApiError statusCode={response.statusCode} message={response.message} />
      </div>
    );
  }

  const tenancy = response.data;
  const payment = tenancy.moveInPayment;

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Tenancy"
        description={`${tenancy.room.title} · ${tenancy.room.property.title}`}
        actions={
          <TenancyActions tenancy={tenancy} role={session.role} today={today} />
        }
      />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {tenancy.room.title} <StatusBadge status={tenancy.status} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DetailList
            items={[
              {
                label: "Room",
                value: (
                  <Link
                    href={`/rooms/${tenancy.room.id}`}
                    className="underline"
                  >
                    {tenancy.room.title}
                  </Link>
                ),
              },
              {
                label: "Property",
                value: `${tenancy.room.property.title} · ${tenancy.room.property.address}`,
              },
              {
                label: "Monthly rent / deposit",
                value: `${money(tenancy.monthlyRent)} / ${money(tenancy.deposit)}`,
              },
              { label: "Start date", value: date(tenancy.startDate) },
              { label: "Notice given", value: date(tenancy.noticeDate) },
              { label: "End date", value: date(tenancy.endDate) },
              { label: "End reason", value: tenancy.endReason ?? "—" },
              {
                label: "Tenant",
                value: [
                  tenancy.tenant.name,
                  tenancy.tenant.email,
                  tenancy.tenant.phone,
                ]
                  .filter(Boolean)
                  .join(" · "),
              },
              {
                label: "Owner",
                value: [
                  tenancy.owner.name,
                  tenancy.owner.email,
                  tenancy.owner.phone,
                ]
                  .filter(Boolean)
                  .join(" · "),
              },
              {
                label: "Application",
                value: (
                  <Link
                    href={`/dashboard/applications/${tenancy.applicationId}`}
                    className="underline"
                  >
                    View application
                  </Link>
                ),
              },
              { label: "Created", value: dateTime(tenancy.createdAt) },
            ]}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Move-in payment</CardTitle>
        </CardHeader>
        <CardContent>
          {payment ? (
            <DetailList
              items={[
                {
                  label: "Payment",
                  value: (
                    <Link
                      href={`/dashboard/payments/${payment.id}`}
                      className="underline"
                    >
                      {payment.id}
                    </Link>
                  ),
                },
                {
                  label: "Amount",
                  value: money(payment.amount, payment.currency),
                },
                {
                  label: "Status",
                  value: <StatusBadge status={payment.status} />,
                },
                { label: "Paid at", value: dateTime(payment.paidAt) },
                { label: "Refunded at", value: dateTime(payment.refundedAt) },
              ]}
            />
          ) : (
            <p className="text-sm text-muted-foreground">No payment linked.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
