"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

// Shows the avatar from the API. Initials are the placeholder only when the
// user has no avatar, or when the image fails to load.
export function UserAvatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span
      data-slot="avatar"
      role="img"
      aria-label={name}
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-xs font-medium text-muted-foreground",
        className,
      )}
    >
      {showImage && src ? (
        <Image
          src={src}
          alt=""
          fill
          sizes="96px"
          className="object-cover"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        <span aria-hidden="true">{initials(name)}</span>
      )}
    </span>
  );
}
