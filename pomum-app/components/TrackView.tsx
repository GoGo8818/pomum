"use client";

import { useEffect } from "react";
import { track } from "@/lib/track";

/** Forteller Meta at noen så på et produkt (bare med samtykke). */
export function TrackView({ slug, name, value }: { slug: string; name: string; value: number }) {
  useEffect(() => {
    const t = setTimeout(() => track("ViewContent", { content_ids: [slug], content_name: name, content_type: "product", value, currency: "NOK" }), 800);
    return () => clearTimeout(t);
  }, [slug, name, value]);
  return null;
}
