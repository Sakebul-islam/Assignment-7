import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { type Choice, ChoiceSelect } from "@/components/choice-select";
import type { SearchParams } from "@/components/common";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// GET form for the public listing pages: a main search bar, plus a "More filters" drawer.
// Inputs inside the closed <details> are still submitted with the form.
export function ListingSearch({
  action,
  primary,
  more,
  moreOpen,
}: {
  action: string;
  primary: ReactNode;
  more?: ReactNode;
  moreOpen?: boolean;
}) {
  return (
    <Form action={action} className="grid gap-3">
      <div className="grid gap-1 rounded-xl border bg-card p-1.5 shadow-float sm:flex sm:items-center sm:rounded-md">
        {primary}
        <button
          type="submit"
          className="flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          <SearchIcon className="size-4" /> Search
        </button>
      </div>
      {more ? (
        <details open={moreOpen} className="group">
          <summary className="flex w-fit cursor-pointer list-none items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&::-webkit-details-marker]:hidden">
            <SlidersHorizontalIcon className="size-4" />
            <span className="group-open:hidden">More filters</span>
            <span className="hidden group-open:inline">Fewer filters</span>
          </summary>
          <div className="mt-3 grid gap-4 rounded-xl border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4">
            {more}
          </div>
        </details>
      ) : null}
    </Form>
  );
}

const barField =
  "h-11 w-full min-w-0 appearance-none rounded-md bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:bg-muted/60";

// A borderless field inside the main search bar
export function BarInput({
  label,
  className,
  divider,
  ...props
}: React.ComponentProps<"input"> & { label: string; divider?: boolean }) {
  return (
    <label
      className={cn(
        "grid flex-1",
        divider && "max-sm:border-t sm:border-l",
        className,
      )}
    >
      <span className="sr-only">{label}</span>
      <input className={barField} {...props} />
    </label>
  );
}

// Trigger styles that make the shadcn Select sit flush inside the search bar
export const barSelectTrigger =
  "h-11 w-full rounded-md border-0 bg-transparent px-4 shadow-none focus-visible:bg-muted/60 focus-visible:ring-0 dark:bg-transparent dark:hover:bg-muted/60";

export function BarSelect({
  label,
  name,
  choices,
  defaultValue,
  className,
  divider,
}: {
  label: string;
  name: string;
  choices: readonly Choice[];
  defaultValue?: string;
  className?: string;
  divider?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid flex-1",
        divider && "max-sm:border-t sm:border-l",
        className,
      )}
    >
      <ChoiceSelect
        name={name}
        aria-label={label}
        choices={choices}
        defaultValue={defaultValue}
        triggerClassName={barSelectTrigger}
      />
    </div>
  );
}

export function MoreField({
  label,
  htmlFor,
  children,
  className,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("grid content-start gap-2.5", className)}>
      <Label htmlFor={htmlFor} className="text-xs text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}

// Chips for the filters in the URL; each one links to the same page without that filter
export function ActiveFilters({
  pathname,
  searchParams,
  labels,
}: {
  pathname: string;
  searchParams: SearchParams;
  labels: Record<string, (value: string) => string>;
}) {
  const active = Object.entries(searchParams).flatMap(([key, value]) => {
    const text = Array.isArray(value) ? value.join(",") : value;
    return text && labels[key] ? [{ key, text }] : [];
  });
  if (!active.length) return null;

  const without = (skip: string) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      const text = Array.isArray(value) ? value.join(",") : value;
      if (text && key !== skip && key !== "page") params.set(key, text);
    }
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {active.map(({ key, text }) => (
        <Link
          key={key}
          href={without(key)}
          className="flex items-center gap-1.5 rounded-md border bg-card py-1 pr-2 pl-3 text-xs font-medium transition-colors hover:bg-muted"
        >
          {labels[key]?.(text)}
          <XIcon className="size-3.5 text-muted-foreground" />
        </Link>
      ))}
      <Link
        href={pathname}
        className="rounded-md px-2 py-1 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Clear all
      </Link>
    </div>
  );
}
