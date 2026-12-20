import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { SITE_URL, absoluteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/produkter", "/om-oss", "/for-butikker", "/bedrift", "/kontakt", "/frakt-og-retur"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}` })),
    ...products.map((p) => ({
      url: `${SITE_URL}/produkter/${p.slug}`,
      images: p.image ? [absoluteUrl(p.image)] : undefined,
    })),
  ];
}
