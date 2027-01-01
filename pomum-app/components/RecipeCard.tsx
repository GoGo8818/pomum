import Link from "next/link";
import { type Recipe, recipeMeta } from "@/lib/recipes";

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  return (
    <Link href={`/oppskrifter/${recipe.slug}`} className="recipe-card">
      {recipe.image && (
        <span className={recipe.imageSide ? "recipe-pair" : undefined}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={recipe.image} alt={recipe.name} loading="lazy" />
          {recipe.imageSide && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={recipe.imageSide} alt="" loading="lazy" />
          )}
        </span>
      )}
      <h3>{recipe.name}</h3>
      <p className="muted small">{recipeMeta(recipe)}</p>
    </Link>
  );
}
