"use client";

import { toast } from "sonner";

type ErrorToastOptions = {
  id?: string;
  description?: string;
  duration?: number;
};

let toasterReady = false;
const pending: (() => void)[] = [];

// Page effects can run before the root Toaster subscribes. Queue the toast
// until it is mounted, then flush everything that was waiting.
export function markToasterReady() {
  toasterReady = true;
  for (const fire of pending.splice(0)) fire();
}

export function errorToast(message: string, options?: ErrorToastOptions) {
  const fire = () => toast.error(message, options);
  if (toasterReady) fire();
  else pending.push(fire);
}
