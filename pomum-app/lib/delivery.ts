// Leveringsvalg i kassen. Redigeres i content/site.json (feltene deliveryChoiceOpen og extraDelivery).
// Når deliveryChoiceOpen er av, finnes bare standardfrakten, og kunden ser ingen valg.
import { SITE, SHIPPING_ORE } from "./config";

export type DeliveryOption = { id: string; name: string; description: string; priceOre: number };

type Extra = { id: string; active: boolean; name: string; description?: string; priceKr: number; postcodes?: string };

export const STANDARD_DELIVERY: DeliveryOption = {
  id: "standard",
  name: "Posten: i postkassen",
  description: "Får pakken ikke plass, sendes den til nærmeste hentested.",
  priceOre: SHIPPING_ORE,
};

const shop = SITE.shop as { deliveryChoiceOpen?: boolean; extraDelivery?: Extra[] };

export const DELIVERY_CHOICE_OPEN: boolean =
  !!shop.deliveryChoiceOpen && (shop.extraDelivery ?? []).some((e) => e.active);

/** "0001-1299, 1400" → dekker postnummeret? Tomt felt betyr hele landet. */
export function coversPostcode(rule: string | undefined, postcode: string): boolean {
  const parts = (rule || "").split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return true;
  if (!/^\d{4}$/.test(postcode)) return false;
  return parts.some((p) => {
    const [from, to = from] = p.split("-").map((x) => x.trim());
    return postcode >= from && postcode <= to;
  });
}

/** Valgene kunden kan få til dette postnummeret. Standardfrakten er alltid først. */
export function deliveryOptions(postcode: string): DeliveryOption[] {
  if (!DELIVERY_CHOICE_OPEN) return [STANDARD_DELIVERY];
  const extra = (shop.extraDelivery ?? [])
    .filter((e) => e.active && coversPostcode(e.postcodes, postcode))
    .map((e) => ({
      id: e.id,
      name: e.name,
      description: e.description || "",
      priceOre: Math.round(Number(e.priceKr) * 100),
    }));
  return [STANDARD_DELIVERY, ...extra];
}

/** Slår opp valget. Ukjent eller utilgjengelig valg gir undefined. */
export function findDelivery(id: unknown, postcode: string): DeliveryOption | undefined {
  if (id === undefined || id === null || id === "") return STANDARD_DELIVERY;
  return deliveryOptions(postcode).find((o) => o.id === id);
}
