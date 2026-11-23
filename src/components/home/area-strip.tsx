import { MapPinIcon } from "lucide-react";
import Link from "next/link";
import { POPULAR_AREAS } from "@/lib/site";

export function AreaStrip() {
  // The list is rendered twice so the marquee can loop without a gap
  const areas = [...POPULAR_AREAS, ...POPULAR_AREAS];

  return (
    <section aria-label="Popular areas" className="border-y bg-surface py-6">
      <div className="container-page flex items-center gap-6">
        <p className="hidden shrink-0 text-sm font-medium text-muted-foreground md:block">
          Popular areas
        </p>
        <div className="marquee relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
          <ul className="flex w-max gap-2 motion-safe:animate-marquee">
            {areas.map((area, index) => (
              <li
                // biome-ignore lint/suspicious/noArrayIndexKey: the list is rendered twice on purpose, so the index tells the copies apart
                key={`${area}-${index}`}
                aria-hidden={index >= POPULAR_AREAS.length}
              >
                <Link
                  href={`/rooms?area=${area}&onlyAvailable=true`}
                  tabIndex={index >= POPULAR_AREAS.length ? -1 : undefined}
                  className="flex items-center gap-1.5 rounded-md border bg-card px-4 py-2 text-sm whitespace-nowrap transition-colors hover:border-foreground/20 hover:bg-muted"
                >
                  <MapPinIcon className="size-3.5 text-muted-foreground" />
                  {area}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
