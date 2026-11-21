import type { Payment } from "@/lib/types";

export type MonthlyEarning = { month: string; label: string; amount: number };

// The last 12 months, oldest first, with ৳0 for months without payments
export function lastTwelveMonths(today: string): MonthlyEarning[] {
  const [year, month] = today.split("-").map(Number);
  const rows: MonthlyEarning[] = [];
  for (let offset = 11; offset >= 0; offset--) {
    const date = new Date(Date.UTC(year ?? 2026, (month ?? 1) - 1 - offset, 1));
    const key = date.toISOString().slice(0, 7);
    rows.push({
      month: key,
      label: date.toLocaleDateString("en-GB", {
        month: "short",
        timeZone: "UTC",
      }),
      amount: 0,
    });
  }
  return rows;
}

export function monthlyEarnings(payments: Payment[], today: string) {
  const rows = lastTwelveMonths(today);
  for (const payment of payments) {
    if (payment.status !== "PAID") continue;
    const key = (payment.paidAt ?? payment.createdAt).slice(0, 7);
    const row = rows.find((item) => item.month === key);
    if (row) row.amount += Number(payment.amount);
  }
  return rows;
}
