import type { Metadata } from "next";
import { Suspense } from "react";
import { ApiConsole } from "@/components/api-console";
import { ListSkeleton, PageHeader } from "@/components/common";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "API console" };

export default function ConsolePage() {
  return (
    <div className="container-page grid gap-6 pt-10 pb-8 sm:pt-14">
      <PageHeader
        eyebrow="For developers"
        title="API console"
        description="Send any request to the RoomMate Hub API with your current session, for example to try error responses by hand."
      />
      <Suspense fallback={<ListSkeleton rows={6} />}>
        <ConsoleWithSession />
      </Suspense>
    </div>
  );
}

async function ConsoleWithSession() {
  const session = await getSession();
  return (
    <ApiConsole
      signedInAs={session ? `${session.name}, ${session.role}` : null}
    />
  );
}
