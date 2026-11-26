"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { label } from "@/lib/format";
import type { DashboardStats } from "@/lib/types";

const COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const tooltipStyle = {
  contentStyle: {
    background: "var(--popover)",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-md)",
    color: "var(--popover-foreground)",
    fontSize: 12,
  },
  itemStyle: { color: "var(--popover-foreground)" },
  cursor: { fill: "color-mix(in oklch, var(--foreground) 6%, transparent)" },
};

function ChartCard({
  title,
  summary,
  children,
}: {
  title: string;
  summary: string;
  children: React.ReactNode;
}) {
  return (
    <figure className="grid gap-3 rounded-xl border bg-card p-5">
      <figcaption className="grid gap-0.5">
        <h3 className="text-sm font-semibold">{title}</h3>
        {/* Spoken summary for screen readers; the chart itself is decorative */}
        <p className="text-xs text-muted-foreground">{summary}</p>
      </figcaption>
      <div className="h-64" aria-hidden="true">
        {children}
      </div>
    </figure>
  );
}

function toRows(values: Partial<Record<string, number>>) {
  return Object.entries(values)
    .filter(([, value]) => (value ?? 0) > 0)
    .map(([key, value]) => ({ name: label(key), value: value ?? 0 }));
}

export function UsersByRoleChart({
  users,
}: {
  users: DashboardStats["users"];
}) {
  const rows = toRows(users.byRole);
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <ChartCard
      title="Users by role"
      summary={`${total} users: ${rows.map((row) => `${row.value} ${row.name.toLowerCase()}`).join(", ")}.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={rows}
            dataKey="value"
            nameKey="name"
            innerRadius="55%"
            outerRadius="85%"
            paddingAngle={3}
            stroke="var(--card)"
          >
            {rows.map((row, index) => (
              <Cell key={row.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip {...tooltipStyle} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ApplicationFunnelChart({
  applications,
}: {
  applications: DashboardStats["applications"];
}) {
  const order = [
    "PENDING",
    "APPROVED",
    "CONVERTED",
    "REJECTED",
    "WITHDRAWN",
    "EXPIRED",
  ];
  const rows = order.map((key) => ({
    name: label(key),
    value:
      applications.thisMonthByStatus[
        key as keyof typeof applications.thisMonthByStatus
      ] ?? 0,
  }));
  const total = rows.reduce((sum, row) => sum + row.value, 0);
  return (
    <ChartCard
      title="Applications this month"
      summary={`${total} applications this month: ${
        rows
          .filter((row) => row.value)
          .map((row) => `${row.value} ${row.name.toLowerCase()}`)
          .join(", ") || "none yet"
      }.`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={rows}
          margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
        >
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip {...tooltipStyle} />
          <Bar
            dataKey="value"
            name="Applications"
            radius={[6, 6, 0, 0]}
            fill="var(--chart-1)"
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function SeatsChart({ rooms }: { rooms: DashboardStats["rooms"] }) {
  const rows = [
    {
      name: "Seats",
      Occupied: rooms.occupiedSeats,
      Reserved: rooms.reservedSeats,
      Free: rooms.availableSeats,
    },
  ];
  return (
    <ChartCard
      title="Seat occupancy"
      summary={`${rooms.capacity} seats across ${rooms.total} rooms: ${rooms.occupiedSeats} occupied, ${rooms.reservedSeats} reserved, ${rooms.availableSeats} free (${rooms.occupancyRate}% occupancy).`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={rows}
          layout="vertical"
          margin={{ top: 24, right: 8, left: 8, bottom: 0 }}
          barSize={40}
        >
          <XAxis type="number" hide domain={[0, rooms.capacity || 1]} />
          <YAxis type="category" dataKey="name" hide />
          <Tooltip {...tooltipStyle} />
          <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
          <Bar
            dataKey="Occupied"
            stackId="seats"
            fill="var(--chart-1)"
            radius={[6, 0, 0, 6]}
          />
          <Bar dataKey="Reserved" stackId="seats" fill="var(--chart-4)" />
          <Bar
            dataKey="Free"
            stackId="seats"
            fill="var(--chart-3)"
            radius={[0, 6, 6, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function TopAreasChart({
  topAreas,
}: {
  topAreas: DashboardStats["topAreas"];
}) {
  const rows = topAreas.slice(0, 6).map((row) => ({
    name: row.area,
    value: row.applications,
  }));
  return (
    <ChartCard
      title="Most applied-for areas"
      summary={
        rows.length
          ? rows.map((row) => `${row.name}: ${row.value}`).join(", ")
          : "No applications yet."
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={rows}
          layout="vertical"
          margin={{ top: 0, right: 16, left: 8, bottom: 0 }}
        >
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={88}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip {...tooltipStyle} />
          <Bar
            dataKey="value"
            name="Applications"
            radius={[0, 6, 6, 0]}
            fill="var(--chart-2)"
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
