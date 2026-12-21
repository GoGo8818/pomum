"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CONSENT_KEY, hasMarketingConsent } from "@/lib/track";

/** Samtykkebanner + Meta-piksel. Pikselen lastes først når kunden har sagt ja. */
export function CookieConsent({ pixelId }: { pixelId: string }) {
  const [choice, setChoice] = useState<string | null>("pending");
  const pathname = usePathname();

  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(CONSENT_KEY); } catch {}
    setChoice(saved);
    const reopen = () => setChoice(null);
    window.addEventListener("pomum:cookies", reopen);
    return () => window.removeEventListener("pomum:cookies", reopen);
  }, []);

  // Last pikselen etter samtykke
  useEffect(() => {
    if (!pixelId || choice !== "all" || window.fbq) return;
    /* eslint-disable */
    (function (f: any, b: Document, e: string, v: string) {
      if (f.fbq) return;
      const n: any = (f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      });
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
      const t = b.createElement(e) as HTMLScriptElement; t.async = true; t.src = v;
      const s = b.getElementsByTagName(e)[0]; s.parentNode!.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    /* eslint-enable */
    window.fbq!("init", pixelId);
  }, [pixelId, choice]);

  // Sidevisning ved hver sideovergang
  useEffect(() => {
    if (pixelId && choice === "all" && window.fbq) window.fbq("track", "PageView");
  }, [pathname, pixelId, choice]);

  if (!pixelId || choice !== null) return null;

  const save = (value: "all" | "necessary") => {
    try { localStorage.setItem(CONSENT_KEY, value); } catch {}
    if (value === "necessary" && hasMarketingConsent() === false && window.fbq) {
      window.fbq("consent", "revoke");
    }
    setChoice(value);
  };

  return (
    <div className="cookie-banner" role="dialog" aria-label="Informasjonskapsler">
      <p>
        Vi bruker informasjonskapsler for å vise deg relevante annonser og måle hvordan de virker.
        Du velger selv. <Link href="/personvern">Les mer</Link>
      </p>
      <div className="cookie-buttons">
        <button type="button" className="btn btn-small btn-ghost" onClick={() => save("necessary")}>Bare nødvendige</button>
        <button type="button" className="btn btn-small" onClick={() => save("all")}>Godta alle</button>
      </div>
    </div>
  );
}

/** Lenke i bunnteksten som åpner valget igjen. */
export function CookieSettingsLink() {
  return (
    <button type="button" className="link-button footer-link" onClick={() => {
      try { localStorage.removeItem(CONSENT_KEY); } catch {}
      window.dispatchEvent(new Event("pomum:cookies"));
    }}>
      Informasjonskapsler
    </button>
  );
}
