"use client";

import { useState } from "react";
import Link from "next/link";

const empty = { store: "", contact: "", email: "", phone: "", city: "", when: "", message: "", website: "" };

export function RetailerForm() {
  const [data, setData] = useState(empty);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const update = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setData((d) => ({ ...d, [key]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/forhandler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) throw new Error(json.error || "Noe gikk galt.");
      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Noe gikk galt.");
    }
  }

  if (status === "sent") {
    return (
      <div className="notice" role="status" style={{ marginTop: 24 }}>
        <strong>Takk!</strong> Vi tar kontakt innen to virkedager for å avtale en prat.
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} style={{ marginTop: 24 }}>
      <label>Butikkens navn<input type="text" autoComplete="organization" value={data.store} onChange={update("store")} required /></label>
      <label>Navnet ditt<input type="text" autoComplete="name" value={data.contact} onChange={update("contact")} required /></label>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
        <label>E-post<input type="email" autoComplete="email" value={data.email} onChange={update("email")} required /></label>
        <label>Telefon<input type="tel" autoComplete="tel" value={data.phone} onChange={update("phone")} /></label>
      </div>
      <label>Hvor ligger butikken?<input type="text" autoComplete="address-level2" placeholder="F.eks. Grünerløkka, Oslo" value={data.city} onChange={update("city")} required /></label>
      <label>Når passer det å prate?<input type="text" placeholder="F.eks. tirsdag formiddag, eller etter kl. 15" value={data.when} onChange={update("when")} /></label>
      <label>Noe vi bør vite? (valgfritt)<textarea rows={3} placeholder="Hva slags butikk, eller hvilke produkter du er nysgjerrig på" value={data.message} onChange={update("message")} /></label>
      {/* Felle for spam-roboter. Skjult for vanlige besøkende. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={data.website} onChange={update("website")} style={{ position: "absolute", left: "-9999px" }} aria-hidden="true" />
      <p className="muted small" style={{ margin: 0 }}>
        Vi bruker opplysningene bare til å svare deg. Les mer i <Link href="/personvern">personvernerklæringen</Link>.
      </p>
      {error && <div className="error" role="alert">{error}</div>}
      <div>
        <button type="submit" className="btn" disabled={status === "sending"}>
          {status === "sending" ? "Sender …" : "Book en prat"}
        </button>
      </div>
    </form>
  );
}
