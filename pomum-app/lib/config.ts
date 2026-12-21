// Butikkinnstillinger. Redigeres i content/site.json – enklest via redigeringspanelet på /admin.
import site from "@/content/site.json";

export const SITE = site;

export const SHOP = site.company;

export const VAT_REGISTERED: boolean = !!site.shop.vatRegistered;

/** Av = kassen viser en melding i stedet for betalingsknapper (f.eks. før Stripe/Vipps er klare). */
export const PAYMENTS_OPEN: boolean = !!site.shop.paymentsOpen;

export const SHIPPING_ORE = Math.round(Number(site.shop.shippingKr) * 100);
export const FREE_SHIPPING_THRESHOLD_ORE = Math.round(Number(site.shop.freeShippingFromKr) * 100);

export const EXPECTED_SHIPPING: string = site.shop.expectedShipping || "snart";

/** Bytter ut {sending} i tekster med forventet sendedato. */
export function fill(text: string): string {
  return (text || "").replaceAll("{sending}", EXPECTED_SHIPPING);
}

export function siteUrl(fallback?: string): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || fallback || "http://localhost:3000").replace(/\/$/, "");
}

/** Vipps-knappen vises bare når Vipps-avtalen er på plass og nøklene er lagt inn i Vercel. */
export const VIPPS_OPEN: boolean = !!(site.shop as { vippsOpen?: boolean }).vippsOpen;

/** Meta-pikselens ID fra Meta Business Suite → Hendelsesbehandling. Tom = ingen piksel. */
export const META_PIXEL_ID: string = String((site as { marketing?: { metaPixelId?: string } }).marketing?.metaPixelId || "").trim();
