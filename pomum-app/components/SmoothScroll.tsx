"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Elements that glide gently into view while scrolling.
const REVEAL_SELECTOR = [
  ".hero-grid > *",
  ".story-grid > *",
  ".section-head",
  ".product-grid > *",
  ".values > *",
  ".prose > *",
  ".pdp > *",
].join(",");

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Is the wheel event meant for an inner scrollable box (cart drawer, menu, etc.)?
function insideScrollable(el: Element | null, dy: number) {
  while (el && el !== document.body && el !== document.documentElement) {
    const s = getComputedStyle(el);
    if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight) {
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight : el.scrollTop > 0) return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function SmoothScroll() {
  const pathname = usePathname();

  // Smooth, slightly weighted mouse-wheel scrolling on desktop.
  // Touch, keyboard and trackpad pinch keep their native behaviour.
  useEffect(() => {
    if (reducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;

    let target = window.scrollY;
    let current = window.scrollY;
    let frame = 0;
    let animating = false;

    const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

    const step = () => {
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.5) {
        current = target;
        animating = false;
      }
      window.scrollTo({ top: current, behavior: "instant" });
      if (animating) frame = requestAnimationFrame(step);
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (insideScrollable(e.target as Element, e.deltaY)) return;
      e.preventDefault();
      if (!animating) {
        target = current = window.scrollY;
      }
      const delta = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      target = Math.max(0, Math.min(maxScroll(), target + delta));
      if (!animating) {
        animating = true;
        frame = requestAnimationFrame(step);
      }
    };

    // Keyboard, scrollbar or link jumps: stop our animation and follow along.
    const onNativeScroll = () => {
      if (!animating) target = current = window.scrollY;
    };
    const stop = () => {
      animating = false;
      cancelAnimationFrame(frame);
      target = current = window.scrollY;
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onNativeScroll, { passive: true });
    window.addEventListener("keydown", stop);
    window.addEventListener("mousedown", stop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onNativeScroll);
      window.removeEventListener("keydown", stop);
      window.removeEventListener("mousedown", stop);
    };
  }, []);

  // Gentle fade-in of content further down the page.
  useEffect(() => {
    if (reducedMotion() || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
      if (el.classList.contains("reveal")) return;
      // Only animate what starts below the fold, so nothing flickers on load.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
      const index = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : 0;
      el.style.setProperty("--reveal-delay", `${Math.min(index, 4) * 70}ms`);
      el.classList.add("reveal");
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
