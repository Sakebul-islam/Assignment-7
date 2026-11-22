import { CardGridSkeleton, ListSkeleton } from "@/components/common";
import { Skeleton } from "@/components/ui/skeleton";

// Skeletons used by the route-level loading.tsx files. Each mirrors its page's layout.

export function ListingPageSkeleton() {
  return (
    <div className="container-page grid gap-8 pt-10 pb-8 sm:pt-14">
      <div className="grid gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-11 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-14 w-full rounded-xl" />
      <CardGridSkeleton count={6} />
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div className="container-page grid gap-8 pt-6 pb-8">
      <Skeleton className="h-4 w-64 max-w-full" />
      <div className="grid gap-2">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <Skeleton className="aspect-[16/7] w-full rounded-2xl" />
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="grid gap-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
              <Skeleton key={index} className="h-24 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="container-page grid justify-items-center gap-6 pt-20 pb-16 text-center">
      <Skeleton className="h-6 w-56 rounded-md" />
      <Skeleton className="h-16 w-full max-w-2xl" />
      <Skeleton className="h-16 w-full max-w-xl" />
      <Skeleton className="h-5 w-full max-w-lg" />
      <Skeleton className="mt-4 h-14 w-full max-w-3xl rounded-xl" />
      <Skeleton className="mt-12 aspect-[16/7] w-full max-w-5xl rounded-2xl" />
    </div>
  );
}

export function DashboardPageSkeleton({ stats = 4 }: { stats?: number }) {
  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: stats }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <ListSkeleton rows={5} />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Skeleton className="h-72 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  );
}

export function PaymentResultSkeleton() {
  return (
    <div className="grid w-full max-w-lg justify-items-center gap-5 rounded-2xl border bg-card p-8">
      <Skeleton className="size-14 rounded-xl" />
      <Skeleton className="h-7 w-56" />
      <Skeleton className="h-4 w-80 max-w-full" />
      <Skeleton className="h-24 w-full rounded-xl" />
      <Skeleton className="h-10 w-48" />
    </div>
  );
}
