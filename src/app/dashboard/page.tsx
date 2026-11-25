import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BadgeCheckIcon,
  Building2Icon,
  ClockIcon,
  CreditCardIcon,
  FileTextIcon,
  KeyRoundIcon,
  type LucideIcon,
  PlusIcon,
  SearchIcon,
  ShieldCheckIcon,
  UserRoundIcon,
  UsersRoundIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import {
  ApiError,
  EmptyState,
  ListSkeleton,
  StatusBadge,
} from "@/components/common";
import { RevenueTrendChart } from "@/components/dashboard/revenue-trend-chart";
import { StatusChart } from "@/components/dashboard/status-chart";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { monthlyEarnings } from "@/lib/earnings";
import { date, label } from "@/lib/format";
import { requireSession } from "@/lib/session";
import { requestToday } from "@/lib/today";
import type {
  Application,
  DashboardStats,
  MyProperty,
  Payment,
  Role,
  User,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="grid gap-6">
          <Skeleton className="h-12 w-72" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
              <Skeleton key={index} className="h-28 rounded-2xl" />
            ))}
          </div>
          <ListSkeleton rows={5} />
        </div>
      }
    >
      <Overview />
    </Suspense>
  );
}

async function count(path: string, query: Record<string, string> = {}) {
  const response = await api<unknown[]>(path, {
    query: { limit: 1, ...query },
  });
  return response.success ? (response.meta?.total ?? 0) : null;
}

const INTRO: Record<Role, string> = {
  TENANT: "Track your applications, payments and tenancy in one place.",
  OWNER: "Your properties, applicants and payments at a glance.",
  ADMIN: "Everything happening across RoomMate Hub.",
};

const NEXT_STEPS: Record<
  Role,
  { href: string; title: string; text: string; icon: LucideIcon }[]
> = {
  TENANT: [
    {
      href: "/rooms?onlyAvailable=true",
      title: "Find a room",
      text: "Search rooms with free seats",
      icon: SearchIcon,
    },
    {
      href: "/dashboard/applications?status=APPROVED",
      title: "Pay for an approved seat",
      text: "Seats are held for 48 hours",
      icon: CreditCardIcon,
    },
    {
      href: "/dashboard/profile",
      title: "Complete your profile",
      text: "Add a photo and phone number",
      icon: UserRoundIcon,
    },
  ],
  OWNER: [
    {
      href: "/dashboard/properties/new",
      title: "Add a property",
      text: "It goes live after review",
      icon: PlusIcon,
    },
    {
      href: "/dashboard/applications?status=PENDING",
      title: "Review applicants",
      text: "Approve or decline requests",
      icon: FileTextIcon,
    },
    {
      href: "/dashboard/payments",
      title: "Check payments",
      text: "See what tenants have paid",
      icon: CreditCardIcon,
    },
  ],
  ADMIN: [
    {
      href: "/dashboard/admin/properties",
      title: "Review properties",
      text: "Approve or reject new listings",
      icon: ShieldCheckIcon,
    },
    {
      href: "/dashboard/admin/users",
      title: "Manage users",
      text: "Roles, blocks and search",
      icon: UsersRoundIcon,
    },
    {
      href: "/dashboard/admin/audit-logs",
      title: "Read the audit log",
      text: "Every change, before and after",
      icon: ClockIcon,
    },
  ],
};

