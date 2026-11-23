import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { Accent } from "@/components/home/section-heading";
import { LogoMark } from "@/components/site/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Cta() {
  return (
    <section className="container-page pb-8">
      <div className="reveal relative overflow-hidden rounded-2xl border bg-card px-6 py-16 text-center sm:px-12 sm:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_100%,color-mix(in_oklch,var(--brand)_20%,transparent),transparent_70%)]" />
        <div className="absolute inset-0 bg-dots opacity-50 [mask-image:radial-gradient(60%_70%_at_50%_100%,black,transparent)]" />

        <div className="relative grid justify-items-center gap-6">
          <LogoMark className="size-12 shadow-float rounded-lg" />
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.05]">
            Your next room is <Accent>a few clicks away.</Accent>
          </h2>
          <p className="max-w-md text-muted-foreground sm:text-lg">
            Create a free account to apply, or list your property and start
            filling seats this week.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/rooms?onlyAvailable=true"
              className={cn(buttonVariants({ size: "xl" }))}
            >
              Browse rooms <ArrowRightIcon />
            </Link>
            <Link
              href="/register"
              className={cn(buttonVariants({ variant: "outline", size: "xl" }))}
            >
              Create a free account
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
