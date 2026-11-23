import Link from "next/link";
import { Suspense } from "react";
import { HeaderShell } from "@/components/site/header-shell";
import { Logo } from "@/components/site/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { getSessionUser } from "@/lib/session";
import { NAV_LINKS } from "@/lib/site";

export function SiteHeader() {
  return (
    <Suspense fallback={<HeaderFallback />}>
      <SignedInHeader />
    </Suspense>
  );
}

async function SignedInHeader() {
  const data = await getSessionUser();
  if (!data) return <HeaderShell user={null} />;

  const { session, user } = data;
  return (
    <HeaderShell
      user={{
        name: user?.name ?? session.name,
        role: session.role,
        avatarUrl: user?.avatarUrl ?? session.avatarUrl,
      }}
    />
  );
}

// Static stand-in while the session loads. No client hooks here, so it can be prerendered.
function HeaderFallback() {
  return (
    <header className="sticky top-0 z-50 px-3 pt-3">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 rounded-2xl border border-transparent px-3">
        <Logo />
        <nav className="ml-6 hidden items-center gap-0.5 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-1.5 text-sm text-muted-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Skeleton className="ml-auto h-8 w-40 rounded-md" />
      </div>
    </header>
  );
}
