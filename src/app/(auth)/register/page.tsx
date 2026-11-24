import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RegisterForm } from "@/components/auth-forms";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Create an account",
  description:
    "Join RoomMate Hub as a tenant to find a room, or as an owner to list your property.",
};

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || undefined;

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Create your account
        </h1>
        <p className="text-sm text-muted-foreground">
          Find a room, or list your property, in a few minutes. It's free.
        </p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <RegisterFormWithRole
          searchParams={searchParams}
          googleClientId={googleClientId}
        />
      </Suspense>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}

// ?role=OWNER (from the "List your property" buttons) preselects the owner option
async function RegisterFormWithRole({
  searchParams,
  googleClientId,
}: Pick<PageProps<"/register">, "searchParams"> & {
  googleClientId?: string;
}) {
  const { role } = await searchParams;
  return (
    <RegisterForm
      defaultRole={role === "OWNER" ? "OWNER" : "TENANT"}
      googleClientId={googleClientId}
    />
  );
}
