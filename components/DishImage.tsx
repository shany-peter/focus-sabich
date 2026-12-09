"use client";

import Image from "next/image";
import { useState } from "react";

type DishImageProps = {
  src: string | null;
  alt: string;
  sizes: string;
  /** Load right away, for the first photo on the screen. */
  eager?: boolean;
};

/**
 * A dish photo: a cutout that sits right on the board, with a soft contact shadow.
 * A dish with no photo yet (or one that fails to load) gets a quiet tile block instead.
 * The parent sets the size and must be `position: relative`.
 */
export function DishImage({ src, alt, sizes, eager = false }: DishImageProps) {
  const [failed, setFailed] = useState(false);
  const path = src?.trim();

  if (!path || failed) {
    return <div aria-hidden="true" className="tiles-quiet absolute inset-0 rounded-site" />;
  }

  return (
    <Image
      src={path}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      // Photos from outside the project (a full URL) are shown as they are.
      unoptimized={!path.startsWith("/")}
      onError={() => setFailed(true)}
      className="object-contain drop-shadow-[0_8px_7px_rgb(46_16_54/0.24)]"
    />
  );
}
