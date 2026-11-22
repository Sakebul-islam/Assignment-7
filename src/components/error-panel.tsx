"use client";

import { ArrowLeftIcon, RotateCcwIcon } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { errorToast } from "@/lib/toast";
import { cn } from "@/lib/utils";

// Shared body for the per-segment error boundaries (they keep the surrounding layout)
export function ErrorPanel({
  error,
  reset,
  homeHref = "/",
  homeLabel = "Back home",
}: {
  error: Error & { digest?: string };
  reset: () => void;
  homeHref?: string;
  homeLabel?: string;
}) {
  useEffect(() => {
    console.error(error);
    errorToast("Something went wrong", {
      id: `error-${error.digest ?? "boundary"}`,
      description: error.digest
        ? `Reference: ${error.digest}`
        : "Please try again.",
      duration: 6000,
    });
  }, [error]);

  return (
    <div
      role="alert"
      className="grid justify-items-center gap-4 rounded-xl border border-dashed bg-card/50 px-6 py-16 text-center"
    >
      <p className="rounded-md border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
        Something went wrong
      </p>
      <h2 className="text-2xl font-semibold tracking-tight">
        We couldn't load this page
      </h2>
      <p className="max-w-sm text-sm text-muted-foreground">
        An unexpected error happened on our side. Trying again usually fixes it.
      </p>
      {error.digest ? (
        <p className="font-mono text-xs text-muted-foreground">
          Reference: {error.digest}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href={homeHref}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          <ArrowLeftIcon /> {homeLabel}
        </Link>
        <Button onClick={reset}>
          <RotateCcwIcon /> Try again
        </Button>
      </div>
    </div>
  );
}
