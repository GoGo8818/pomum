import { DELIVERY_CHOICE_OPEN } from "@/lib/delivery";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products, getProduct, formatKr } from "@/lib/products";
import { recipes } from "@/lib/recipes";
import { ProductGallery } from "@/components/ProductGallery";
import { ProductVideo } from "@/components/ProductVideo";
import { AddToCart } from "@/components/AddToCart";
import { LocalDelivery } from "@/components/LocalDelivery";
import { TrackView } from "@/components/TrackView";
import { VAT_REGISTERED, SHIPPING_ORE, FREE_SHIPPING_THRESHOLD_ORE } from "@/lib/config";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  return {
    title: `${product.name} ${product.size}`,
    description: product.short,
    alternates: { canonical: `/produkter/${product.slug}` },
    openGraph: {
      type: "website",
      title: `${product.name} ${product.size} – Pomum`,
      description: product.short,
      url: `/produkter/${product.slug}`,
      images: product.gallery.map((src) => ({ url: src, width: 1400, height: 1400, alt: product.name })),
    },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = getProduct((await params).slug);
  if (!product) notFound();

  const productRecipes = recipes.filter((r) => r.product === product.slug);
  // Smakspakken foreslås på enkeltproduktene, ikke på sin egen side
  const pack = product.freeShipping ? undefined : getProduct("smakspakken");

  const site = process.env.NEXT_PUBLIC_SITE_URL || "https://pomum.no";
  // Produktdata som søkemotorer og annonseverktøy (f.eks. Pejd) kan lese
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short,
    image: product.gallery.map((src) => `${site}${src}`),
    sku: product.slug,
    brand: { "@type": "Brand", name: "Pomum" },
    offers: {
      "@type": "Offer",
      url: `${site}/produkter/${product.slug}`,
      priceCurrency: "NOK",
      price: (product.priceOre / 100).toFixed(2),
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="wrap pdp">
      <TrackView slug={product.slug} name={product.name} value={product.priceOre / 100} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="pdp-art">
        <ProductGallery product={product} />
      </div>
      <div>
        <p className="breadcrumb">
          <Link href="/produkter">Produkter</Link> / {product.name}
        </p>
        <h1 style={{ marginTop: 16 }}>{product.name}</h1>
        <p className="muted" style={{ margin: 0 }}>{product.tagline} · {product.size}</p>
        <p className="pdp-price">{formatKr(product.priceOre)}</p>
        <p className="muted small">{VAT_REGISTERED ? "Inkl. 15 % mva. " : ""}{product.freeShipping ? "Fri frakt." : <>Frakt {formatKr(SHIPPING_ORE)}. Gratis {DELIVERY_CHOICE_OPEN && "i postkassen "}fra {formatKr(FREE_SHIPPING_THRESHOLD_ORE)}.</>}</p>
        <p style={{ marginTop: 20 }}>{product.short}</p>

        <AddToCart slug={product.slug} />

        {pack && (
          <p className="small" style={{ marginTop: 16 }}>
            Vil du smake alle tre? <Link href={`/produkter/${pack.slug}`} style={{ textDecoration: "underline" }}>{pack.name}</Link> koster {formatKr(pack.priceOre)}, med fri frakt.
          </p>
        )}

        <LocalDelivery />

        <div className="notice">
          Sendes fra oss innen to arbeidsdager, med en liten hilsen i esken.
        </div>

        <div style={{ marginTop: 32 }}>
          {product.description.map((d, i) => (
            <p key={i}>{d}</p>
          ))}
        </div>

        {product.video && (
          <ProductVideo src={product.video} poster={product.videoPoster} text={product.videoText} />
        )}

        {product.guide.length > 0 && (
          <section className="guide">
            {product.guideTitle && <h2 className="guide-title">{product.guideTitle}</h2>}
            <dl>
              {product.guide.map((g) => (
                <div key={g.title} className="guide-item">
                  <dt>{g.title}</dt>
                  <dd>{g.text}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <div className="facts">
          <details open>
            <summary>Slik bruker du den</summary>
            <ol>
              {product.usage.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ol>
            {productRecipes.map((r) => (
              <p key={r.slug} style={{ marginTop: 12 }}>
                Oppskrift: <Link href={`/oppskrifter/${r.slug}`}>{r.name}</Link>
              </p>
            ))}
          </details>
          <details>
            <summary>Ingredienser og allergener</summary>
            <p>{product.ingredients}</p>
            <p className="muted small">{product.allergens}</p>
          </details>
          <details>
            <summary>Opprinnelse og oppbevaring</summary>
            <p>Opprinnelsesland: {product.origin}</p>
            <p className="muted small">{product.storage}</p>
          </details>
          <details>
            <summary>Frakt og retur</summary>
            <p>
              {product.freeShipping ? "Frakten er gratis." : <>Frakt koster {formatKr(SHIPPING_ORE)}, og er gratis når du handler for {formatKr(FREE_SHIPPING_THRESHOLD_ORE)} eller mer.</>} Uåpnede varer med ubrutt forsegling kan returneres
              innen 14 dager etter at du har mottatt dem. Du betaler selv returfrakten. Åpnede varer tas ikke i retur.{" "}
              <Link href="/frakt-og-retur">Les mer</Link>.
            </p>
          </details>
        </div>
      </div>
    </div>
  );
}
