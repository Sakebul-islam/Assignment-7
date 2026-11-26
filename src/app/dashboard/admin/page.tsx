import {
  BuildingIcon,
  CreditCardIcon,
  type LucideIcon,
  PercentIcon,
  UserPlusIcon,
  UsersRoundIcon,
  WalletIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ApplicationFunnelChart,
  SeatsChart,
  TopAreasChart,
  UsersByRoleChart,
} from "@/components/admin/stats-charts";
import { ApiError, PageHeader } from "@/components/common";
import { AdminPageSkeleton } from "@/components/page-skeletons";
import { api } from "@/lib/api";
import { label, money } from "@/lib/format";
import { requireSession } from "@/lib/session";
import type { DashboardStats } from "@/lib/types";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Platform stats" };

export default function AdminStatsPage() {
  return (
    <div className="grid gap-8">
      <PageHeader
        eyebrow="Admin"
        title="Platform stats"
        description="Users, listings, occupancy, revenue and the application funnel across RoomMate Hub."
      />
      <Suspense fallback={<AdminPageSkeleton />}>
        <Stats />
      </Suspense>
    </div>
  );
}

function StatCard({
  icon: Icon,
  title,
  value,
  tone,
}: {
  icon: LucideIcon;
  title: string;
  value: string | number;
  tone: string;
}) {
  return (
    <div className="grid gap-3 rounded-xl border bg-card p-4 sm:p-5">
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-md",
          tone,
        )}
      >
        <Icon className="size-4.5" />
      </span>
      <div>
        <p className="text-2xl font-semibold tracking-tight tabular-nums sm:text-3xl">
          {value}
        </p>
        <p className="text-sm text-muted-foreground">{title}</p>
      </div>
    </div>
  );
}

function Breakdown({
  title,
  values,
}: {
  title: string;
  values: Record<string, number | undefined>;
}) {
  const entries = Object.entries(values);
  return (
    <div className="grid content-start gap-3 rounded-xl border bg-card p-5">
      <h3 className="text-sm font-semibold">{title}</h3>
      <dl className="grid gap-2 text-sm">
        {entries.length === 0 ? (
          <p className="text-muted-foreground">None</p>
        ) : null}
        {entries.map(([key, value]) => (
          <div key={key} className="flex justify-between">
            <dt className="text-muted-foreground">{label(key)}</dt>
            <dd className="font-medium tabular-nums">{value ?? 0}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

async function Stats() {
  await requireSession("ADMIN");
  const response = await api<DashboardStats>("/admin/dashboard-stats");
  if (!response.success) {
    return (
      <ApiError statusCode={response.statusCode} message={response.message} />
    );
  }
  const stats = response.data;
  const totalUsers = Object.values(stats.users.byRole).reduce(
    (sum, value) => sum + (value ?? 0),
    0,
  );
  const approved = stats.properties.byStatus.APPROVED ?? 0;

  return (
    <div className="grid gap-8">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          icon={WalletIcon}
          title="Revenue, all time"
          value={money(stats.revenue.allTime)}
          tone="bg-success-soft text-success"
        />
        <StatCard
          icon={CreditCardIcon}
          title="Revenue this month"
          value={money(stats.revenue.thisMonth)}
          tone="bg-brand-soft text-brand"
        />
        <StatCard
          icon={PercentIcon}
          title="Seat occupancy"
          value={`${stats.rooms.occupancyRate}%`}
          tone="bg-warning-soft text-warning"
        />
        <StatCard
          icon={UsersRoundIcon}
          title="Users"
          value={totalUsers}
          tone="bg-muted text-foreground"
        />
        <StatCard
          icon={UserPlusIcon}
          title="New users this month"
          value={stats.users.newThisMonth}
          tone="bg-muted text-foreground"
        />
        <StatCard
          icon={BuildingIcon}
          title="Approved properties"
          value={approved}
          tone="bg-muted text-foreground"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <UsersByRoleChart users={stats.users} />
        <ApplicationFunnelChart applications={stats.applications} />
        <SeatsChart rooms={stats.rooms} />
        <TopAreasChart topAreas={stats.topAreas} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Breakdown title="Users by status" values={stats.users.byStatus} />
        <Breakdown
          title="Properties by status"
          values={stats.properties.byStatus}
        />
        <Breakdown
          title="Money"
          values={{
            REFUNDED: Number(stats.revenue.refunded),
            ROOMS: stats.rooms.total,
            TOTAL_SEATS: stats.rooms.capacity,
          }}
        />
      </div>
    </div>
  );
}
