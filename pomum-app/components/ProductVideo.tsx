"use client";

import { useEffect, useRef } from "react";

/** Kort film uten lyd som går i loop. Starter ikke av seg selv hvis brukeren har slått av bevegelse. */
export function ProductVideo({ src, poster, text }: { src: string; poster?: string; text?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.play().catch(() => {});
      else el.pause();
    }, { threshold: 0.4 });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  return (
    <figure className="product-video">
      <video ref={ref} src={src} poster={poster || undefined} muted loop playsInline controls preload="none" aria-label={text || "Film av produktet"} />
      {text && <figcaption className="muted small">{text}</figcaption>}
    </figure>
  );
}
