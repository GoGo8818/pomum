import type { Metadata } from "next";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = { title: "Produkter" };

export default function ProductsPage() {
  return (
    <div className="wrap page">
      <h1>Kolleksjonen</h1>
      <p className="lead" style={{ marginBottom: 40 }}>
        Et lite utvalg, valgt med omhu. Nye smaker kommer først når vi har funnet noe vi er stolte av.
      </p>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </div>
  );
}
