"use client";

import { useState } from "react";
import type { Product } from "@/lib/products";
import { ProductImage } from "./ProductImage";

/** Hovedbilde med små bilder under. Uten ekstra bilder vises bare hovedbildet. */
export function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const images = product.gallery;
  if (images.length < 2) return <ProductImage product={product} />;
  return (
    <div className="gallery">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[active]} alt={product.name} className="product-art gallery-main" />
      <div className="gallery-thumbs">
        {images.map((src, i) => (
          <button
            key={src}
            type="button"
            className={i === active ? "gallery-thumb is-active" : "gallery-thumb"}
            onClick={() => setActive(i)}
            aria-label={`Vis bilde ${i + 1} av ${product.name}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
