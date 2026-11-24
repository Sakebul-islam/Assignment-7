"use client";

import { ErrorPanel } from "@/components/error-panel";

// Catches errors on public pages while keeping the site header and footer
export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container-page py-16">
      <ErrorPanel error={error} reset={reset} />
    </div>
  );
}
