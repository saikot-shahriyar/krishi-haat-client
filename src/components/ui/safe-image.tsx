"use client";

import { useState } from "react";

type Props = {
  src?: string | null;
  alt: string;
  className?: string;
  fill?: boolean;
  sizes?: string;
};

const FALLBACK_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="100%" height="100%" fill="#eef2e8"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6b7a63" font-family="Arial,sans-serif" font-size="28">Image unavailable</text></svg>'
  );

export function SafeImage({ src, alt, className, fill }: Props) {
  const [failed, setFailed] = useState(false);
  const finalSrc = !src || failed ? FALLBACK_SVG : src;

  if (fill) {
    return (
      <img
        src={finalSrc}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={className}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      />
    );
  }

  return <img src={finalSrc} alt={alt} loading="lazy" onError={() => setFailed(true)} className={className} />;
}
