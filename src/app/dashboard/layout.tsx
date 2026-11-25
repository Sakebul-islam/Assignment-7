import { LogOutIcon } from "lucide-react";
import { Suspense } from "react";
import { logoutAction } from "@/actions/auth";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { Logo } from "@/components/site/logo";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/user-avatar";
import { label } from "@/lib/format";
import { getSessionUser, type Session } from "@/lib/session";

export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <div className="flex min-h-svh flex-1 flex-col lg:flex-row">
      <Suspense fallback={<SidebarSkeleton />}>
        <Sidebar />
      </Suspense>
      <main className="min-w-0 flex-1">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-8 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  );
}

function UserCard({ session }: { session: Session }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border bg-card p-3">
      <UserAvatar
        name={session.name}
        src={session.avatarUrl}
        className="size-9"
      />
      <div className="grid min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{session.name}</p>
        <p className="text-xs text-muted-foreground">
          {label(session.role)} account
        </p>
      </div>
      <form action={logoutAction}>
        <button
          type="submit"
          aria-label="Log out"
          title="Log out"
          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LogOutIcon className="size-4" />
        </button>
      </form>
    </div>
  );
}

async function Sidebar() {
  const data = await getSessionUser();
  if (!data) return null;

  const { session, user } = data;
  const current: Session = {
    ...session,
    name: user?.name ?? session.name,
    avatarUrl: user?.avatarUrl ?? session.avatarUrl,
  };

  return (
    <>
      <MobileNav role={current.role} footer={<UserCard session={current} />} />
      <aside className="sticky top-0 hidden h-svh w-64 shrink-0 flex-col gap-8 border-r bg-sidebar px-3 py-5 lg:flex">
        <div className="flex items-center justify-between px-2">
          <Logo href="/dashboard" />
          <ThemeToggle />
        </div>
        <div className="flex-1 overflow-y-auto">
          <DashboardNav role={current.role} />
        </div>
        <UserCard session={current} />
      </aside>
    </>
  );
}

function SidebarSkeleton() {
  return (
    <aside className="hidden h-svh w-64 shrink-0 flex-col gap-4 border-r bg-sidebar px-4 py-6 lg:flex">
      <Skeleton className="h-8 w-36" />
      {Array.from({ length: 6 }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <Skeleton key={index} className="h-8 w-full rounded-xl" />
      ))}
    </aside>
  );
}
