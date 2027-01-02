"use client";

import { getProduct, formatKr, products } from "@/lib/products";
import { useCart } from "@/components/CartProvider";
import { shippingFor } from "@/lib/order";
import { STANDARD_DELIVERY, DELIVERY_CHOICE_OPEN, type DeliveryOption } from "@/lib/delivery";
import { FREE_SHIPPING_THRESHOLD_ORE, VAT_REGISTERED } from "@/lib/config";
import type { CartItem } from "@/lib/order";

export function totalsFor(items: CartItem[], delivery: DeliveryOption = STANDARD_DELIVERY) {
  const subtotal = items.reduce((s, i) => s + (getProduct(i.slug)?.priceOre ?? 0) * i.qty, 0);
  const shipping = shippingFor(subtotal, items.map((i) => i.slug), delivery);
  return { subtotal, shipping, total: subtotal + shipping };
}

// Finn den minste kombinasjonen av produkter som gir gratis frakt.
// Færrest varer først, så varer kunden ikke har i kurven, så minst overskudd.
export function freeShippingSuggestion(items: CartItem[], leftOre: number): string[] {
  const singles = products.filter((p) => !p.bundle);
  if (leftOre <= 0 || singles.length === 0) return [];
  const inCart = new Set(items.map((i) => i.slug));
  let best: { slugs: string[]; score: [number, number, number] } | null = null;
  const search = (start: number, picked: string[], sum: number) => {
    if (sum >= leftOre) {
      const fresh = picked.filter((s) => inCart.has(s)).length + (picked.length - new Set(picked).size);
      const score: [number, number, number] = [picked.length, fresh, sum - leftOre];
      if (!best || score[0] < best.score[0] || (score[0] === best.score[0] && (score[1] < best.score[1] || (score[1] === best.score[1] && score[2] < best.score[2])))) {
        best = { slugs: [...picked], score };
      }
      return;
    }
    if (picked.length >= 4) return;
    for (let i = start; i < singles.length; i++) {
      search(i, [...picked, singles[i].slug], sum + singles[i].priceOre);
    }
  };
  search(0, [], 0);
  return best ? (best as { slugs: string[] }).slugs : [];
}

function describe(slugs: string[]): string {
  const counts = new Map<string, number>();
  slugs.forEach((s) => counts.set(s, (counts.get(s) ?? 0) + 1));
  const parts = [...counts].map(([slug, n]) => {
    const name = getProduct(slug)?.name ?? slug;
    const price = getProduct(slug)?.priceOre ?? 0;
    return n > 1 ? `${n} × ${name} (${formatKr(price * n)})` : name;
  });
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} og ${parts[parts.length - 1]}` : parts[0];
}

/** `tips={false}` brukes i handlekurven, der fraktlinjen og forslagene har egne felt. */
export function Totals({ items, delivery = STANDARD_DELIVERY, tips = true }: { items: CartItem[]; delivery?: DeliveryOption; tips?: boolean }) {
  const { subtotal, shipping, total } = totalsFor(items, delivery);
  const left = shipping === 0 || totalsFor(items).shipping === 0 ? 0 : FREE_SHIPPING_THRESHOLD_ORE - subtotal;
  const { add, remove } = useCart();
  const suggestion = freeShippingSuggestion(items, left);
  // Ender kunden opp med ett av hvert produkt, er pakken billigere. Da foreslår vi den i stedet.
  const bundle = products.find((p) => p.bundle);
  const singles = products.filter((p) => !p.bundle);
  const wouldHave = [...items.map((i) => i.slug), ...suggestion];
  const offerBundle = !!bundle && items.length > 0 && items.every((i) => i.qty === 1 && !getProduct(i.slug)?.bundle)
    && wouldHave.length === singles.length && singles.every((p) => wouldHave.includes(p.slug));
  const swapToBundle = () => {
    items.forEach((i) => remove(i.slug));
    add(bundle!.slug);
  };
  return (
    <div className="totals">
      {tips && offerBundle && (
        <div style={{ display: "block" }}>
          <span className="small">
            {bundle!.name} gir deg alle tre for {formatKr(bundle!.priceOre)}, med fri frakt.{" "}
            <button type="button" className="link-button small" onClick={swapToBundle}>Bytt til {bundle!.name}</button>
          </span>
        </div>
      )}
      {!tips || (left > 0 && offerBundle) ? null : left > 0 ? (
        <div style={{ display: "block" }}>
          <span className="small">
            {suggestion.length > 0
              ? <>Legg til {describe(suggestion)}, {DELIVERY_CHOICE_OPEN ? "så er frakt i postkassen gratis." : "så slipper du frakt."}{" "}
                  <button type="button" className="link-button small" onClick={() => suggestion.forEach((s) => add(s))}>Legg til</button></>
              : <>Handle for {formatKr(left)} til, {DELIVERY_CHOICE_OPEN ? "så er frakt i postkassen gratis." : "så får du gratis frakt."}</>}
          </span>
          <div className="progress"><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD_ORE) * 100)}%` }} /></div>
        </div>
      ) : (
        <div className="small" style={{ color: "#4d6a1f" }}>{shipping === 0 ? "Du har gratis frakt ✓" : "Frakt i postkassen er gratis for deg ✓"}</div>
      )}
      <div><span>Varer</span><span>{formatKr(subtotal)}</span></div>
      <div><span>Frakt</span><span>{shipping === 0 ? "Gratis" : formatKr(shipping)}</span></div>
      <div className="grand"><span>Totalt</span><span>{formatKr(total)}</span></div>
      {VAT_REGISTERED && <div className="muted small">Inkl. mva.</div>}
    </div>
  );
}
