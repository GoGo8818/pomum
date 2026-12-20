// Produktfeed i Google Merchant-format (RSS 2.0). Kan også brukes som katalog i Meta.
import { products } from "@/lib/products";
import { SITE_URL, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const items = products
    .map(
      (p) => `    <item>
      <g:id>${esc(p.slug)}</g:id>
      <g:title>${esc(`${p.name} ${p.size}`.trim())}</g:title>
      <g:description>${esc(p.short)}</g:description>
      <g:link>${esc(absoluteUrl(`/produkter/${p.slug}`))}</g:link>
      <g:image_link>${esc(absoluteUrl(p.image))}</g:image_link>
      <g:price>${(p.priceOre / 100).toFixed(2)} NOK</g:price>
      <g:availability>in_stock</g:availability>
      <g:condition>new</g:condition>
      <g:brand>Pomum</g:brand>
    </item>`
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
  <channel>
    <title>Pomum</title>
    <link>${SITE_URL}</link>
    <description>Produkter fra Pomum</description>
${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
