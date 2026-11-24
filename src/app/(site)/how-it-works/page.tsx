import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Cta } from "@/components/home/cta";
import { HowItWorks } from "@/components/home/how-it-works";
import { Owners } from "@/components/home/owners";
import { Accent } from "@/components/home/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const description =
  "From search to keys in four steps: find a verified room, apply, get approved with a 48-hour seat hold, and pay the move-in amount online.";

export const metadata: Metadata = {
  title: "How it works",
  description,
  openGraph: { title: "How RoomMate Hub works", description },
};

const TENANT_STEPS = [
  ["Create a free account", "Sign up as a tenant with your email or Google."],
  [
    "Search verified rooms",
    "Filter by area, budget, room type and the date you want to move in.",
  ],
  [
    "Apply for a seat",
    "Pick a move-in date and send a short note to the owner.",
  ],
  ["Get approved", "Your seat is held for 48 hours and the price is locked."],
  [
    "Pay the move-in amount",
    "Deposit plus first month, by card through Stripe.",
  ],
  [
    "Move in",
    "Your tenancy starts automatically. Give 30 days' notice when you want to leave.",
  ],
];

const OWNER_STEPS = [
  ["Create an owner account", "Sign up as an owner."],
  [
    "Add your property",
    "Title, address, amenities, house rules and photos. Our team reviews it.",
  ],
  [
    "Add rooms with seats",
    "Set the room type, number of seats, rent, deposit and availability date.",
  ],
  [
    "Review applicants",
    "Approve or decline. Approving holds a seat for 48 hours at the current price.",
  ],
  ["Get paid", "The tenant pays online and the tenancy starts on its own."],
  [
    "Manage tenancies",
    "See notices, end tenancies and keep every seat accounted for.",
  ],
];

function Steps({
  title,
  steps,
  href,
  cta,
}: {
  title: string;
  steps: string[][];
  href: string;
  cta: string;
}) {
  return (
    <div className="grid content-start gap-6 rounded-2xl border bg-card p-6 sm:p-8">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <ol className="grid gap-4">
        {steps.map(([heading, text], index) => (
          <li key={heading} className="flex gap-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-soft font-mono text-xs font-semibold text-brand">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <p className="font-medium">{heading}</p>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={href} className={cn(buttonVariants(), "w-fit")}>
        {cta} <ArrowRightIcon />
      </Link>
    </div>
  );
}

export default function HowItWorksPage() {
  return (
    <>
      <div className="container-page grid gap-12 pt-10 pb-4 sm:pt-14">
        <div className="grid gap-3">
          <p className="text-xs font-medium tracking-wide text-brand uppercase">
            How it works
          </p>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            From search to keys, <Accent>step by step</Accent>
          </h1>
          <p className="max-w-xl text-muted-foreground">
            Whether you're looking for a room or renting one out, every step
            happens in the app and leaves a clear record.
          </p>
        </div>
        <div className="grid gap-6 lg:grid-cols-2">
          <Steps
            title="For tenants"
            steps={TENANT_STEPS}
            href="/rooms?onlyAvailable=true"
            cta="Browse rooms"
          />
          <Steps
            title="For owners"
            steps={OWNER_STEPS}
            href="/register?role=OWNER"
            cta="List your property"
          />
        </div>
      </div>
      <HowItWorks />
      <Owners />
      <Cta />
    </>
  );
}
