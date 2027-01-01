import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { recipes, getRecipe, recipeMeta } from "@/lib/recipes";
import { getProduct, formatKr } from "@/lib/products";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return recipes.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recipe = getRecipe((await params).slug);
  if (!recipe) return {};
  return {
    title: recipe.name,
    description: recipe.short,
    alternates: { canonical: `/oppskrifter/${recipe.slug}` },
    openGraph: {
      type: "article",
      title: `${recipe.name} – Pomum`,
      description: recipe.short,
      url: `/oppskrifter/${recipe.slug}`,
      images: recipe.image ? [{ url: recipe.image, alt: recipe.name }] : undefined,
    },
  };
}

export default async function RecipePage({ params }: Props) {
  const recipe = getRecipe((await params).slug);
  if (!recipe) notFound();
  const product = recipe.product ? getProduct(recipe.product) : undefined;

  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://pomum.no";
  // Gjør at Google kan vise oppskriften med bilde i søket
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.name,
    description: recipe.short,
    image: recipe.image ? [`${site}${recipe.image}`] : undefined,
    author: { "@type": "Organization", name: "Pomum" },
    recipeYield: recipe.servings ? `${recipe.servings} personer` : undefined,
    totalTime: recipe.minutes ? `PT${recipe.minutes}M` : undefined,
    recipeIngredient: recipe.ingredients,
    recipeInstructions: recipe.steps.map((text) => ({ "@type": "HowToStep", text })),
  };

  return (
    <article className="wrap pdp">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      {recipe.image && (
        <div className={recipe.imageSide ? "pdp-art recipe-pair" : "pdp-art"}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={recipe.image} alt={recipe.name} className="recipe-photo" />
          {recipe.imageSide && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={recipe.imageSide} alt="" className="recipe-photo" />
          )}
        </div>
      )}
      <div>
        <p className="breadcrumb">
          <Link href="/oppskrifter">Oppskrifter</Link> / {recipe.name}
        </p>
        <h1 className="recipe-title">{recipe.name}</h1>
        <p className="muted">{recipeMeta(recipe)}</p>
        <p>{recipe.short}</p>

        <h2 className="recipe-heading">Du trenger</h2>
        <ul className="recipe-ingredients">
          {recipe.ingredients.map((x, i) => <li key={i}>{x}</li>)}
        </ul>

        <h2 className="recipe-heading">Slik gjør du</h2>
        <ol className="recipe-steps">
          {recipe.steps.map((x, i) => <li key={i}>{x}</li>)}
        </ol>

        {recipe.gallery.length > 0 && (
          <div className="recipe-gallery">
            {recipe.gallery.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" loading="lazy" />
            ))}
          </div>
        )}

        {recipe.tip && <p className="notice">{recipe.tip}</p>}

        {product && (
          <Link href={`/produkter/${product.slug}`} className="recipe-product">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {product.image && <img src={product.image} alt="" />}
            <span>
              <strong>{product.name}</strong>
              <span className="muted small">{product.size} · {formatKr(product.priceOre)}</span>
            </span>
            <span className="btn btn-small">Se produktet</span>
          </Link>
        )}
      </div>
    </article>
  );
}
