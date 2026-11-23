import {
  ArrowRightIcon,
  BuildingIcon,
  CheckIcon,
  ImagePlusIcon,
  WalletIcon,
  XIcon,
} from "lucide-react";
import Link from "next/link";
import { Accent, Eyebrow } from "@/components/home/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const POINTS = [
  {
    icon: ImagePlusIcon,
    title: "List in minutes",
    text: "Add the property, its rooms and photos. Set capacity, rent and deposit per room.",
  },
  {
    icon: CheckIcon,
    title: "Approve with one click",
    text: "Review each applicant's note and move-in date. Approving holds the seat for 48 hours.",
  },
  {
    icon: WalletIcon,
    title: "Get paid online",
    text: "Tenants pay the deposit and first month by card. The tenancy starts on its own.",
  },
];

const APPLICANTS = [
  { name: "Ayesha R.", room: "Shared room · Seat 2", date: "Moves in 1 Dec" },
  { name: "Tanvir H.", room: "Single room", date: "Moves in 5 Dec" },
];

export function Owners() {
  return (
    <section id="owners" className="container-page py-8">
      {/* "dark" applies the dark colour tokens to this panel in both themes */}
      <div className="dark relative overflow-hidden rounded-2xl bg-background p-6 text-foreground ring-1 ring-white/10 sm:p-12 lg:p-16">
        <div className="absolute -top-32 -left-24 size-[30rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand)_35%,transparent),transparent)]" />
        <div className="absolute inset-0 bg-dots opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent)]" />

        <div className="relative grid items-center gap-12 lg:grid-cols-[1fr_1.05fr]">
          <div className="reveal grid gap-6">
            <Eyebrow className="w-fit border-white/10 bg-white/5">
              <BuildingIcon className="size-3.5" /> For property owners
            </Eyebrow>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-[2.6rem] sm:leading-[1.08]">
              Fill every seat, <Accent>without the chasing.</Accent>
            </h2>
            <p className="max-w-md text-muted-foreground sm:text-lg">
              Manage applications, payments and notices for every room in one
              dashboard.
            </p>
            <ul className="grid gap-5">
              {POINTS.map((point) => (
                <li key={point.title} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/8 text-brand ring-1 ring-white/10">
                    <point.icon className="size-4.5" />
                  </span>
                  <div className="grid gap-0.5">
                    <p className="font-medium">{point.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {point.text}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/register?role=OWNER"
                className={cn(buttonVariants({ size: "xl" }))}
              >
                List your property <ArrowRightIcon />
              </Link>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline", size: "xl" }),
                  "bg-transparent",
                )}
              >
                Owner log in
              </Link>
            </div>
          </div>

          {/* dashboard preview */}
          <div
            aria-hidden="true"
            className="reveal grid gap-3 rounded-lg border bg-card/80 p-4 shadow-2xl backdrop-blur"
          >
            <div className="flex items-center justify-between px-1">
              <p className="text-sm font-medium">Owner dashboard</p>
              <span className="flex gap-1">
                <span className="size-2.5 rounded-full bg-white/15" />
                <span className="size-2.5 rounded-full bg-white/15" />
                <span className="size-2.5 rounded-full bg-white/15" />
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Occupancy", value: "86%" },
                { label: "Pending", value: "2" },
                { label: "Collected", value: "৳48k" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border bg-background/60 p-3"
                >
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="mt-1 text-xl font-semibold tracking-tight">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border bg-background/60 p-3">
              <div className="mb-2 flex h-16 items-end gap-1.5">
                {[38, 52, 45, 64, 58, 72, 80, 76, 88, 84, 92, 86].map(
                  (height, index) => (
                    <span
                      // biome-ignore lint/suspicious/noArrayIndexKey: fixed illustration
                      key={index}
                      className="flex-1 rounded-t-sm bg-brand/70"
                      style={{ height: `${height}%` }}
                    />
                  ),
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Seats filled over the year
              </p>
            </div>
            <ul className="grid gap-2">
              {APPLICANTS.map((applicant) => (
                <li
                  key={applicant.name}
                  className="flex items-center gap-3 rounded-2xl border bg-background/60 px-3 py-2.5"
                >
                  <span className="flex size-8 items-center justify-center rounded-md bg-brand-soft text-xs font-semibold text-brand">
                    {applicant.name.slice(0, 1)}
                  </span>
                  <div className="grid min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {applicant.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {applicant.room} · {applicant.date}
                    </p>
                  </div>
                  <span className="flex size-7 items-center justify-center rounded-md border text-muted-foreground">
                    <XIcon className="size-3.5" />
                  </span>
                  <span className="flex size-7 items-center justify-center rounded-md bg-success text-background">
                    <CheckIcon className="size-3.5" />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
