import Link from "next/link";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { recipes, recipeMeta } from "@/lib/recipes";
import { SITE, fill } from "@/lib/config";

// Tekstene redigeres i content/site.json (redigeringspanelet: /admin → Nettsiden → Forside).
const dots = ["var(--pomegranate)", "var(--saffron)", "var(--pistachio)"];

export default function Home() {
  const home = SITE.home;
  const recipe = recipes[0]; // Den øverste oppskriften vises på forsiden
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">{fill(home.eyebrow)}</p>
            <h1>{fill(home.title)}</h1>
            <p className="lead">{fill(home.lead)}</p>
            <div className="hero-actions">
              <Link href="/produkter" className="btn">Se produktene</Link>
              <Link href="/om-oss" className="btn btn-ghost">Historien vår</Link>
            </div>
          </div>
          <div className="hero-art">
            {products.slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/produkter/${p.slug}`} className="hero-thumb">
                <ProductImage product={p} />
                <span className="hero-thumb-name">{p.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="wrap">
          <div className="section-head">
            <h2 style={{ margin: 0 }}>{fill(home.productsHeading)}</h2>
            <p className="muted" style={{ margin: 0 }}>{fill(home.productsSubheading)}</p>
          </div>
          <div className="product-grid">
            {products.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </div>
      </section>

      {recipe && (
        <section className="section">
          <div className="wrap recipe-feature">
            {recipe.image && (
              <Link href={`/oppskrifter/${recipe.slug}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={recipe.image} alt={recipe.name} loading="lazy" />
              </Link>
            )}
            <div>
              <h2>{recipe.name}</h2>
              <p className="muted">{recipeMeta(recipe)}</p>
              <p>{recipe.short}</p>
              <div className="hero-actions">
                <Link href={`/oppskrifter/${recipe.slug}`} className="btn">Se oppskriften</Link>
                {recipes.length > 1 && <Link href="/oppskrifter" className="btn btn-ghost">Alle oppskrifter</Link>}
              </div>
            </div>
          </div>
        </section>
      )}

      {home.values?.length > 0 && (
        <section className="section">
          <div className="wrap">
            <div className="values">
              {home.values.map((v, i) => (
                <div className="value" key={i}>
                  <div className="value-dot" style={{ background: dots[i % dots.length] }} />
                  <h3>{v.title}</h3>
                  <p className="muted" style={{ margin: 0 }}>{v.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
