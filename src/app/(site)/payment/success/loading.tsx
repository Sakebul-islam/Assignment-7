import { PaymentResultSkeleton } from "@/components/page-skeletons";

export default function Loading() {
  return (
    <div className="container-page flex min-h-[60svh] items-center justify-center py-16">
      <PaymentResultSkeleton />
    </div>
  );
}
