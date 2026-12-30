import Link from "next/link";
import { type Recipe, recipeMeta } from "@/lib/recipes";

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Link href={`/oppskrifter/${recipe.slug}`} className="recipe-card">
      {recipe.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={recipe.image} alt={recipe.name} loading="lazy" />
      )}
      <h3>{recipe.name}</h3>
      <p className="muted small">{recipeMeta(recipe)}</p>
    </Link>
  );
}
