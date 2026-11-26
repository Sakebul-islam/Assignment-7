import {
  ArrowRightIcon,
  CircleCheckIcon,
  CircleXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PaymentResultSkeleton } from "@/components/page-skeletons";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { label } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { Payment, PaymentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Payment cancelled",
  description: "Your RoomMate Hub checkout was cancelled.",
  robots: { index: false },
};

type CheckoutStatus = { paymentId: string; status: PaymentStatus };

export default function PaymentCancelPage({
  searchParams,
}: PageProps<"/payment/cancel">) {
  return (
    <div className="container-page flex min-h-[60svh] items-center justify-center py-16">
      <Suspense fallback={<PaymentResultSkeleton />}>
        <CancelResult searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function ResultCard({
  tone,
  icon: Icon,
  title,
  text,
  children,
}: {
  tone: string;
  icon: typeof CircleXIcon;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="grid w-full max-w-lg justify-items-center gap-5 rounded-2xl border bg-card p-8 text-center shadow-float">
      <span
        className={cn(
          "flex size-14 items-center justify-center rounded-xl",
          tone,
        )}
      >
        <Icon className="size-7" />
      </span>
      <div className="grid gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-pretty text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}

async function CancelResult({
  searchParams,
}: Pick<PageProps<"/payment/cancel">, "searchParams">) {
  const { session_id: sessionId } = await searchParams;

  if (typeof sessionId !== "string" || !sessionId) {
    return (
      <ResultCard
        tone="bg-warning-soft text-warning"
        icon={TriangleAlertIcon}
        title="Nothing to cancel"
        text="This page is where Stripe sends you if you leave a checkout. Your applications are safe."
      >
        <Link href="/dashboard/applications" className={buttonVariants()}>
          My applications <ArrowRightIcon />
        </Link>
      </ResultCard>
    );
  }

  // The backend closes the open Stripe session and marks the payment as cancelled
  const result = await api<CheckoutStatus>("/payments/cancel", {
    token: null,
    query: { session_id: sessionId },
  });

  if (!result.success) {
    return (
      <ResultCard
        tone="bg-destructive/10 text-destructive"
        icon={TriangleAlertIcon}
        title="We couldn't find this checkout"
        text={result.message}
      >
        <Link href="/dashboard/applications" className={buttonVariants()}>
          My applications <ArrowRightIcon />
        </Link>
      </ResultCard>
    );
  }

  const { paymentId, status } = result.data;
  const session = await getSession();
  const detail = session ? await api<Payment>(`/payments/${paymentId}`) : null;
  const applicationId = detail?.success ? detail.data.applicationId : null;
  const retryHref = applicationId
    ? `/dashboard/applications/${applicationId}`
    : "/dashboard/applications";

  if (status === "PAID") {
    return (
      <ResultCard
        tone="bg-success-soft text-success"
        icon={CircleCheckIcon}
        title="This payment already went through"
        text="The checkout was completed before it could be cancelled, so your seat is confirmed."
      >
        <Link
          href={`/dashboard/payments/${paymentId}`}
          className={buttonVariants()}
        >
          View receipt <ArrowRightIcon />
        </Link>
      </ResultCard>
    );
  }

  return (
    <ResultCard
      tone="bg-muted text-foreground"
      icon={CircleXIcon}
      title="Payment cancelled"
      text={
        status === "CANCELLED"
          ? "No money was taken. Your seat stays reserved for the rest of the 48-hour hold, so you can pay again whenever you're ready."
          : `This payment is ${label(status).toLowerCase()}. No new charge was made.`
      }
    >
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/rooms" className={buttonVariants({ variant: "outline" })}>
          Browse rooms
        </Link>
        <Link href={retryHref} className={buttonVariants()}>
          Try again <ArrowRightIcon />
        </Link>
      </div>
    </ResultCard>
  );
}
