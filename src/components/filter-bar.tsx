import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// A GET form: filters become search params, so every filtered list has a shareable URL
export function FilterBar({
  action,
  children,
}: {
  action: string;
  children: ReactNode;
}) {
  return (
    <Form
      action={action}
      className="flex flex-wrap items-end gap-3 rounded-xl border bg-card p-3 shadow-[0_1px_2px_color-mix(in_oklch,var(--foreground)_5%,transparent)]"
    >
      {children}
      <div className="ml-auto flex gap-2">
        <Link
          href={action}
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "rounded-md text-muted-foreground",
          )}
        >
          Reset
        </Link>
        <Button type="submit" className="rounded-md px-5">
          Apply
        </Button>
      </div>
    </Form>
  );
}

export function FilterField({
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
    <div className={cn("grid gap-2.5", className)}>
      <Label htmlFor={htmlFor} className="text-xs text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}
