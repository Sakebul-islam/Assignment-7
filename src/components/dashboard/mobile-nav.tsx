"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import type { Role } from "@/lib/types";
import { useUiStore } from "@/stores/ui-store";

export function MobileNav({
  role,
  footer,
}: {
  role: Role;
  footer: React.ReactNode;
}) {
  const open = useUiStore((state) => state.mobileNavOpen);
  const setOpen = useUiStore((state) => state.setMobileNavOpen);

  return (
    <div className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-xl lg:hidden">
      <div className="flex h-14 items-center gap-2 px-4">
        <Logo href="/dashboard" />
        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="flex size-9 items-center justify-center rounded-md hover:bg-muted"
          >
            {open ? (
              <XIcon className="size-5" />
            ) : (
              <MenuIcon className="size-5" />
            )}
          </button>
        </div>
      </div>
      {open ? (
        <div className="grid max-h-[calc(100svh-3.5rem)] gap-6 overflow-y-auto border-t bg-sidebar px-3 py-5">
          <DashboardNav role={role} onNavigate={() => setOpen(false)} />
          {footer}
        </div>
      ) : null}
    </div>
  );
}
