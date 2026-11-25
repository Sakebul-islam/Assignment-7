import type { Metadata } from "next";
import { Suspense } from "react";
import { ListSkeleton, PageHeader } from "@/components/common";
import { PropertyWizard } from "@/components/property-wizard";
import { Card, CardContent } from "@/components/ui/card";
import { requireSession } from "@/lib/session";

export const metadata: Metadata = { title: "New property" };

export default function NewPropertyPage() {
  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Owner"
        title="List a new property"
        description="Four short steps. Our team reviews the listing before it appears in search, and you can add rooms right after."
      />
      <Suspense fallback={<ListSkeleton rows={8} />}>
        <NewPropertyForm />
      </Suspense>
    </div>
  );
}

async function NewPropertyForm() {
  await requireSession("OWNER");
  return (
    <Card>
      <CardContent>
        <PropertyWizard />
      </CardContent>
    </Card>
  );
}
