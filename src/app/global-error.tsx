"use client";

import { useEffect } from "react";
import "./globals.css";

// Replaces the root layout when it fails, so it must render <html> and <body> itself.
// It is kept dependency-free: if the layout broke, fonts and providers may be broken too.
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-svh flex-col items-center justify-center gap-5 bg-background px-5 text-center text-foreground antialiased">
        <p className="rounded-md border bg-card px-3 py-1 font-mono text-xs text-muted-foreground">
          Something went wrong
        </p>
        <h1 className="max-w-md text-4xl font-semibold tracking-tight text-balance">
          RoomMate Hub hit an unexpected error
        </h1>
        <p className="max-w-sm text-muted-foreground">
          Reload the page to try again. If the problem continues, please come
          back a little later.
        </p>
        {error.digest ? (
          <p className="font-mono text-xs text-muted-foreground">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <a
            href="/"
            className="inline-flex h-10 items-center rounded-lg border bg-card px-5 text-sm font-medium"
          >
            Back home
          </a>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
