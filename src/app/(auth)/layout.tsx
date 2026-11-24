import {
  BadgeCheckIcon,
  CreditCardIcon,
  LockKeyholeIcon,
  ShieldCheckIcon,
} from "lucide-react";
import Link from "next/link";
import { Accent } from "@/components/home/section-heading";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";

const POINTS = [
  {
    icon: ShieldCheckIcon,
    text: "Every property is reviewed before it's listed",
  },
  {
    icon: LockKeyholeIcon,
    text: "Seat held for 48 hours, price locked at approval",
  },
  { icon: CreditCardIcon, text: "Pay the move-in amount securely with Stripe" },
];

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-svh min-w-0 flex-1 lg:grid-cols-[1fr_1.05fr]">
      <div className="flex min-w-0 flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </div>
        <main className="flex min-w-0 flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm min-w-0">{children}</div>
        </main>
        <p className="text-center text-xs text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            ← Back to RoomMate Hub
          </Link>
        </p>
      </div>

      {/* brand panel, dark in both themes */}
      <aside className="dark relative m-3 hidden overflow-hidden rounded-2xl bg-background text-foreground ring-1 ring-white/10 lg:sticky lg:top-3 lg:flex lg:h-[calc(100svh-1.5rem)] lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute -top-24 -right-24 size-[32rem] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand)_40%,transparent),transparent)]" />
        <div className="absolute -bottom-40 -left-20 size-[26rem] rounded-full bg-[radial-gradient(closest-side,oklch(0.75_0.12_50/0.25),transparent)]" />
        <div className="absolute inset-0 bg-dots opacity-25 [mask-image:linear-gradient(to_bottom,black,transparent)]" />

        <div className="relative flex items-center gap-2 text-sm text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" /> Rooms and
          roommates in Dhaka
        </div>

        <div className="relative grid gap-8">
          <h2 className="max-w-md text-4xl leading-[1.08] font-semibold tracking-tight">
            Your next room, <Accent>without the guesswork.</Accent>
          </h2>
          <ul className="grid gap-4">
            {POINTS.map((point) => (
              <li key={point.text} className="flex items-center gap-3 text-sm">
                <span className="flex size-9 items-center justify-center rounded-xl bg-white/8 text-brand ring-1 ring-white/10">
                  <point.icon className="size-4.5" />
                </span>
                {point.text}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-3 rounded-2xl border bg-card/70 p-4 backdrop-blur">
          <span className="flex size-9 items-center justify-center rounded-md bg-success-soft text-success">
            <BadgeCheckIcon className="size-4.5" />
          </span>
          <div className="text-sm">
            <p className="font-medium">Application approved</p>
            <p className="text-muted-foreground">
              Your seat is held while you pay. No one else can take it.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
