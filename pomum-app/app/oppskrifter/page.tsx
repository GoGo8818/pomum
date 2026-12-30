import type { Metadata } from "next";
import { RecipeCard } from "@/components/RecipeCard";
import { recipes, RECIPES_TITLE, RECIPES_LEAD } from "@/lib/recipes";

// Oppskriftene redigeres på /admin → Oppskrifter.
export const metadata: Metadata = {
  title: RECIPES_TITLE,
  description: RECIPES_LEAD,
  alternates: { canonical: "/oppskrifter" },
};

export default function RecipesPage() {
  return (
    <section className="wrap page">
      <h1>{RECIPES_TITLE}</h1>
      {RECIPES_LEAD && <p className="lead">{RECIPES_LEAD}</p>}
      <div className="recipe-grid">
        {recipes.map((r) => (
          <RecipeCard key={r.slug} recipe={r} />
        ))}
      </div>
    </section>
  );
}
