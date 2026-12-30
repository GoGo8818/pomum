"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { getProduct, formatKr } from "@/lib/products";
import { Totals } from "@/components/OrderSummary";
import { PAYMENTS_OPEN, VIPPS_OPEN, SITE, SHOP } from "@/lib/config";
import { totalsFor } from "@/components/OrderSummary";
import { DELIVERY_CHOICE_OPEN, STANDARD_DELIVERY, deliveryOptions } from "@/lib/delivery";
import { shippingFor } from "@/lib/order";
import { track } from "@/lib/track";

const empty = { name: "", email: "", phone: "", address: "", postcode: "", city: "" };

export default function CheckoutPage() {
  const { items, ready } = useCart();
  const valid = items.filter((i) => getProduct(i.slug));
  const [customer, setCustomer] = useState(empty);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState<"" | "vipps" | "kort" | "klarna">("");
  const [error, setError] = useState("");
  const [cancelled, setCancelled] = useState(false);
  const [deliveryId, setDeliveryId] = useState(STANDARD_DELIVERY.id);
  const options = deliveryOptions(customer.postcode);
  // Bytter kunden postnummer til et sted valget ikke dekker, går vi tilbake til standard.
  const delivery = options.find((o) => o.id === deliveryId) ?? STANDARD_DELIVERY;

  useEffect(() => {
    setCancelled(new URLSearchParams(window.location.search).has("avbrutt"));
    try {
      const saved = sessionStorage.getItem("pomum_customer");
      if (saved) setCustomer({ ...empty, ...JSON.parse(saved) });
    } catch {}
  }, []);

  const update = (key: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...customer, [key]: e.target.value };
    setCustomer(next);
    try { sessionStorage.setItem("pomum_customer", JSON.stringify(next)); } catch {}
  };

  async function pay(method: "vipps" | "kort" | "klarna") {
    setError("");
    if (!accepted) {
      setError("Bekreft at du har lest salgsvilkårene.");
      return;
    }
    setBusy(method);
    track("InitiateCheckout", { content_ids: valid.map((i) => i.slug), num_items: valid.reduce((s, i) => s + i.qty, 0), value: totalsFor(valid, delivery.priceOre).total / 100, currency: "NOK" });
    try { sessionStorage.setItem("pomum_last_order_value", String(totalsFor(valid, delivery.priceOre).total / 100)); sessionStorage.setItem("pomum_last_order_ids", JSON.stringify(valid.map((i) => i.slug))); } catch {}
    try {
      const res = await fetch(`/api/checkout/${method === "vipps" ? "vipps" : "stripe"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: valid, customer, method, delivery: delivery.id }),
      });
      const json = await res.json();
      if (!res.ok || !json.url) throw new Error(json.error || "Noe gikk galt. Prøv igjen.");
      window.location.href = json.url;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Noe gikk galt.");
      setBusy("");
    }
  }

  if (!ready) return <div className="wrap page" />;

  if (valid.length === 0) {
    return (
      <div className="wrap page narrow center">
        <h1>Handlekurven er tom</h1>
        <Link href="/produkter" className="btn">Se produktene</Link>
      </div>
    );
  }

  if (!PAYMENTS_OPEN) {
    const lines = valid.map((i) => {
      const p = getProduct(i.slug)!;
      return `${i.qty} x ${p.name} ${p.size}`;
    });
    const subject = "Reservasjon fra pomum.no";
    const body = `Hei!\n\nJeg vil gjerne reservere:\n${lines.join("\n")}\n\nNavn:\nAdresse:\nMobil:\n`;
    const mailto = `mailto:${SHOP.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return (
      <div className="wrap page">
        <h1>Kasse</h1>
        <div className="checkout-grid">
          <div>
            <span className="pill">Åpner snart</span>
            <h2 style={{ marginTop: 16 }}>Reserver nå, betal senere.</h2>
            <p className="lead">{SITE.shop.paymentsClosedMessage}</p>
            <p style={{ marginTop: 24 }}>
              <a href={mailto} className="btn">Reserver på e-post</a>
            </p>
            <p className="muted small">E-posten fylles ut med varene i kurven din. Du betaler ingenting nå.</p>
          </div>
          <aside className="summary-box">
            <h3>Din handlekurv</h3>
            {valid.map((i) => {
              const p = getProduct(i.slug)!;
              return (
                <div key={i.slug} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                  <span>{i.qty} × {p.name} <span className="muted small">{p.size}</span></span>
                  <span>{formatKr(p.priceOre * i.qty)}</span>
                </div>
              );
            })}
            <Totals items={valid} />
            <Link href="/handlekurv" className="small" style={{ display: "inline-block", marginTop: 12 }}>Endre handlekurv</Link>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap page">
      <h1>Kasse</h1>
      {cancelled && <p className="notice">Betalingen ble avbrutt. Handlekurven din er lagret.</p>}
      <div className="checkout-grid">
        <form className="form" onSubmit={(e) => e.preventDefault()}>
          <h3>Levering</h3>
          <label>Fullt navn<input type="text" autoComplete="name" value={customer.name} onChange={update("name")} required /></label>
          <label>E-post<input type="email" autoComplete="email" value={customer.email} onChange={update("email")} required /></label>
          <label>Mobilnummer<input type="tel" autoComplete="tel-national" inputMode="numeric" value={customer.phone} onChange={update("phone")} required /></label>
          <label>Adresse<input type="text" autoComplete="street-address" value={customer.address} onChange={update("address")} required /></label>
          <div className="form-row">
            <label>Postnr.<input type="text" autoComplete="postal-code" inputMode="numeric" maxLength={4} value={customer.postcode} onChange={update("postcode")} required /></label>
            <label>Poststed<input type="text" autoComplete="address-level2" value={customer.city} onChange={update("city")} required /></label>
          </div>

          {DELIVERY_CHOICE_OPEN && (
            <fieldset className="delivery">
              <legend>Leveringsmåte</legend>
              {/^\d{4}$/.test(customer.postcode) ? (
                options.map((o) => {
                  const cost = shippingFor(totalsFor(valid).subtotal, valid.map((i) => i.slug), o.priceOre);
                  return (
                    <label key={o.id} className="delivery-option">
                      <input type="radio" name="delivery" value={o.id} checked={delivery.id === o.id} onChange={() => setDeliveryId(o.id)} />
                      <span>
                        <strong>{o.name}</strong>
                        {o.description && <span className="muted small">{o.description}</span>}
                      </span>
                      <span>{cost === 0 ? "Gratis" : formatKr(cost)}</span>
                    </label>
                  );
                })
              ) : (
                <p className="muted small">Fyll inn postnummeret, så ser du hvordan vi kan levere til deg.</p>
              )}
            </fieldset>
          )}

          <div className="notice" style={{ marginTop: 8 }}>
            <strong>Sendes innen to arbeidsdager.</strong>{VIPPS_OPEN && " Med Vipps reserveres beløpet nå og trekkes når pakken sendes."} Med kort belastes du nå. Med Klarna kan du betale senere eller dele opp
            betalingen. Du kan kansellere med full refusjon frem til vi sender.
          </div>

          <label className="check">
            <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
            <span>
              Jeg har lest <Link href="/salgsvilkar" target="_blank">salgsvilkårene</Link>.
            </span>
          </label>

          {error && <div className="error" role="alert">{error}</div>}

          <div className="pay-buttons">
            {VIPPS_OPEN && (
              <button type="button" className="btn btn-vipps btn-block" disabled={!!busy} onClick={() => pay("vipps")}>
                {busy === "vipps" ? "Åpner Vipps…" : "Betal med Vipps"}
              </button>
            )}
            <button type="button" className="btn btn-klarna btn-block" disabled={!!busy} onClick={() => pay("klarna")}>
              {busy === "klarna" ? "Åpner Klarna…" : "Betal med Klarna"}
            </button>
            <button type="button" className="btn btn-block" disabled={!!busy} onClick={() => pay("kort")}>
              {busy === "kort" ? "Åpner betaling…" : "Kort, Apple Pay eller Google Pay"}
            </button>
          </div>
        </form>

        <aside className="summary-box">
          <h3>Din bestilling</h3>
          {valid.map((i) => {
            const p = getProduct(i.slug)!;
            return (
              <div key={i.slug} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "6px 0" }}>
                <span>{i.qty} × {p.name} <span className="muted small">{p.size}</span></span>
                <span>{formatKr(p.priceOre * i.qty)}</span>
              </div>
            );
          })}
          <Totals items={valid} deliveryOre={delivery.priceOre} />
          <Link href="/handlekurv" className="small" style={{ display: "inline-block", marginTop: 12 }}>Endre handlekurv</Link>
        </aside>
      </div>
    </div>
  );
}
