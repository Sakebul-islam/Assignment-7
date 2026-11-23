import { ArrowRightIcon, SearchIcon } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ChoiceSelect } from "@/components/choice-select";
import { HeroVisual, HeroVisualFallback } from "@/components/home/hero-visual";
import { Accent, Eyebrow } from "@/components/home/section-heading";
import { barSelectTrigger } from "@/components/listing-search";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { POPULAR_AREAS } from "@/lib/site";

const RENT_OPTIONS = [5000, 8000, 12000, 20000];

const fieldClass =
  "h-11 w-full min-w-0 appearance-none rounded-md bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground focus-visible:bg-muted/60";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-14 pb-20 sm:pt-20 sm:pb-28">
      {/* background: dots that fade out, and two soft colour glows */}
      <div className="absolute inset-0 -z-10 bg-dots [mask-image:radial-gradient(70%_55%_at_50%_0%,black,transparent)] opacity-70" />
      <div className="absolute -top-40 left-1/2 -z-10 h-[34rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklch,var(--brand)_18%,transparent),transparent)]" />
      <div className="absolute top-40 -right-40 -z-10 size-[28rem] rounded-full bg-[radial-gradient(closest-side,oklch(0.85_0.1_50/0.35),transparent)]" />

      <div className="container-page grid justify-items-center text-center">
        <div className="motion-safe:animate-fade-up">
          <Suspense
            fallback={
              <Eyebrow>
                <span className="size-1.5 rounded-full bg-success" /> Live
                listings in Dhaka
              </Eyebrow>
            }
          >
            <LiveEyebrow />
          </Suspense>
        </div>

        <h1
          className="mt-6 max-w-4xl text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance motion-safe:animate-fade-up sm:text-6xl md:text-7xl"
          style={{ animationDelay: "80ms" }}
        >
          Find a room.
          <br />
          Find your <Accent>people.</Accent>
        </h1>

        <p
          className="mt-6 max-w-xl text-base text-pretty text-muted-foreground motion-safe:animate-fade-up sm:text-lg"
          style={{ animationDelay: "160ms" }}
        >
          Verified rooms, listed seat by seat. Apply in a minute, get your seat
          held for 48 hours when the owner says yes, and pay the move-in amount
          securely online.
        </p>

        <Form
          action="/rooms"
          className="mt-9 w-full max-w-3xl motion-safe:animate-fade-up"
          style={{ animationDelay: "240ms" }}
        >
          <input type="hidden" name="onlyAvailable" value="true" />
          <div className="grid gap-1 rounded-xl border bg-card p-1.5 text-left shadow-float sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-center sm:rounded-md">
            <label className="grid">
              <span className="sr-only">Area</span>
              <input
                name="area"
                list="hero-areas"
                placeholder="Which area? e.g. Dhanmondi"
                className={fieldClass}
                autoComplete="off"
              />
              <datalist id="hero-areas">
                {POPULAR_AREAS.map((area) => (
                  <option key={area} value={area} />
                ))}
              </datalist>
            </label>
            <div className="grid max-sm:border-t sm:border-l">
              <ChoiceSelect
                name="maxRent"
                aria-label="Budget"
                triggerClassName={barSelectTrigger}
                choices={[
                  { value: "", label: "Any budget" },
                  ...RENT_OPTIONS.map((rent) => ({
                    value: String(rent),
                    label: `Up to ৳${rent.toLocaleString("en-BD")}`,
                  })),
                ]}
              />
            </div>
            <div className="grid max-sm:border-t sm:border-l">
              <ChoiceSelect
                name="roomType"
                aria-label="Room type"
                triggerClassName={barSelectTrigger}
                choices={[
                  { value: "", label: "Any room" },
                  { value: "SINGLE", label: "Single room" },
                  { value: "SHARED", label: "Shared room" },
                  { value: "MASTER", label: "Master bedroom" },
                ]}
              />
            </div>
            <button
              type="submit"
              className="flex h-11 items-center justify-center gap-2 rounded-md bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              <SearchIcon className="size-4" /> Search
            </button>
          </div>
        </Form>

        <div
          className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-muted-foreground motion-safe:animate-fade-up"
          style={{ animationDelay: "320ms" }}
        >
          <span>Popular:</span>
          {POPULAR_AREAS.slice(0, 4).map((area) => (
            <Link
              key={area}
              href={`/rooms?area=${area}&onlyAvailable=true`}
              className="rounded-md px-2 py-0.5 underline-offset-4 hover:text-foreground hover:underline"
            >
              {area}
            </Link>
          ))}
          <Link
            href="/rooms"
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium text-foreground underline-offset-4 hover:underline"
          >
            All rooms <ArrowRightIcon className="size-3.5" />
          </Link>
        </div>

        <Suspense fallback={<HeroVisualFallback />}>
          <HeroVisual />
        </Suspense>

        <Suspense
          fallback={<Skeleton className="mt-20 h-16 w-full max-w-3xl" />}
        >
          <HeroStats />
        </Suspense>
      </div>
    </section>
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

async function LiveEyebrow() {
  const open = await total("/rooms", { onlyAvailable: "true" });
  return (
    <Eyebrow>
      <span className="size-1.5 animate-pulse-ring rounded-full bg-success" />
      {open === null
        ? "Live listings in Dhaka"
        : `${open} room${open === 1 ? "" : "s"} with free seats right now`}
    </Eyebrow>
  );
}

async function HeroStats() {
  const [rooms, properties] = await Promise.all([
    total("/rooms"),
    total("/properties"),
  ]);

  const stats = [
    { value: properties ?? "—", label: "Verified properties" },
    { value: rooms ?? "—", label: "Rooms listed" },
    { value: "48h", label: "Seat hold after approval" },
    { value: "100%", label: "Online payments, no cash" },
  ];

  return (
    <dl className="mt-24 grid w-full max-w-4xl grid-cols-2 gap-y-8 sm:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="grid gap-1 sm:border-l sm:first:border-l-0"
        >
          <dt className="order-2 text-sm text-muted-foreground">
            {stat.label}
          </dt>
          <dd className="text-3xl font-semibold tracking-tight">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
