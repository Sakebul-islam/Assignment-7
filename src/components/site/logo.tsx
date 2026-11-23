import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 512 512"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      <defs>
        <linearGradient
          id="rmh-mark-grad"
          x1="48"
          y1="32"
          x2="470"
          y2="486"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#5B3DF5" />
          <stop offset="0.55" stopColor="#7C5CFF" />
          <stop offset="1" stopColor="#B15CFF" />
        </linearGradient>
        <linearGradient
          id="rmh-mark-shine"
          x1="0"
          y1="0"
          x2="512"
          y2="512"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFFFFF" stopOpacity="0.14" />
          <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="120" fill="url(#rmh-mark-grad)" />
      <rect width="512" height="512" rx="120" fill="url(#rmh-mark-shine)" />
      <rect
        x="2"
        y="2"
        width="508"
        height="508"
        rx="118"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.16"
        strokeWidth="4"
      />
      <path
        d="M112 232L256 112L400 232"
        stroke="#F7F4EE"
        strokeWidth="44"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="206" cy="292" r="30" fill="#F7F4EE" />
      <path d="M170 406V366A36 36 0 0 1 242 366V406Z" fill="#F7F4EE" />
      <circle cx="306" cy="292" r="30" fill="#C4B5FD" />
      <path d="M270 406V366A36 36 0 0 1 342 366V406Z" fill="#F7F4EE" />
    </svg>
  );
}

export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-lg font-semibold tracking-tight",
        className,
      )}
    >
      <LogoMark />
      <span className="text-[0.95rem]">
        RoomMate<span className="text-brand">Hub</span>
      </span>
    </Link>
  );
}
