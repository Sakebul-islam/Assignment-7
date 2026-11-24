"use client";

import {
  ArrowRightIcon,
  BuildingIcon,
  Loader2Icon,
  type LucideIcon,
  SearchIcon,
  ShieldCheckIcon,
} from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { demoLoginAction } from "@/actions/auth";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const DEMO_ROLES: {
  role: Role;
  title: string;
  text: string;
  icon: LucideIcon;
  tone: string;
}[] = [
  {
    role: "ADMIN",
    title: "Admin",
    text: "Listings, users and platform stats",
    icon: ShieldCheckIcon,
    tone: "bg-brand-soft text-brand",
  },
  {
    role: "TENANT",
    title: "Tenant",
    text: "Search rooms, apply and pay",
    icon: SearchIcon,
    tone: "bg-success-soft text-success",
  },
  {
    role: "OWNER",
    title: "Owner",
    text: "List rooms and track payments",
    icon: BuildingIcon,
    tone: "bg-warning-soft text-warning",
  },
];

// Mandatory for the assignment: one click logs the evaluator in as each role.
export function DemoLogin() {
  const [pending, startTransition] = useTransition();
  const [active, setActive] = useState<Role | null>(null);

  const login = (role: Role) => {
    setActive(role);
    startTransition(async () => {
      const result = await demoLoginAction(role);
      // A successful login redirects, so only failures come back here
      if (result && !result.ok) {
        toast.error(result.message);
        setActive(null);
      }
    });
  };

  return (
    <section
      aria-labelledby="demo-login-heading"
      className="relative grid gap-3 overflow-hidden rounded-2xl border bg-muted/20 p-3.5"
    >
      <div className="pointer-events-none absolute -top-16 -right-14 size-40 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand)_16%,transparent),transparent)]" />
      <div className="relative flex items-end justify-between gap-3">
        <div className="grid gap-1">
          <h2 id="demo-login-heading" className="text-sm font-semibold">
            Quick demo login
          </h2>
          <p className="text-xs text-muted-foreground">
            One click, no password. Pick a role.
          </p>
        </div>
        <span className="rounded-md border bg-card px-2 py-1 text-[0.65rem] font-medium text-muted-foreground">
          3 roles
        </span>
      </div>

      <div className="relative grid gap-2">
        {DEMO_ROLES.map((item) => {
          const busy = pending && active === item.role;
          return (
            <button
              key={item.role}
              type="button"
              disabled={pending}
              aria-busy={busy}
              onClick={() => login(item.role)}
              className={cn(
                "group flex w-full items-center gap-3 rounded-xl border bg-card p-3 text-left transition-all",
                "hover:-translate-y-px hover:border-foreground/15 hover:bg-card hover:shadow-float",
                "focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
                "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none",
              )}
            >
              <span
                className={cn(
                  "flex size-10 shrink-0 items-center justify-center rounded-xl",
                  item.tone,
                )}
              >
                <item.icon className="size-4.5" />
              </span>
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-sm font-medium">{item.title}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {busy ? "Signing in…" : item.text}
                </span>
              </span>
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-lg border text-muted-foreground transition-colors",
                  busy
                    ? "border-brand/30 bg-brand-soft text-brand"
                    : "group-hover:border-brand/30 group-hover:bg-brand-soft group-hover:text-brand",
                )}
              >
                {busy ? (
                  <Loader2Icon className="size-4 animate-spin" />
                ) : (
                  <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
