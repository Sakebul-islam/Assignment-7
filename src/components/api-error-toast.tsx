"use client";

import { useEffect } from "react";
import { errorToast } from "@/lib/toast";

// Page-load API failures render an inline ApiError, and this fires one toast.
// The short-lived map prevents duplicate toasts when several sections fail together.
const recent = new Map<string, number>();
const DEDUPE_MS = 5000;

export function ApiErrorToast({
  statusCode,
  message,
}: {
  statusCode: number;
  message: string;
}) {
  useEffect(() => {
    const now = Date.now();
    for (const [key, at] of recent) {
      if (now - at > DEDUPE_MS) recent.delete(key);
    }

    const key = `${statusCode}|${message}`;
    if (recent.has(key)) return;
    recent.set(key, now);

    errorToast(message, {
      id: key,
      description: statusCode
        ? `Status ${statusCode}`
        : "Check your connection and try again.",
      duration: 6000,
    });
  }, [message, statusCode]);

  return null;
}
