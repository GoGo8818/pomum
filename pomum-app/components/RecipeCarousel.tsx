"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RecipeCard } from "@/components/RecipeCard";
import type { Recipe } from "@/lib/recipes";

/** Oppskriftene side om side: sveip på mobil, piler på større skjerm. */
export function RecipeCarousel({ recipes }: { recipes: Recipe[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({
      start: el.scrollLeft < 8,
      end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8,
    });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const move = (direction: 1 | -1) => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (card.offsetWidth + 24), behavior: calm ? "auto" : "smooth" });
  };

  return (
    <div>
      <ul className="recipe-track" ref={track} onScroll={update} tabIndex={0} aria-label="Oppskrifter">
        {recipes.map((r) => (
          <li key={r.slug}>
            <RecipeCard recipe={r} />
          </li>
        ))}
      </ul>
      {!(edge.start && edge.end) && (
        <div className="recipe-arrows">
          <button type="button" onClick={() => move(-1)} disabled={edge.start} aria-label="Forrige oppskrift">←</button>
          <button type="button" onClick={() => move(1)} disabled={edge.end} aria-label="Neste oppskrift">→</button>
        </div>
      )}
    </div>
  );
}
