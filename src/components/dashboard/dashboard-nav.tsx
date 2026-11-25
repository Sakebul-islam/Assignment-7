"use client";

import {
  BarChart3Icon,
  Building2Icon,
  CreditCardIcon,
  FileTextIcon,
  HistoryIcon,
  KeyRoundIcon,
  LayoutDashboardIcon,
  type LucideIcon,
  SearchIcon,
  ShieldCheckIcon,
  UserRoundIcon,
  UsersRoundIcon,
  WalletIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

type Item = {
  href: string;
  label: string;
  icon: LucideIcon;
  roles: Role[];
  exact?: boolean;
};

// Icons live here (a client file) because components can't be passed from the server as props
const MAIN: Item[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: LayoutDashboardIcon,
    roles: ["TENANT", "OWNER", "ADMIN"],
    exact: true,
  },
  {
    href: "/dashboard/properties",
    label: "My properties",
    icon: Building2Icon,
    roles: ["OWNER"],
  },
  {
    href: "/dashboard/earnings",
    label: "Earnings",
    icon: WalletIcon,
    roles: ["OWNER"],
  },
  {
    href: "/dashboard/applications",
    label: "Applications",
    icon: FileTextIcon,
    roles: ["TENANT", "OWNER", "ADMIN"],
  },
  {
    href: "/dashboard/tenancies",
    label: "Tenancies",
    icon: KeyRoundIcon,
    roles: ["TENANT", "OWNER", "ADMIN"],
  },
  {
    href: "/dashboard/payments",
    label: "Payments",
    icon: CreditCardIcon,
    roles: ["TENANT", "OWNER", "ADMIN"],
  },
  {
    href: "/dashboard/profile",
    label: "Profile",
    icon: UserRoundIcon,
    roles: ["TENANT", "OWNER", "ADMIN"],
  },
];

const ADMIN: Item[] = [
  {
    href: "/dashboard/admin",
    label: "Platform stats",
    icon: BarChart3Icon,
    roles: ["ADMIN"],
    exact: true,
  },
  {
    href: "/dashboard/admin/users",
    label: "Users",
    icon: UsersRoundIcon,
    roles: ["ADMIN"],
  },
  {
    href: "/dashboard/admin/properties",
    label: "Property review",
    icon: ShieldCheckIcon,
    roles: ["ADMIN"],
  },
  {
    href: "/dashboard/admin/audit-logs",
    label: "Audit logs",
    icon: HistoryIcon,
    roles: ["ADMIN"],
  },
];

function NavGroup({
  title,
  items,
  onNavigate,
}: {
  title: string;
  items: Item[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  if (!items.length) return null;

  return (
    <div className="grid gap-0.5">
      <p className="px-3 pb-1.5 text-[0.7rem] font-medium tracking-wider text-muted-foreground uppercase">
        {title}
      </p>
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
              active
                ? "bg-card font-medium text-foreground shadow-sm ring-1 ring-foreground/8"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
            )}
          >
            <item.icon className={cn("size-4", active ? "text-brand" : "")} />
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}

export function DashboardNav({
  role,
  onNavigate,
}: {
  role: Role;
  onNavigate?: () => void;
}) {
  return (
    <nav className="grid gap-6">
      <NavGroup
        title="Workspace"
        items={MAIN.filter((item) => item.roles.includes(role))}
        onNavigate={onNavigate}
      />
      {role === "ADMIN" ? (
        <NavGroup title="Admin" items={ADMIN} onNavigate={onNavigate} />
      ) : null}
      <NavGroup
        title="Explore"
        items={[
          {
            href: "/rooms",
            label: "Browse rooms",
            icon: SearchIcon,
            roles: [role],
          },
          {
            href: "/properties",
            label: "Properties",
            icon: Building2Icon,
            roles: [role],
          },
        ]}
        onNavigate={onNavigate}
      />
    </nav>
  );
}
