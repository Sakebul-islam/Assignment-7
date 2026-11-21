// Display helpers. Dates are shown in Asia/Dhaka, the backend's business time zone.

const moneyFormat = new Intl.NumberFormat("en-BD", {
  maximumFractionDigits: 2,
});

export function money(
  value: string | number | null | undefined,
  currency = "bdt",
) {
  if (value === null || value === undefined || value === "") return "—";
  const symbol =
    currency.toLowerCase() === "bdt" ? "৳" : `${currency.toUpperCase()} `;
  return `${symbol}${moneyFormat.format(Number(value))}`;
}

export function date(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function dateTime(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// YYYY-MM-DD in Asia/Dhaka, for <input type="date"> values
export function dhakaDay(offsetDays = 0, from: Date = new Date()) {
  const shifted = new Date(from.getTime() + offsetDays * 86_400_000);
  return shifted.toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
}

// Words that keep their own spelling instead of Title Case
const SPECIAL_LABELS: Record<string, string> = {
  AC: "AC",
  CCTV: "CCTV",
  WIFI: "Wi-Fi",
  MOVE_IN: "Move-in",
  asc: "Ascending",
  desc: "Descending",
  true: "Free seats only",
  false: "Include full rooms",
};

export function label(value: string | null | undefined) {
  if (!value) return "—";
  if (SPECIAL_LABELS[value]) return SPECIAL_LABELS[value];
  return value
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function shortId(id: string) {
  return id.slice(-8);
}
