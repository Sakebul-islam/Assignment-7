import { ClockIcon, CodeIcon, MailIcon, MapPinIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { Accent } from "@/components/home/section-heading";
import { CONTACT_EMAIL, EXTERNAL_LINKS } from "@/lib/site";

const description =
  "Questions about a listing, a payment or your account? Contact the RoomMate Hub team.";

export const metadata: Metadata = {
  title: "Contact",
  description,
  openGraph: { title: "Contact RoomMate Hub", description },
};

const DETAILS = [
  {
    icon: MailIcon,
    title: "Email",
    text: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
  },
  {
    icon: ClockIcon,
    title: "Response time",
    text: "Within one working day, Saturday to Thursday.",
  },
  {
    icon: MapPinIcon,
    title: "Where we are",
    text: "Dhaka, Bangladesh. Listings currently cover Dhaka city.",
  },
  {
    icon: CodeIcon,
    title: "Developers",
    text: "Source code and API documentation on GitHub.",
    href: EXTERNAL_LINKS.repo,
    external: true,
  },
];

export default function ContactPage() {
  return (
    <div className="container-page grid gap-12 pt-10 pb-8 sm:pt-14">
      <div className="grid gap-3">
        <p className="text-xs font-medium tracking-wide text-brand uppercase">
          Contact
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          We're <Accent>here to help</Accent>
        </h1>
        <p className="max-w-xl text-muted-foreground">
          A question about a listing, a payment that looks wrong, or trouble
          with your account? Write to us and we'll sort it out.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <div className="grid content-start gap-4">
          {DETAILS.map((item) => (
            <div
              key={item.title}
              className="flex gap-4 rounded-xl border bg-card p-5"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand">
                <item.icon className="size-4.5" />
              </span>
              <div className="grid gap-0.5">
                <p className="font-medium">{item.title}</p>
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {item.text}
                  </a>
                ) : (
                  <p className="text-sm text-muted-foreground">{item.text}</p>
                )}
              </div>
            </div>
          ))}
          <p className="text-sm text-muted-foreground">
            Looking for an answer right now? Most questions are covered in the{" "}
            <Link
              href="/faq"
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              FAQ
            </Link>
            .
          </p>
        </div>

        <div className="grid content-start gap-5 rounded-2xl border bg-card p-6 sm:p-8">
          <div className="grid gap-1">
            <h2 className="text-xl font-semibold tracking-tight">
              Send a message
            </h2>
            <p className="text-sm text-muted-foreground">
              This opens your email app with the message ready to send.
            </p>
          </div>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
