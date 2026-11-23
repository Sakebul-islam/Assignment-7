import { ArrowUpRightIcon } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { EXTERNAL_LINKS } from "@/lib/site";

const COLUMNS: {
  title: string;
  links: { href: string; label: string; external?: boolean }[];
}[] = [
  {
    title: "Explore",
    links: [
      { href: "/rooms", label: "Browse rooms" },
      { href: "/properties", label: "Properties" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/about", label: "About" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Create an account" },
      { href: "/register?role=OWNER", label: "List your property" },
      { href: "/dashboard", label: "Dashboard" },
    ],
  },
  {
    title: "Developers",
    links: [
      {
        href: EXTERNAL_LINKS.apiDocs,
        label: "API documentation",
        external: true,
      },
      { href: EXTERNAL_LINKS.repo, label: "Source code", external: true },
      { href: "/console", label: "API console" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t bg-surface">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-12">
        <div className="col-span-2 grid content-start gap-4 md:col-span-1">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Verified rooms and roommates in Dhaka. Reserve a seat, pay the
            move-in amount online and move in with a clear record of every step.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <div key={column.title} className="grid content-start gap-3">
            <p className="text-sm font-medium">{column.title}</p>
            <ul className="grid gap-2 text-sm text-muted-foreground">
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                    >
                      {link.label}
                      <ArrowUpRightIcon className="size-3.5" />
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="transition-colors hover:text-foreground"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container-page flex flex-wrap items-center justify-between gap-3 border-t py-6 text-xs text-muted-foreground">
        <p>© 2026 RoomMate Hub. All rights reserved.</p>
        <p>Payments are processed securely by Stripe.</p>
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none select-none text-center font-display-accent text-[clamp(4rem,16vw,13rem)] leading-[0.8] text-foreground/[0.04]"
      >
        RoomMate Hub
      </p>
    </footer>
  );
}
