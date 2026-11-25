"use client";

import { ErrorPanel } from "@/components/error-panel";

// Catches errors on dashboard pages while keeping the sidebar
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ErrorPanel
      error={error}
      reset={reset}
      homeHref="/dashboard"
      homeLabel="Dashboard overview"
    />
  );
}
