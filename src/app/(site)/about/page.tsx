import {
  ArrowRightIcon,
  BuildingIcon,
  CodeIcon,
  HistoryIcon,
  LockKeyholeIcon,
  SearchIcon,
  ShieldCheckIcon,
  UsersRoundIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Accent } from "@/components/home/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { EXTERNAL_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";

const description =
  "RoomMate Hub helps students and young professionals in Dhaka find verified rooms and compatible roommates, with seat holds, locked prices and online move-in payments.";

export const metadata: Metadata = {
  title: "About",
  description,
  openGraph: { title: "About RoomMate Hub", description },
};

const PROBLEMS = [
  {
    icon: ShieldCheckIcon,
    title: "Unverified listings",
    text: "Rooms are found through social media groups and word of mouth. Nobody checks that the place exists as described.",
    fix: "Every property is reviewed by our team before it goes public.",
  },
  {
    icon: UsersRoundIcon,
    title: "The same seat promised twice",
    text: "With no shared record, an owner can tell two people the last bed is theirs.",
    fix: "Seats are counted one by one. Approving an applicant holds a seat for 48 hours; nobody else can take it.",
  },
  {
    icon: LockKeyholeIcon,
    title: "Prices that change at the door",
    text: "The rent agreed on the phone is not the rent asked for on move-in day.",
    fix: "Rent and deposit are locked the moment an owner approves you.",
  },
  {
    icon: HistoryIcon,
    title: "Cash with no receipt",
    text: "Deposits are paid in cash with nothing to show for it later.",
    fix: "Move-in payments go through Stripe and every step is logged for both sides.",
  },
];

const ROLES = [
  {
    icon: SearchIcon,
    title: "Tenants",
    text: "Search rooms, apply for a seat, pay the move-in amount and give notice when it's time to leave.",
  },
  {
    icon: BuildingIcon,
    title: "Owners",
    text: "List properties and rooms seat by seat, review applicants, collect payments and manage tenancies.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Admins",
    text: "Verify listings, manage accounts, watch platform statistics and the full audit log.",
  },
];

export default function AboutPage() {
  return (
    <div className="container-page grid gap-20 pt-10 pb-8 sm:pt-14">
      <section className="grid gap-6">
        <p className="text-xs font-medium tracking-wide text-brand uppercase">
          About RoomMate Hub
        </p>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.08]">
          Finding a room in Dhaka shouldn't depend on{" "}
          <Accent>luck and a stranger's word.</Accent>
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          RoomMate Hub is a housing and roommate platform for students and young
          professionals. Owners list rooms seat by seat, our team verifies every
          property, and tenants apply, get approved and pay online, with a clear
          record of every step.
        </p>
        <Suspense fallback={<Skeleton className="h-20 w-full max-w-2xl" />}>
          <LiveNumbers />
        </Suspense>
      </section>

      <section className="grid gap-8">
        <h2 className="text-2xl font-semibold tracking-tight">
          The problems we set out to fix
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {PROBLEMS.map((item) => (
            <div
              key={item.title}
              className="grid gap-4 rounded-xl border bg-card p-6"
            >
              <span className="flex size-9 items-center justify-center rounded-md bg-brand-soft text-brand">
                <item.icon className="size-4.5" />
              </span>
              <div className="grid gap-1">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.text}</p>
              </div>
              <p className="rounded-md bg-success-soft px-3 py-2 text-sm text-success">
                {item.fix}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-8">
        <h2 className="text-2xl font-semibold tracking-tight">
          Three roles, one shared record
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {ROLES.map((role) => (
            <div
              key={role.title}
              className="grid gap-3 rounded-xl border bg-card p-6"
            >
              <span className="flex size-9 items-center justify-center rounded-md bg-muted">
                <role.icon className="size-4.5" />
              </span>
              <h3 className="font-semibold">{role.title}</h3>
              <p className="text-sm text-muted-foreground">{role.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-6 rounded-2xl border bg-card p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div className="grid gap-2">
          <p className="text-xs font-medium tracking-wide text-brand uppercase">
            Built by
          </p>
          <h2 className="text-xl font-semibold tracking-tight">
            Sakebul Islam
          </h2>
          <p className="max-w-xl text-sm text-muted-foreground">
            RoomMate Hub is a full-stack project built for the Programming Hero
            Level 2 course (student ID L2B7-0336): a Node.js, Express, Prisma
            and PostgreSQL API with Stripe payments, and this Next.js frontend.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={EXTERNAL_LINKS.repo}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <CodeIcon /> Backend source
          </a>
          <a
            href={EXTERNAL_LINKS.apiDocs}
            target="_blank"
            rel="noreferrer"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            API docs <ArrowRightIcon />
          </a>
        </div>
      </section>

      <section className="grid justify-items-center gap-4 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">
          Ready to look around?
        </h2>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/rooms?onlyAvailable=true"
            className={cn(buttonVariants({ size: "lg" }))}
          >
            Browse rooms <ArrowRightIcon />
          </Link>
          <Link
            href="/how-it-works"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            See how it works
          </Link>
        </div>
      </section>
    </div>
  );
}

async function total(
  path: string,
  query: Record<string, string | number> = {},
) {
  const response = await api<unknown[]>(path, {
    token: null,
    query: { limit: 1, ...query },
  });
  return response.success ? (response.meta?.total ?? 0) : null;
}

async function LiveNumbers() {
  const [properties, rooms, open] = await Promise.all([
    total("/properties"),
    total("/rooms"),
    total("/rooms", { onlyAvailable: "true" }),
  ]);
  const stats = [
    { value: properties ?? "—", label: "verified properties" },
    { value: rooms ?? "—", label: "rooms listed" },
    { value: open ?? "—", label: "rooms with free seats today" },
  ];
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-4">
      {stats.map((stat) => (
        <div key={stat.label}>
          <dd className="text-3xl font-semibold tracking-tight">
            {stat.value}
          </dd>
          <dt className="text-sm text-muted-foreground">{stat.label}</dt>
        </div>
      ))}
    </dl>
  );
}
