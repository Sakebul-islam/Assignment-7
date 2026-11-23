import type { LucideIcon } from "lucide-react";
import {
  BadgeCheckIcon,
  CheckIcon,
  ClockIcon,
  CreditCardIcon,
  HistoryIcon,
  LockKeyholeIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Accent, SectionHeading } from "@/components/home/section-heading";
import { cn } from "@/lib/utils";

function Tile({
  icon: Icon,
  title,
  text,
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "reveal flex flex-col gap-6 overflow-hidden rounded-xl border bg-card p-6 transition-shadow hover:shadow-float",
        className,
      )}
    >
      <div className="grid gap-2">
        <span className="flex size-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
          <Icon className="size-4.5" />
        </span>
        <h3 className="mt-2 text-lg font-semibold tracking-tight">{title}</h3>
        <p className="max-w-md text-sm text-muted-foreground">{text}</p>
      </div>
      {children ? (
        <div aria-hidden="true" className="mt-auto">
          {children}
        </div>
      ) : null}
    </div>
  );
}

const REVIEW_QUEUE = [
  { name: "Lake View House", area: "Dhanmondi", status: "Approved" },
  { name: "Green Nest", area: "Mirpur", status: "Approved" },
  { name: "Sky Residence", area: "Uttara", status: "In review" },
];

export function Features() {
  return (
    <section className="container-page py-24 sm:py-32">
      <SectionHeading
        eyebrow="Why RoomMate Hub"
        title={
          <>
            Built so nobody gets <Accent>double-booked</Accent>
          </>
        }
        description="Every seat, price and payment is tracked, so what you see is what you get."
      />

      <div className="mt-14 grid gap-4 lg:grid-cols-3">
        <Tile
          icon={ShieldCheckIcon}
          title="Every listing is checked first"
          text="Owners submit a property and our team reviews it before it goes public. Changing the title or address sends it back for review."
          className="lg:col-span-2"
        >
          <ul className="grid gap-2 rounded-2xl bg-surface p-3">
            {REVIEW_QUEUE.map((item) => (
              <li
                key={item.name}
                className="flex items-center justify-between gap-3 rounded-xl border bg-card px-3 py-2.5 text-sm"
              >
                <span className="truncate">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-muted-foreground"> · {item.area}</span>
                </span>
                <span
                  className={cn(
                    "flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium",
                    item.status === "Approved"
                      ? "bg-success-soft text-success"
                      : "bg-warning-soft text-warning",
                  )}
                >
                  {item.status === "Approved" ? (
                    <BadgeCheckIcon className="size-3.5" />
                  ) : (
                    <ClockIcon className="size-3.5" />
                  )}
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </Tile>

        <Tile
          icon={UsersRoundIcon}
          title="See every seat"
          text="Rooms are listed by seat, so you know exactly how many are taken, held or free."
        >
          <div className="grid grid-cols-4 gap-2 rounded-2xl bg-surface p-3">
            {(["occupied", "occupied", "reserved", "free"] as const).map(
              (seat, index) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed illustration
                  key={index}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-xl border text-[0.65rem] font-medium",
                    seat === "occupied" && "bg-foreground text-background",
                    seat === "reserved" &&
                      "border-warning/40 bg-warning-soft text-warning",
                    seat === "free" &&
                      "border-success/40 bg-success-soft text-success",
                  )}
                >
                  {seat === "occupied"
                    ? "Taken"
                    : seat === "reserved"
                      ? "Held"
                      : "Free"}
                </div>
              ),
            )}
          </div>
        </Tile>

        <Tile
          icon={LockKeyholeIcon}
          title="Price locked at approval"
          text="Once an owner approves you, your rent and deposit are fixed, even if the listing price changes later."
        >
          <div className="flex items-end justify-between rounded-2xl bg-surface p-4">
            <div>
              <p className="text-xs text-muted-foreground">Your rent</p>
              <p className="text-2xl font-semibold tracking-tight">৳6,500</p>
            </div>
            <span className="flex items-center gap-1 rounded-md bg-card px-2.5 py-1 text-xs font-medium shadow-sm">
              <LockKeyholeIcon className="size-3.5 text-brand" /> Locked
            </span>
          </div>
        </Tile>

        <Tile
          icon={CreditCardIcon}
          title="Secure online payments"
          text="Pay the move-in amount by card through Stripe. Card details never touch our servers."
        >
          <div className="grid gap-2 rounded-2xl bg-surface p-3">
            <div className="flex items-center justify-between rounded-xl border bg-card px-3 py-2.5 text-sm">
              <span className="font-mono text-muted-foreground">
                •••• •••• •••• 4242
              </span>
              <CreditCardIcon className="size-4 text-muted-foreground" />
            </div>
            <div className="flex h-9 items-center justify-center rounded-xl bg-foreground text-sm font-medium text-background">
              Pay ৳13,000
            </div>
          </div>
        </Tile>

        <Tile
          icon={HistoryIcon}
          title="A clear record of every step"
          text="Applications, approvals, payments and notices are all logged, so there's never a he-said-she-said."
        >
          <ol className="grid gap-2.5 rounded-2xl bg-surface p-4 text-sm">
            {[
              "Applied",
              "Approved by owner",
              "Move-in paid",
              "Tenancy started",
            ].map((event) => (
              <li key={event} className="flex items-center gap-2.5">
                <span className="flex size-5 items-center justify-center rounded-md bg-success-soft text-success">
                  <CheckIcon className="size-3" />
                </span>
                {event}
              </li>
            ))}
          </ol>
        </Tile>
      </div>
    </section>
  );
}
