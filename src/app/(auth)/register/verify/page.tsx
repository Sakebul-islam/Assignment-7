import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { VerifyEmailForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Verify your email",
  description: "Enter the six-digit code we sent to your email.",
  robots: { index: false },
};

export default function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Verify your email
          </h1>
          <p className="text-sm text-muted-foreground">
            Loading your verification step…
          </p>
        </div>
      }
    >
      <VerifyEmailContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerifyEmailContent({
  searchParams,
}: {
  searchParams: Promise<{ email?: string | string[] }>;
}) {
  const params = await searchParams;
  const rawEmail = params.email;
  const email = Array.isArray(rawEmail) ? rawEmail[0] : rawEmail;

  if (!email) {
    return (
      <div className="grid gap-5">
        <div className="grid gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Verify your email
          </h1>
          <p className="text-sm text-muted-foreground">
            We could not find an email address to verify.
          </p>
        </div>
        <Link
          href="/register"
          className="text-sm font-medium text-foreground underline-offset-4 hover:underline"
        >
          Back to registration
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-7">
      <div className="grid gap-2">
        <p className="text-xs font-medium tracking-wide text-brand uppercase">
          One last step
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          Check your email
        </h1>
        <p className="text-sm text-pretty text-muted-foreground">
          We sent a 6-digit verification code to{" "}
          <span className="font-medium text-foreground">{email}</span>. It
          expires in 10 minutes.
        </p>
      </div>

      <VerifyEmailForm email={email} />

      <div className="grid gap-2 text-center text-sm text-muted-foreground">
        <p>
          Wrong email?{" "}
          <Link
            href="/register"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Register again
          </Link>
        </p>
        <p>
          Already verified?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
