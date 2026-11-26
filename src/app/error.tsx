"use client";

import { ArrowLeftIcon, RotateCcwIcon } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Logo } from "@/components/site/logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { errorToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

// Catches errors thrown by a page or layout below the root layout. `reset` re-renders the route.
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
    errorToast("Something went wrong", {
      id: `error-${error.digest ?? "root"}`,
      description: error.digest
        ? `Reference: ${error.digest}`
        : "Please try again.",
      duration: 6000,
    });
  }, [error]);

  return (
    <div className="relative flex min-h-svh flex-1 flex-col overflow-hidden px-5 py-6">
      <div className="absolute inset-0 -z-10 bg-dots opacity-60 [mask-image:radial-gradient(60%_50%_at_50%_45%,black,transparent)]" />
      <Logo />
      <main className="grid flex-1 place-content-center justify-items-center gap-5 text-center">
        <p className="rounded-md border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
          Something went wrong
        </p>
        <h1 className="max-w-md text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          We couldn't load this page
        </h1>
        <p className="max-w-sm text-muted-foreground">
          An unexpected error happened on our side. Trying again usually fixes
          it. If it keeps happening, come back in a few minutes.
        </p>
        {error.digest ? (
          <p className="font-mono text-xs text-muted-foreground">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            <ArrowLeftIcon /> Back home
          </Link>
          <Button size="lg" onClick={reset}>
            <RotateCcwIcon /> Try again
          </Button>
        </div>
      </main>
    </div>
  );
}
