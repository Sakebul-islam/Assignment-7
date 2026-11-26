import { ArrowLeftIcon, SearchIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Accent } from "@/components/home/section-heading";
import { Logo } from "@/components/site/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="relative flex min-h-svh flex-1 flex-col overflow-hidden px-5 py-6">
      <div className="absolute inset-0 -z-10 bg-dots opacity-60 [mask-image:radial-gradient(60%_50%_at_50%_45%,black,transparent)]" />
      <Logo />
      <main className="grid flex-1 place-content-center justify-items-center gap-6 text-center">
        <p className="font-display-accent text-[7rem] leading-none text-brand sm:text-[10rem]">
          404
        </p>
        <h1 className="max-w-md text-3xl font-semibold tracking-tight text-balance">
          This page <Accent>doesn't exist.</Accent>
        </h1>
        <p className="max-w-sm text-muted-foreground">
          The address may be mistyped, or the page has moved or been removed.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
          >
            <ArrowLeftIcon /> Back home
          </Link>
          <Link href="/rooms" className={cn(buttonVariants({ size: "lg" }))}>
            <SearchIcon /> Browse rooms
          </Link>
        </div>
      </main>
    </div>
  );
}
