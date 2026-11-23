import { ArrowRightIcon, PlusIcon } from "lucide-react";
import Link from "next/link";
import { Accent, SectionHeading } from "@/components/home/section-heading";
import { buttonVariants } from "@/components/ui/button";
import { FAQ_ITEMS } from "@/lib/faq";
import { cn } from "@/lib/utils";

export function FaqList({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <details
          key={item.q}
          className="reveal group rounded-xl border bg-card px-5 transition-shadow open:shadow-float"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
            {item.q}
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted transition-transform duration-300 group-open:rotate-45">
              <PlusIcon className="size-4" />
            </span>
          </summary>
          <p className="pb-5 text-sm leading-relaxed text-muted-foreground">
            {item.a}
          </p>
        </details>
      ))}
    </div>
  );
}

// Home page teaser: the five most asked questions, with a link to the full FAQ page
export function Faq() {
  return (
    <section id="faq" className="container-page py-24 sm:py-32">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="grid content-start gap-6 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            align="left"
            eyebrow="FAQ"
            title={
              <>
                Questions, <Accent>answered</Accent>
              </>
            }
            description="Everything you need to know before you apply or list a room."
          />
          <Link
            href="/faq"
            className={cn(buttonVariants({ variant: "outline" }), "w-fit")}
          >
            All questions <ArrowRightIcon />
          </Link>
        </div>
        <FaqList items={FAQ_ITEMS.slice(0, 5)} />
      </div>
    </section>
  );
}
