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
import { api } from "@/lib/api";
import { dateTime, label, money } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { Payment } from "@/lib/types";

export const metadata: Metadata = { title: "Payment" };

export default function PaymentPage({
  params,
}: PageProps<"/dashboard/payments/[paymentId]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={6} />}>
      <PaymentDetail params={params} />
    </Suspense>
  );
}

async function PaymentDetail({
  params,
}: Pick<PageProps<"/dashboard/payments/[paymentId]">, "params">) {
  await requireSession();
  const { paymentId } = await params;
  const response = await api<Payment>(`/payments/${paymentId}`);

  if (!response.success) {
    return (
      <div className="grid gap-4">
        <PageHeader title="Payment" />
        <ApiError statusCode={response.statusCode} message={response.message} />
      </div>
    );
  }

  const payment = response.data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Payment"
        description={
          payment.application
            ? `${payment.application.room.title} · ${payment.application.room.property.title}`
            : "Payment details"
        }
      />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {money(payment.amount, payment.currency)}{" "}
            <StatusBadge status={payment.status} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DetailList
            items={[
              {
                label: "Payment ID",
                value: <code className="text-xs">{payment.id}</code>,
              },
              { label: "Purpose", value: label(payment.purpose) },
              { label: "Currency", value: payment.currency.toUpperCase() },
              { label: "Paid at", value: dateTime(payment.paidAt) },
              { label: "Refunded at", value: dateTime(payment.refundedAt) },
              { label: "Failure reason", value: payment.failureReason ?? "—" },
              { label: "Created", value: dateTime(payment.createdAt) },
              {
                label: "Application",
                value: payment.applicationId ? (
                  <Link
                    href={`/dashboard/applications/${payment.applicationId}`}
                    className="underline"
                  >
                    View application
                  </Link>
                ) : (
                  "—"
                ),
              },
              {
                label: "Room",
                value: payment.application
                  ? `${payment.application.room.title} · ${payment.application.room.property.title}`
                  : "—",
              },
            ]}
          />
        </CardContent>
      </Card>
    </div>
  );
}
