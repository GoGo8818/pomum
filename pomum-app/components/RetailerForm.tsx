"use client";

import { useState } from "react";
import Link from "next/link";

const empty = { topic: "butikk", store: "", contact: "", email: "", phone: "", city: "", when: "", message: "", website: "" };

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
        <strong>Tusen takk!</strong> Vi gleder oss til å høre mer, og tar kontakt innen to virkedager.
      </div>
    );
  }

  return (
    <form className="form" onSubmit={submit} style={{ marginTop: 24 }}>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 8 }}>
        <legend style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>Hva gjelder det?</legend>
        <label className="check">
          <input type="radio" name="topic" value="butikk" checked={data.topic === "butikk"} onChange={update("topic")} />
          <span>Til vår deli eller butikk</span>
        </label>
        <label className="check">
          <input type="radio" name="topic" value="gaver" checked={data.topic === "gaver"} onChange={update("topic")} />
          <span>Gaver til ansatte eller kunder</span>
        </label>
      </fieldset>
      <label>Bedriftens navn<input type="text" autoComplete="organization" value={data.store} onChange={update("store")} required /></label>
      <label>Ditt navn<input type="text" autoComplete="name" value={data.contact} onChange={update("contact")} required /></label>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
        <label>E-post<input type="email" autoComplete="email" value={data.email} onChange={update("email")} required /></label>
        <label>Telefon<input type="tel" autoComplete="tel" value={data.phone} onChange={update("phone")} /></label>
      </div>
      <label>Hvor holder dere til?<input type="text" autoComplete="address-level2" placeholder="F.eks. Grünerløkka, Oslo" value={data.city} onChange={update("city")} required /></label>
      <label>Når passer det å prate?<input type="text" placeholder="F.eks. tirsdag formiddag" value={data.when} onChange={update("when")} /></label>
      <label>Noe vi bør vite? (valgfritt)<textarea rows={3} placeholder={data.topic === "gaver" ? "Omtrent hvor mange, og når" : "Hvilke produkter er du nysgjerrig på?"} value={data.message} onChange={update("message")} /></label>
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
