import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { recipes } from "@/lib/recipes";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://pomum.no";

// Gir /sitemap.xml, så søkemotorer og verktøy som Pejd finner alle sidene og produktene.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages = ["", "/produkter", "/oppskrifter", "/om-oss", "/for-butikker", "/bedrift", "/kontakt", "/frakt-og-retur"];
  return [
    ...pages.map((p) => ({ url: `${SITE}${p}`, lastModified: now })),
    ...products.map((p) => ({
      url: `${SITE}/produkter/${p.slug}`,
      lastModified: now,
      images: p.gallery.map((src) => `${SITE}${src}`),
    })),
    ...recipes.map((r) => ({
      url: `${SITE}/oppskrifter/${r.slug}`,
      lastModified: now,
      images: r.image ? [`${SITE}${r.image}`] : [],
    })),
  ];
}
