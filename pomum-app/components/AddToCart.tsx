"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./CartProvider";
import { getProduct } from "@/lib/products";
import { track } from "@/lib/track";

export function AddToCart({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const { add } = useCart();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    add(slug, qty);
    const p = getProduct(slug);
    if (p) track("AddToCart", { content_ids: [slug], content_name: p.name, content_type: "product", value: (p.priceOre * qty) / 100, currency: "NOK" });
    setAdded(true);
    // Rett til handlekurven, der kunden velger mellom kassen og å handle videre.
    router.push("/handlekurv");
  };

  if (compact) {
    return (
      <button className="btn btn-small" onClick={onAdd}>
        {added ? "Lagt i kurven ✓" : "Legg i kurven"}
      </button>
    );
  }

  return (
    <div className="add-to-cart">
      <div className="qty">
        <button aria-label="Færre" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
        <span aria-live="polite">{qty}</span>
        <button aria-label="Flere" onClick={() => setQty(Math.min(20, qty + 1))}>+</button>
      </div>
      <button className="btn" onClick={onAdd}>{added ? "Lagt i kurven ✓" : "Legg i kurven"}</button>
    </div>
  );
}
