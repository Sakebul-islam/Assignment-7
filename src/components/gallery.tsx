"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type GalleryImage = { id: string; url: string };

// Large banner plus every photo below. Clicking a thumbnail swaps the banner.
export function Gallery({
  images,
  alt,
}: {
  images: GalleryImage[];
  alt: string;
}) {
  const [activeId, setActiveId] = useState(images[0]?.id ?? "");
  const active = images.find((image) => image.id === activeId) ?? images[0];

  if (!active) return null;

  return (
    <div className="grid min-w-0 gap-2">
      <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
        <Image
          key={active.id}
          src={active.url}
          alt={alt}
          fill
          priority
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex min-w-0 gap-2">
        {images.map((image, index) => {
          const selected = image.id === active.id;
          return (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveId(image.id)}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-pressed={selected}
              className={cn(
                "relative aspect-[4/3] min-w-0 flex-1 overflow-hidden rounded-lg ring-2 transition-[box-shadow,opacity] outline-none focus-visible:ring-ring/50",
                selected ? "ring-brand" : "ring-transparent hover:opacity-85",
              )}
            >
              <Image
                src={image.url}
                alt=""
                fill
                sizes="(min-width: 1024px) 12vw, 20vw"
                className="object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
