// Oppskriftene redigeres i content/recipes.json – enklest via redigeringspanelet på /admin.
import data from "@/content/recipes.json";

type RawRecipe = Partial<(typeof data.recipes)[number]> & { gallery?: string[]; imageSide?: string };

export type Recipe = {
  slug: string;
  name: string;
  image: string;
  /** Bilde nummer to, vist ved siden av hovedbildet. */
  imageSide: string;
  /** Flere bilder, vist under fremgangsmåten. */
  gallery: string[];
  short: string;
  servings: number;
  minutes: number;
  ingredients: string[];
  steps: string[];
  tip: string;
  /** Nettadressen (slug) til produktet oppskriften bruker. */
  product: string;
};

export const RECIPES_TITLE = data.title || "Oppskrifter";
export const RECIPES_LEAD = data.lead || "";

export const recipes: Recipe[] = ((data.recipes || []) as RawRecipe[])
  .filter((r) => r.active !== false && r.slug && r.name)
  .map((r) => ({
    slug: r.slug!,
    name: r.name!,
    image: r.image || "",
    imageSide: r.imageSide || "",
    gallery: (r.gallery || []).filter((src) => src && src !== r.image),
    short: r.short || "",
    servings: Number(r.servings) || 0,
    minutes: Number(r.minutes) || 0,
    ingredients: (r.ingredients || []).filter(Boolean),
    steps: (r.steps || []).filter(Boolean),
    tip: r.tip || "",
    product: r.product || "",
  }));

export function getRecipe(slug: string): Recipe | undefined {
  return recipes.find((r) => r.slug === slug);
}

export function recipeMeta(r: Recipe): string {
  return [
    r.servings > 0 && `${r.servings} ${r.servings === 1 ? "person" : "personer"}`,
    r.minutes > 0 && `${r.minutes} minutter`,
  ].filter(Boolean).join(" · ");
}
