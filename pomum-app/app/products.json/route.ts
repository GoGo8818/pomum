// Produktliste i samme format som Shopify sin /products.json.
// Mange annonse- og bildeverktøy (f.eks. Pejd) leser produkter herfra.
import { products } from "@/lib/products";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = {
    products: products.map((p, i) => {
      const id = i + 1;
      const price = (p.priceOre / 100).toFixed(2);
      const image = p.image ? absoluteUrl(p.image) : null;
      return {
        id,
        title: p.name,
        handle: p.slug,
        body_html: [p.short, ...p.description].map((d) => `<p>${d}</p>`).join(""),
        vendor: "Pomum",
        product_type: p.illustration === "saffron" ? "Krydder" : "Delikatesse",
        url: absoluteUrl(`/produkter/${p.slug}`),
        tags: [p.tagline, p.size].filter(Boolean),
        variants: [
          {
            id,
            title: p.size || "Standard",
            price,
            available: true,
            requires_shipping: true,
          },
        ],
        images: image ? [{ id, src: image, position: 1 }] : [],
        image: image ? { id, src: image } : null,
      };
    }),
  };
  return Response.json(body);
}
