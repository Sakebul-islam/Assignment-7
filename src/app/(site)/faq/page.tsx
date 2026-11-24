import { ArrowRightIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/home/faq";
import { Accent } from "@/components/home/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { FAQ_GROUPS } from "@/lib/faq";
import { cn } from "@/lib/utils";

const description =
  "How RoomMate Hub works: verified listings, seat holds, move-in payments, notice periods and what owners can do.";

export const metadata: Metadata = {
  title: "FAQ",
  description,
  openGraph: { title: "RoomMate Hub FAQ", description },
};

export default function FaqPage() {
  return (
    <div className="container-page grid gap-12 pt-10 pb-8 sm:pt-14">
      <div className="grid gap-3">
        <p className="text-xs font-medium tracking-wide text-brand uppercase">
          FAQ
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Questions, <Accent>answered</Accent>
        </h1>
        <p className="max-w-xl text-muted-foreground">
          Everything about finding a room, getting approved, paying and moving
          out. The answers match exactly how the platform behaves.
        </p>
      </div>

      <div className="grid gap-12 lg:grid-cols-[220px_1fr]">
        <nav
          aria-label="FAQ sections"
          className="hidden content-start gap-1 lg:sticky lg:top-24 lg:grid lg:self-start"
        >
          {FAQ_GROUPS.map((group) => (
            <a
              key={group.title}
              href={`#${slug(group.title)}`}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {group.title}
            </a>
          ))}
        </nav>
        <div className="grid gap-12">
          {FAQ_GROUPS.map((group) => (
            <section
              key={group.title}
              id={slug(group.title)}
              className="grid gap-4 scroll-mt-24"
            >
              <h2 className="text-xl font-semibold tracking-tight">
                {group.title}
              </h2>
              <FaqList items={group.items} />
            </section>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-6">
        <div>
          <p className="font-medium">Still have a question?</p>
          <p className="text-sm text-muted-foreground">
            Get in touch and we'll get back to you.
          </p>
        </div>
        <Link href="/contact" className={cn(buttonVariants())}>
          Contact us <ArrowRightIcon />
        </Link>
      </div>
    </div>
  );
}

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}
