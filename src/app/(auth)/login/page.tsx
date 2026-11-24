import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { GoogleButton, LoginForm } from "@/components/auth-forms";
import { DemoLogin } from "@/components/demo-login";
import { OrDivider } from "@/components/or-divider";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Log in to RoomMate Hub to manage your applications, listings and payments.",
};

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined;

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Log in to your account to continue.
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-56 w-full rounded-xl" />}>
        <LoginFormWithNext searchParams={searchParams} />
      </Suspense>

      {googleClientId ? (
        <>
          <OrDivider>or continue with Google</OrDivider>
          <GoogleButton clientId={googleClientId} />
        </>
      ) : null}

      <OrDivider>or</OrDivider>

      <DemoLogin />

      <p className="text-center text-sm text-muted-foreground">
        New to RoomMate Hub?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

async function LoginFormWithNext({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : undefined} />;
}
