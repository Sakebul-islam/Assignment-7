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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApplicationActions } from "@/components/workflow-actions";
import { api } from "@/lib/api";
import { date, dateTime, money } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { Application } from "@/lib/types";

export const metadata: Metadata = { title: "Application" };

export default function ApplicationPage({
  params,
  searchParams,
}: PageProps<"/dashboard/applications/[applicationId]">) {
  return (
    <Suspense fallback={<ListSkeleton rows={8} />}>
      <ApplicationDetail params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function ApplicationDetail({
  params,
  searchParams,
}: PageProps<"/dashboard/applications/[applicationId]">) {
  const session = await requireSession();
  const [{ applicationId }, sp] = await Promise.all([params, searchParams]);
  const response = await api<Application>(`/applications/${applicationId}`);

  if (!response.success) {
    return (
      <div className="grid gap-4">
        <PageHeader title="Application" />
        <ApiError statusCode={response.statusCode} message={response.message} />
      </div>
    );
  }

  const application = response.data;

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Application"
        description={`${application.room.title} · ${application.room.property.title}`}
        actions={
          <ApplicationActions application={application} role={session.role} />
        }
      />

      {sp.applied ? (
        <Alert>
          <AlertTitle>Application sent</AlertTitle>
          <AlertDescription>
            The owner can now approve or reject it. You can withdraw it while it
            is pending.
          </AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {application.room.title} <StatusBadge status={application.status} />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DetailList
            items={[
              {
                label: "Room",
                value: (
                  <Link
                    href={`/rooms/${application.room.id}`}
                    className="underline"
                  >
                    {application.room.title}
                  </Link>
                ),
              },
              {
                label: "Property",
                value: (
                  <Link
                    href={`/properties/${application.room.property.id}`}
                    className="underline"
                  >
                    {application.room.property.title} ·{" "}
                    {application.room.property.area}
                  </Link>
                ),
              },
              {
                label: "Current rent / deposit",
                value: `${money(application.room.monthlyRent)} / ${money(application.room.deposit)}`,
              },
              {
                label: "Locked rent / deposit (on approval)",
                value: application.quotedRent
                  ? `${money(application.quotedRent)} / ${money(application.quotedDeposit)}`
                  : "—",
              },
              { label: "Move-in date", value: date(application.moveInDate) },
              {
                label: "Seat reserved until",
                value: dateTime(application.reservedUntil),
              },
              {
                label: "Tenant",
                value: [
                  application.tenant.name,
                  application.tenant.email,
                  application.tenant.phone,
                ]
                  .filter(Boolean)
                  .join(" · "),
              },
              {
                label: "Owner",
                value: [
                  application.owner.name,
                  application.owner.email,
                  application.owner.phone,
                ]
                  .filter(Boolean)
                  .join(" · "),
              },
              { label: "Message", value: application.message ?? "—" },
              {
                label: "Rejection reason",
                value: application.rejectionReason ?? "—",
              },
              { label: "Decided", value: dateTime(application.decidedAt) },
              { label: "Created", value: dateTime(application.createdAt) },
            ]}
          />
        </CardContent>
      </Card>

      {session.role === "TENANT" && application.status === "APPROVED" ? (
        <p className="text-sm text-muted-foreground">
          “Pay” opens Stripe Checkout (test mode: card 4242 4242 4242 4242, any
          future date, any CVC). After paying, Stripe returns to the API's
          /payments/success page; come back to{" "}
          <Link href="/dashboard/tenancies" className="underline">
            Tenancies
          </Link>{" "}
          once the webhook has run.
        </p>
      ) : null}
    </div>
  );
}