async function Overview() {
  const session = await requireSession();
  const me = await api<User>("/users/me");

  const cards: {
    title: string;
    href: string;
    icon: LucideIcon;
    tone: string;
    value: Promise<number | null>;
  }[] = [
    {
      title: "Pending applications",
      href: "/dashboard/applications?status=PENDING",
      icon: ClockIcon,
      tone: "bg-warning-soft text-warning",
      value: count("/applications", { status: "PENDING" }),
    },
    {
      title: "Awaiting payment",
      href: "/dashboard/applications?status=APPROVED",
      icon: BadgeCheckIcon,
      tone: "bg-brand-soft text-brand",
      value: count("/applications", { status: "APPROVED" }),
    },
    {
      title: "Active tenancies",
      href: "/dashboard/tenancies?status=ACTIVE",
      icon: KeyRoundIcon,
      tone: "bg-success-soft text-success",
      value: count("/tenancies", { status: "ACTIVE" }),
    },
    {
      title: "Completed payments",
      href: "/dashboard/payments?status=PAID",
      icon: CreditCardIcon,
      tone: "bg-muted text-foreground",
      value: count("/payments", { status: "PAID" }),
    },
  ];
  if (session.role === "OWNER") {
    cards.unshift({
      title: "My properties",
      href: "/dashboard/properties",
      icon: Building2Icon,
      tone: "bg-muted text-foreground",
      value: count("/properties/mine"),
    });
  }
  const values = await Promise.all(cards.map((card) => card.value));

  const recent = await api<Application[]>("/applications", {
    query: { limit: 5 },
  });

  const [adminStats, dashboardPayments, ownerProperties, tenantExtras, today] =
    await Promise.all([
      session.role === "ADMIN"
        ? api<DashboardStats>("/admin/dashboard-stats")
        : Promise.resolve(null),
      session.role === "ADMIN" || session.role === "OWNER"
        ? api<Payment[]>("/payments", {
            query: { limit: 50, sortBy: "createdAt", sortOrder: "desc" },
          })
        : Promise.resolve(null),
      session.role === "OWNER"
        ? api<MyProperty[]>("/properties/mine", { query: { limit: 50 } })
        : Promise.resolve(null),
      session.role === "TENANT"
        ? Promise.all(
            ["CONVERTED", "REJECTED", "WITHDRAWN", "EXPIRED"].map((status) =>
              count("/applications", { status }),
            ),
          )
        : Promise.resolve(null),
      requestToday(),
    ]);

  const tenantStatuses =
    session.role === "TENANT" && tenantExtras
      ? [
          { name: label("PENDING"), value: values[0] ?? 0 },
          { name: label("APPROVED"), value: values[1] ?? 0 },
          { name: label("CONVERTED"), value: tenantExtras[0] ?? 0 },
          { name: label("REJECTED"), value: tenantExtras[1] ?? 0 },
          { name: label("WITHDRAWN"), value: tenantExtras[2] ?? 0 },
          { name: label("EXPIRED"), value: tenantExtras[3] ?? 0 },
        ].filter((row) => row.value > 0)
      : [];

  const firstName = (me.success ? me.data.name : session.name).split(" ")[0];

  const action =
    session.role === "OWNER" ? (
      <Link
        href="/dashboard/properties/new"
        className={cn(buttonVariants(), "rounded-md")}
      >
        <PlusIcon /> Add property
      </Link>
    ) : session.role === "TENANT" ? (
      <Link
        href="/rooms?onlyAvailable=true"
        className={cn(buttonVariants(), "rounded-md")}
      >
        <SearchIcon /> Browse rooms
      </Link>
    ) : (
      <Link
        href="/dashboard/admin"
        className={cn(buttonVariants(), "rounded-md")}
      >
        Platform analytics <ArrowRightIcon />
      </Link>
    );

  return (
    <div className="grid gap-8">
      <DashboardHero
        role={session.role}
        firstName={firstName}
        action={action}
      />
      {!me.success ? (
        <ApiError statusCode={me.statusCode} message={me.message} />
      ) : null}

      <div
        className={cn(
          "grid grid-cols-2 gap-3 sm:gap-4",
          cards.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
        )}
      >
        {cards.map((card, index) => (
          <Link
            key={card.title}
            href={card.href}
            className="group grid gap-3 rounded-2xl border bg-card p-4 transition-shadow hover:shadow-float sm:gap-4 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-xl",
                  card.tone,
                )}
              >
                <card.icon className="size-4.5" />
              </span>
              <ArrowUpRightIcon className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {values[index] ?? "—"}
              </p>
              <p className="text-sm text-muted-foreground">{card.title}</p>
            </div>
          </Link>
        ))}
      </div>

      {session.role === "ADMIN" ? (
        adminStats?.success ? (
          <AdminPulse
            stats={adminStats.data}
            payments={dashboardPayments?.success ? dashboardPayments.data : []}
            today={today}
            pendingApplications={values[0] ?? 0}
          />
        ) : adminStats ? (
          <ApiError
            statusCode={adminStats.statusCode}
            message={adminStats.message}
          />
        ) : null
      ) : session.role === "OWNER" ? (
        <OwnerOverview
          payments={dashboardPayments?.success ? dashboardPayments.data : []}
          properties={ownerProperties?.success ? ownerProperties.data : []}
          today={today}
        />
      ) : (
        <TenantOverview statuses={tenantStatuses} />
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <section className="grid content-start gap-4 rounded-xl border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Latest applications</h2>
            <Link
              href="/dashboard/applications"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              View all
            </Link>
          </div>
          {!recent.success ? (
            <ApiError statusCode={recent.statusCode} message={recent.message} />
          ) : recent.data.length === 0 ? (
            <EmptyState icon={FileTextIcon}>
              {session.role === "TENANT"
                ? "You haven't applied for a room yet."
                : "No applications yet."}
            </EmptyState>
          ) : (
            <ul className="grid divide-y">
              {recent.data.map((application) => (
                <li key={application.id}>
                  <Link
                    href={`/dashboard/applications/${application.id}`}
                    className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-muted/60"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                      <FileTextIcon className="size-4 text-muted-foreground" />
                    </span>
                    <span className="grid min-w-0 flex-1">
                      <span className="truncate text-sm font-medium">
                        {application.room.title}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {application.room.property.title} ·{" "}
                        {application.tenant.name} · moves in{" "}
                        {date(application.moveInDate)}
                      </span>
                    </span>
                    <StatusBadge status={application.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="grid content-start gap-3 rounded-xl border bg-card p-5 sm:p-6">
          <h2 className="font-semibold">Next steps</h2>
          {NEXT_STEPS[session.role].map((step) => (
            <Link
              key={step.href}
              href={step.href}
              className="group flex items-center gap-3 rounded-2xl border p-3 transition-colors hover:bg-muted/60"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <step.icon className="size-4" />
              </span>
              <span className="grid flex-1">
                <span className="text-sm font-medium">{step.title}</span>
                <span className="text-xs text-muted-foreground">
                  {step.text}
                </span>
              </span>
              <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}

function DashboardHero({
  role,
  firstName,
  action,
}: {
  role: Role;
  firstName: string;
  action: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl border bg-card p-6 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-40 [mask-image:radial-gradient(70%_90%_at_85%_0%,black,transparent)]" />
      <div className="pointer-events-none absolute -top-28 -right-24 size-80 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand)_22%,transparent),transparent)]" />
      <div className="relative flex flex-wrap items-end justify-between gap-6">
        <div className="grid gap-2">
          <p className="text-xs font-medium tracking-wide text-brand uppercase">
            {role.toLowerCase()} dashboard
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Hi {firstName}, welcome back
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
            {INTRO[role]}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">{action}</div>
      </div>
    </section>
  );
}

function AdminPulse({
  stats,
  payments,
  today,
  pendingApplications,
}: {
  stats: DashboardStats;
  payments: Payment[];
  today: string;
  pendingApplications: number;
}) {
  const rows = monthlyEarnings(payments, today);

  return (
    <section
      aria-label="Platform pulse"
      className="grid gap-4 lg:grid-cols-[1.35fr_1fr]"
    >
      <figure className="grid gap-3 rounded-xl border bg-card p-5">
        <figcaption className="grid gap-0.5">
          <h3 className="text-sm font-semibold">Revenue trend</h3>
          <p className="text-xs text-muted-foreground">
            Move-in payments collected over the last 12 months.
          </p>
        </figcaption>
        <RevenueTrendChart rows={rows} />
      </figure>
      <ReviewQueuePanel
        stats={stats}
        pendingApplications={pendingApplications}
      />
    </section>
  );
}

function ReviewQueuePanel({
  stats,
  pendingApplications,
}: {
  stats: DashboardStats;
  pendingApplications: number;
}) {
  const statuses = [
    {
      label: "Pending review",
      value: stats.properties.byStatus.PENDING ?? 0,
      tone: "bg-warning",
    },
    {
      label: "Approved",
      value: stats.properties.byStatus.APPROVED ?? 0,
      tone: "bg-success",
    },
    {
      label: "Rejected",
      value: stats.properties.byStatus.REJECTED ?? 0,
      tone: "bg-destructive",
    },
  ];
  const total = Math.max(
    statuses.reduce((sum, item) => sum + item.value, 0),
    1,
  );

  return (
    <section className="grid content-start gap-4 rounded-xl border bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">Review queue</h3>
        <Link
          href="/dashboard/admin/properties"
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          Open
        </Link>
      </div>
      <dl className="grid gap-3">
        {statuses.map((item) => (
          <div key={item.label} className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <dt className="text-muted-foreground">{item.label}</dt>
              <dd className="font-medium tabular-nums">{item.value}</dd>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn("h-full rounded-full", item.tone)}
                style={{ width: `${(item.value / total) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </dl>
      <div className="grid gap-2 border-t pt-3 text-sm">
        <Link
          href="/dashboard/applications?status=PENDING"
          className="flex items-center justify-between gap-3 text-muted-foreground hover:text-foreground"
        >
          Pending applications
          <span className="font-medium text-foreground tabular-nums">
            {pendingApplications}
          </span>
        </Link>
        <Link
          href="/dashboard/admin/users?status=BLOCKED"
          className="flex items-center justify-between gap-3 text-muted-foreground hover:text-foreground"
        >
          Blocked users
          <span className="font-medium text-foreground tabular-nums">
            {stats.users.byStatus.BLOCKED ?? 0}
          </span>
        </Link>
        <Link
          href="/dashboard/admin/users"
          className="flex items-center justify-between gap-3 text-muted-foreground hover:text-foreground"
        >
          New users this month
          <span className="font-medium text-foreground tabular-nums">
            {stats.users.newThisMonth}
          </span>
        </Link>
      </div>
    </section>
  );
}

function OccupancyRing({
  rooms,
}: {
  rooms: {
    capacity: number;
    occupiedSeats: number;
    reservedSeats: number;
    availableSeats: number;
    occupancyRate: number;
  };
}) {
  return (
    <section className="grid content-start gap-5 rounded-xl border bg-card p-5">
      <h3 className="text-sm font-semibold">Seat occupancy</h3>
      <div className="flex flex-wrap items-center gap-5">
        <div
          className="relative grid size-32 shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(var(--brand) ${rooms.occupancyRate * 3.6}deg, var(--muted) 0deg)`,
          }}
        >
          <div className="grid size-24 place-items-center rounded-full bg-card">
            <span className="text-2xl font-semibold tabular-nums">
              {rooms.occupancyRate}%
            </span>
            <span className="text-[0.65rem] text-muted-foreground">
              occupied
            </span>
          </div>
        </div>
        <dl className="grid gap-2 text-sm">
          <div className="flex items-center justify-between gap-6">
            <dt className="text-muted-foreground">Occupied</dt>
            <dd className="font-medium tabular-nums">{rooms.occupiedSeats}</dd>
          </div>
          <div className="flex items-center justify-between gap-6">
            <dt className="text-muted-foreground">Held</dt>
            <dd className="font-medium tabular-nums">{rooms.reservedSeats}</dd>
          </div>
          <div className="flex items-center justify-between gap-6">
            <dt className="text-muted-foreground">Free</dt>
            <dd className="font-medium tabular-nums">{rooms.availableSeats}</dd>
          </div>
        </dl>
      </div>
      <p className="text-xs text-muted-foreground">
        {rooms.capacity} seats across your rooms.
      </p>
    </section>
  );
}

function OwnerOverview({
  payments,
  properties,
  today,
}: {
  payments: Payment[];
  properties: MyProperty[];
  today: string;
}) {
  const rows = monthlyEarnings(payments, today);
  const seats = properties.reduce(
    (sum, property) => ({
      capacity: sum.capacity + property.seats.capacity,
      occupiedSeats: sum.occupiedSeats + property.seats.occupiedSeats,
      reservedSeats: sum.reservedSeats + property.seats.reservedSeats,
      availableSeats: sum.availableSeats + property.seats.availableSeats,
    }),
    { capacity: 0, occupiedSeats: 0, reservedSeats: 0, availableSeats: 0 },
  );
  const rooms: DashboardStats["rooms"] = {
    total: properties.reduce(
      (total, property) => total + property.roomsCount,
      0,
    ),
    ...seats,
    occupancyRate: seats.capacity
      ? Math.round((seats.occupiedSeats / seats.capacity) * 100)
      : 0,
  };

  return (
    <section aria-label="Owner overview" className="grid gap-4 lg:grid-cols-2">
      <figure className="grid gap-3 rounded-xl border bg-card p-5">
        <figcaption className="grid gap-0.5">
          <h3 className="text-sm font-semibold">Collected per month</h3>
          <p className="text-xs text-muted-foreground">
            Last 12 months across your rooms.
          </p>
        </figcaption>
        <RevenueTrendChart rows={rows} />
      </figure>
      <OccupancyRing rooms={rooms} />
    </section>
  );
}

function TenantOverview({
  statuses,
}: {
  statuses: { name: string; value: number }[];
}) {
  if (statuses.length === 0) {
    return (
      <EmptyState icon={FileTextIcon}>
        Your application activity will appear here once you apply for a room.
      </EmptyState>
    );
  }
  const total = statuses.reduce((sum, row) => sum + row.value, 0);
  return (
    <StatusChart
      title="Your applications"
      summary={`${total} application${total === 1 ? "" : "s"} by status.`}
      data={statuses}
    />
  );
}
