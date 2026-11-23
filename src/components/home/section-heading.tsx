import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-md border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm backdrop-blur",
        className,
      )}
    >
      {children}
    </span>
  );
}

// Headings use the sans face with an italic serif word for contrast: <Accent>people.</Accent>
export function Accent({ children }: { children: ReactNode }) {
  return (
    <span className="font-display-accent text-[1.08em] text-brand">
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "reveal grid gap-4",
        align === "center"
          ? "mx-auto max-w-2xl justify-items-center text-center"
          : "max-w-xl justify-items-start",
        className,
      )}
    >
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-[2.6rem] sm:leading-[1.08]">
        {title}
      </h2>
      {description ? (
        <p className="text-base text-pretty text-muted-foreground sm:text-lg">
          {description}
        </p>
      ) : null}
    </div>
  );
}
