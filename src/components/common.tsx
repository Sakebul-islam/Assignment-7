import {
  AlertCircleIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  InboxIcon,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ApiErrorToast } from "@/components/api-error-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { label } from "@/lib/format";
import type { Meta } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 pb-2">
      <div className="grid gap-1.5">
        {eyebrow ? (
          <p className="text-xs font-medium tracking-wide text-brand uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-[1.75rem]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

type BadgeVariant = "success" | "warning" | "destructive" | "brand" | "muted";

const STATUS_VARIANT: Record<string, BadgeVariant> = {
  ACTIVE: "success",
  APPROVED: "success",
  PAID: "success",
  CONVERTED: "success",
  PENDING: "warning",
  NOTICE_GIVEN: "warning",
  REJECTED: "destructive",
  BLOCKED: "destructive",
  FAILED: "destructive",
  ADMIN: "brand",
  OWNER: "brand",
  TENANT: "brand",
};

export function StatusBadge({ status }: { status: string | null | undefined }) {
  if (!status) return null;
  const variant = STATUS_VARIANT[status] ?? "muted";
  return (
    <Badge variant={variant} className="gap-1.5 rounded-md">
      {variant === "brand" ? null : (
        <span className="size-1.5 rounded-full bg-current opacity-80" />
      )}
      {label(status)}
    </Badge>
  );
}

export function ApiError({
  statusCode,
  message,
}: {
  statusCode: number;
  message: string;
}) {
  return (
    <>
      <ApiErrorToast statusCode={statusCode} message={message} />
      <Alert variant="destructive" className="rounded-xl">
        <AlertCircleIcon />
        <AlertTitle>
          Something went wrong{statusCode ? ` (${statusCode})` : ""}
        </AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
    </>
  );
}

export function EmptyState({
  children,
  icon: Icon = InboxIcon,
  action,
}: {
  children: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed bg-card/50 px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon className="size-5" />
      </span>
      <div className="max-w-sm text-sm text-muted-foreground">{children}</div>
      {action}
    </div>
  );
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: rows }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder rows
        <Skeleton key={index} className="h-12 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholder cards
        <div key={index} className="grid gap-3">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}

export function DetailList({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="grid gap-1">
          <dt className="text-xs text-muted-foreground">{item.label}</dt>
          <dd className="font-medium break-words">{item.value ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

type SearchParams = Record<string, string | string[] | undefined>;

// 1 … p-1 p p+1 … last (all pages when there are 7 or fewer)
function pageList(page: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((n) => n >= 1 && n <= total)
    .sort((a, b) => a - b);
  const result: (number | "…")[] = [];
  for (const [index, n] of sorted.entries()) {
    if (index > 0 && n - (sorted[index - 1] ?? n) > 1) result.push("…");
    result.push(n);
  }
  return result;
}

export function Pagination({
  meta,
  pathname,
  searchParams,
  noun = "result",
  plural = `${noun}s`,
}: {
  meta?: Meta;
  pathname: string;
  searchParams: SearchParams;
  noun?: string;
  plural?: string;
}) {
  if (!meta || meta.total === 0) return null;

  const hrefFor = (page: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      const text = Array.isArray(value) ? value.join(",") : value;
      if (text && key !== "page") params.set(key, text);
    }
    params.set("page", String(page));
    return `${pathname}?${params.toString()}`;
  };

  const totalPages = Math.max(meta.totalPages, 1);
  const arrow = cn(
    buttonVariants({ variant: "outline", size: "icon-sm" }),
    "rounded-md",
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 text-sm text-muted-foreground">
      <span>
        {meta.total} {meta.total === 1 ? noun : plural}
      </span>
      {totalPages > 1 ? (
        <nav aria-label="Pagination" className="flex items-center gap-1">
          {meta.page > 1 ? (
            <Link
              className={arrow}
              href={hrefFor(meta.page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeftIcon />
            </Link>
          ) : (
            <span className={cn(arrow, "pointer-events-none opacity-40")}>
              <ChevronLeftIcon />
            </span>
          )}
          {pageList(meta.page, totalPages).map((item, index) =>
            item === "…" ? (
              // biome-ignore lint/suspicious/noArrayIndexKey: separators have no identity
              <span key={`gap-${index}`} className="px-1.5">
                …
              </span>
            ) : (
              <Link
                key={item}
                href={hrefFor(item)}
                aria-current={item === meta.page ? "page" : undefined}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md text-sm transition-colors",
                  item === meta.page
                    ? "bg-foreground font-medium text-background"
                    : "hover:bg-muted hover:text-foreground",
                )}
              >
                {item}
              </Link>
            ),
          )}
          {meta.page < totalPages ? (
            <Link
              className={arrow}
              href={hrefFor(meta.page + 1)}
              aria-label="Next page"
            >
              <ChevronRightIcon />
            </Link>
          ) : (
            <span className={cn(arrow, "pointer-events-none opacity-40")}>
              <ChevronRightIcon />
            </span>
          )}
        </nav>
      ) : null}
    </div>
  );
}

// Returns a single string value from searchParams
export function param(searchParams: SearchParams, key: string) {
  const value = searchParams[key];
  return typeof value === "string" ? value : undefined;
}

export type { SearchParams };
