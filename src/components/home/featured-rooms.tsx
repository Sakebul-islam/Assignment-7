import { ArrowRightIcon, SearchXIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { ApiErrorToast } from "@/components/api-error-toast";
import { CardGridSkeleton, EmptyState } from "@/components/common";
import { Accent, SectionHeading } from "@/components/home/section-heading";
import { RoomCard } from "@/components/listing-cards";
import { buttonVariants } from "@/components/ui/button";
import { getFeaturedRooms } from "@/lib/public-cache";
import { cn } from "@/lib/utils";

export function FeaturedRooms() {
  return (
    <section className="container-page py-24 sm:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          align="left"
          eyebrow="Fresh listings"
          title={
            <>
              Rooms you can <Accent>move into</Accent> soon
            </>
          }
          description="The newest rooms with at least one free seat, straight from verified properties."
        />
        <Link
          href="/rooms?onlyAvailable=true"
          className={cn(
            buttonVariants({ variant: "outline", size: "lg" }),
            "reveal rounded-md",
          )}
        >
          Browse all rooms <ArrowRightIcon />
        </Link>
      </div>

      <div className="mt-12">
        <Suspense fallback={<CardGridSkeleton count={6} />}>
          <RoomGrid />
        </Suspense>
      </div>
    </section>
  );
}

async function RoomGrid() {
  const response = await getFeaturedRooms();

  if (!response.success) {
    return (
      <>
        <ApiErrorToast
          statusCode={response.statusCode}
          message={response.message}
        />
        <EmptyState icon={SearchXIcon}>
          Listings are unavailable at the moment. Please try again shortly.
        </EmptyState>
      </>
    );
  }

  if (response.data.length === 0) {
    return (
      <EmptyState icon={SearchXIcon}>
        No rooms with free seats right now. New listings appear here as soon as
        an admin approves them.
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {response.data.map((room) => (
        <div key={room.id} className="reveal">
          <RoomCard room={room} />
        </div>
      ))}
    </div>
  );
}
