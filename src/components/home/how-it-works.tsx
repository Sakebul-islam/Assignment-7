import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarDaysIcon,
  HomeIcon,
  MessageSquareTextIcon,
  SearchIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { Accent, SectionHeading } from "@/components/home/section-heading";

function Step({
  number,
  title,
  text,
  children,
}: {
  number: string;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <li className="reveal group grid grid-rows-[auto_1fr] gap-5 rounded-xl border bg-card p-5 transition-shadow hover:shadow-float">
      <div className="grid gap-2">
        <span className="font-mono text-xs text-muted-foreground">
          {number}
        </span>
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        <p className="text-sm text-muted-foreground">{text}</p>
      </div>
      <div
        aria-hidden="true"
        className="flex min-h-36 flex-col justify-end gap-2 rounded-2xl bg-surface p-3"
      >
        {children}
      </div>
    </li>
  );
}

function MiniPill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border bg-card px-2.5 py-1 text-xs">
      {children}
    </span>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 -z-10 bg-surface" />
      <div className="container-page">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              From search to keys in <Accent>four steps</Accent>
            </>
          }
          description="No calls back and forth, no cash in envelopes. Every step happens in the app and leaves a clear record."
        />

        <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Step
            number="01"
            title="Search verified rooms"
            text="Filter by area, budget, room type and move-in date. Only admin-approved properties are listed."
          >
            <div className="flex flex-wrap gap-1.5">
              <MiniPill>
                <SearchIcon className="size-3" /> Mirpur
              </MiniPill>
              <MiniPill>Up to ৳8,000</MiniPill>
              <MiniPill>Single room</MiniPill>
            </div>
            <div className="flex items-center justify-between rounded-xl border bg-card px-3 py-2 text-xs">
              <span className="font-medium">12 rooms found</span>
              <ArrowRightIcon className="size-3.5 text-muted-foreground" />
            </div>
          </Step>

          <Step
            number="02"
            title="Apply for a seat"
            text="Pick a move-in date and add a short note. You can keep up to three applications open at once."
          >
            <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-foreground px-3 py-2 text-xs text-background">
              Final-year student, quiet and tidy. Can move in on the 1st.
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDaysIcon className="size-3.5" /> Move-in in 5 days
            </div>
          </Step>

          <Step
            number="03"
            title="Owner approves"
            text="Your seat is held for 48 hours and the price is locked, so nobody else can take it while you pay."
          >
            <div className="flex items-center gap-2 text-xs">
              <span className="rounded-md bg-warning-soft px-2 py-0.5 font-medium text-warning line-through decoration-1">
                Pending
              </span>
              <ArrowRightIcon className="size-3 text-muted-foreground" />
              <span className="rounded-md bg-success-soft px-2 py-0.5 font-medium text-success">
                Approved
              </span>
            </div>
            <div className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs">
              <BadgeCheckIcon className="size-4 text-success" />
              Seat reserved for the next 48h
            </div>
          </Step>

          <Step
            number="04"
            title="Pay and move in"
            text="Pay the deposit and first month online. Your tenancy starts automatically once the payment clears."
          >
            <div className="grid gap-1 rounded-xl border bg-card px-3 py-2 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Deposit + first month</span>
                <span>৳13,000</span>
              </div>
              <div className="flex justify-between font-medium">
                <span>Paid</span>
                <span className="text-success">✓</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium">
              <HomeIcon className="size-3.5 text-brand" /> Tenancy active
              <MessageSquareTextIcon className="ml-auto size-3.5 text-muted-foreground" />
            </div>
          </Step>
        </ol>
      </div>
    </section>
  );
}
