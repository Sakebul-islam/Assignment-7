"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function NavLink({
  href,
  children,
  exact = false,
}: {
  href: string;
  children: React.ReactNode;
  exact?: boolean;
}) {
  const pathname = usePathname();
  const active = exact
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(
        "rounded-sm px-2 py-1.5 text-sm transition-colors hover:bg-muted",
        active
          ? "bg-muted font-medium text-foreground"
          : "text-muted-foreground",
      )}
    >
      {children}
    </Link>
  );
}
