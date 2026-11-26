import {
  ArrowRightIcon,
  CircleCheckIcon,
  ClockIcon,
  CreditCardIcon,
  TriangleAlertIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PaymentResultSkeleton } from "@/components/page-skeletons";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/lib/api";
import { label, money } from "@/lib/format";
import { getSession } from "@/lib/session";
import type { Payment, PaymentStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Payment successful",
  description: "Your move-in payment on RoomMate Hub.",
  robots: { index: false },
};

type CheckoutStatus = { paymentId: string; status: PaymentStatus };

export default function PaymentSuccessPage({
  searchParams,
}: PageProps<"/payment/success">) {
  return (
    <div className="container-page flex min-h-[60svh] items-center justify-center py-16">
      <Suspense fallback={<PaymentResultSkeleton />}>
        <SuccessResult searchParams={searchParams} />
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
  icon: typeof CircleCheckIcon;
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

async function SuccessResult({
  searchParams,
}: Pick<PageProps<"/payment/success">, "searchParams">) {
  const { session_id: sessionId } = await searchParams;

  if (typeof sessionId !== "string" || !sessionId) {
    return (
      <ResultCard
        tone="bg-warning-soft text-warning"
        icon={TriangleAlertIcon}
        title="No payment to show"
        text="This page is where Stripe sends you after a payment. Open it from a checkout, or check your payment history instead."
      >
        <Link href="/dashboard/payments" className={buttonVariants()}>
          Payment history <ArrowRightIcon />
        </Link>
      </ResultCard>
    );
  }

  // The backend confirms the Stripe session and tells us the payment's current status
  const result = await api<CheckoutStatus>("/payments/success", {
    token: null,
    query: { session_id: sessionId },
  });

  if (!result.success) {
    return (
      <ResultCard
        tone="bg-destructive/10 text-destructive"
        icon={TriangleAlertIcon}
        title="We couldn't find this payment"
        text={result.message}
      >
        <Link href="/dashboard/payments" className={buttonVariants()}>
          Payment history <ArrowRightIcon />
        </Link>
      </ResultCard>
    );
  }

  const { paymentId, status } = result.data;
  const session = await getSession();
  const detail = session ? await api<Payment>(`/payments/${paymentId}`) : null;
  const payment = detail?.success ? detail.data : null;
  const room = payment?.application?.room;

  if (status === "PAID") {
    return (
      <ResultCard
        tone="bg-success-soft text-success"
        icon={CircleCheckIcon}
        title="Payment successful"
        text={
          room
            ? `Your seat in ${room.title} at ${room.property.title} is confirmed and your tenancy is active.`
            : "Your move-in payment went through and your tenancy is active."
        }
      >
        {payment ? (
          <dl className="grid w-full gap-2 rounded-xl bg-surface p-4 text-left text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Amount paid</dt>
              <dd className="font-medium">
                {money(payment.amount, payment.currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Purpose</dt>
              <dd>{label(payment.purpose)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Reference</dt>
              <dd className="font-mono text-xs">{payment.id.slice(-8)}</dd>
            </div>
          </dl>
        ) : null}
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/tenancies"
            className={buttonVariants({ variant: "outline" })}
          >
            My tenancy
          </Link>
          <Link
            href={`/dashboard/payments/${paymentId}`}
            className={buttonVariants()}
          >
            <CreditCardIcon /> View receipt
          </Link>
        </div>
      </ResultCard>
    );
  }

  if (status === "PENDING") {
    return (
      <ResultCard
        tone="bg-warning-soft text-warning"
        icon={ClockIcon}
        title="Payment received, confirming…"
        text="Stripe has your payment. It usually takes a few seconds for the confirmation to reach us and start your tenancy."
      >
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href={`/payment/success?session_id=${encodeURIComponent(sessionId)}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Check again
          </Link>
          <Link
            href={`/dashboard/payments/${paymentId}`}
            className={buttonVariants()}
          >
            View payment <ArrowRightIcon />
          </Link>
        </div>
      </ResultCard>
    );
  }

  return (
    <ResultCard
      tone="bg-muted text-foreground"
      icon={CreditCardIcon}
      title={`Payment ${label(status).toLowerCase()}`}
      text={
        status === "REFUNDED"
          ? "This payment was refunded, usually because the seat was no longer available when it arrived."
          : "This payment did not complete. You can start a new checkout from your application."
      }
    >
      <Link href="/dashboard/applications" className={buttonVariants()}>
        My applications <ArrowRightIcon />
      </Link>
    </ResultCard>
  );
}
