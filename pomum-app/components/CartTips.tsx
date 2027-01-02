"use client";

import Link from "next/link";
import { useCart } from "@/components/CartProvider";
import { ProductImage } from "@/components/ProductImage";
import { totalsFor } from "@/components/OrderSummary";
import { products, getProduct, formatKr } from "@/lib/products";
import { FREE_SHIPPING_THRESHOLD_ORE } from "@/lib/config";
import { track } from "@/lib/track";
import type { CartItem } from "@/lib/order";

/** Viser hvor mye som mangler før kunden får fri frakt. */
export function FreeShippingBar({ items }: { items: CartItem[] }) {
  const { subtotal, shipping } = totalsFor(items);
  const left = FREE_SHIPPING_THRESHOLD_ORE - subtotal;
  const free = shipping === 0 || left <= 0;
  const width = free ? 100 : Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD_ORE) * 100);
  return (
    <div className="ship-bar">
      <p>
        {free
          ? "Du har fri frakt ✓"
          : <>Fri frakt over {formatKr(FREE_SHIPPING_THRESHOLD_ORE)}. Du mangler <strong>{formatKr(left)}</strong>.</>}
      </p>
      <div className="progress"><span style={{ width: `${width}%` }} /></div>
    </div>
  );
}

/** Forslag til andre produkter kunden ikke har i kurven. */
export function CartTips({ items }: { items: CartItem[] }) {
  const { add, remove } = useCart();
  const inCart = new Set(items.map((i) => i.slug));
  const bundle = products.find((p) => p.bundle);
  // Har kunden allerede pakken, har de alt vi selger.
  if (bundle && inCart.has(bundle.slug)) return null;

  const others = products.filter((p) => !p.bundle && !inCart.has(p.slug));
  // Pakken erstatter varene i kurven, så den foreslås bare når kunden har høyst ett av hvert.
  const offerBundle = !!bundle && items.every((i) => i.qty === 1);
  if (others.length === 0 && !offerBundle) return null;

  const addTip = (slug: string) => {
    const p = getProduct(slug);
    add(slug);
    if (p) track("AddToCart", { content_ids: [slug], content_name: p.name, content_type: "product", value: p.priceOre / 100, currency: "NOK" });
  };
  const swapToBundle = () => {
    items.forEach((i) => remove(i.slug));
    addTip(bundle!.slug);
  };

  return (
    <section className="cart-tips">
      <h2>Ta med flere</h2>
      {others.map((p) => (
        <div className="cart-tip" key={p.slug}>
          <ProductImage product={p} />
          <div>
            <Link href={`/produkter/${p.slug}`}>{p.name}</Link>
            <div className="muted small">{p.size} · {formatKr(p.priceOre)}</div>
          </div>
          <button type="button" className="btn btn-small btn-ghost" aria-label={`Legg til ${p.name}`} onClick={() => addTip(p.slug)}>Legg til</button>
        </div>
      ))}
      {offerBundle && (
        <div className="cart-tip">
          <ProductImage product={bundle!} />
          <div>
            <Link href={`/produkter/${bundle!.slug}`}>{bundle!.name}</Link>
            <div className="muted small">Alle tre for {formatKr(bundle!.priceOre)}, med fri frakt</div>
          </div>
          <button type="button" className="btn btn-small btn-ghost" aria-label={`Bytt til ${bundle!.name}`} onClick={swapToBundle}>Bytt til</button>
        </div>
      )}
    </section>
  );
}
