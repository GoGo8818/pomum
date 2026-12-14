import type { Metadata } from "next";
import { SHOP } from "@/lib/config";
import { RetailerForm } from "@/components/RetailerForm";

export const metadata: Metadata = {
  title: "Bedrifter",
  description:
    "Pomum til din deli, eller som gave til ansatte og kunder. Safran, granateplesaus og pistasjsmør.",
};

const offers = [
  {
    dot: "var(--pomegranate)",
    title: "Til din deli",
    text: "Et lite, nøye valgt sortiment som kundene kommer tilbake for.",
  },
  {
    dot: "var(--saffron)",
    title: "Som gave",
    text: "En takk til ansatte og kunder som blir brukt, og husket. Med en personlig hilsen.",
  },
];

export default function BusinessPage() {
  return (
    <>
      <section className="wrap page">
        <div className="story-grid">
          <div>
            <p className="eyebrow">Bedrifter</p>
            <h1>Det lille ekstra</h1>
            <p className="lead">
              Safran, granateplesaus og pistasjsmør. Til din deli, eller som gave til ansatte og kunder.
            </p>
            <p className="lead" style={{ marginTop: 16 }}>
              Holder du til i Oslo og omegn, stikker vi gjerne innom med noen smaksprøver.
            </p>
            <p style={{ marginTop: 28 }}>
              <a href="#skjema" className="btn">Book en prat</a>
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/om-oss-merke.svg"
            alt="Pomum"
            style={{ display: "block", width: "100%", maxWidth: 380, height: "auto", margin: "0 auto" }}
          />
        </div>
      </section>

      <section className="section section-alt">
        <div className="wrap">
          <div className="values" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", marginTop: 0 }}>
            {offers.map((o) => (
              <div className="value" key={o.title}>
                <div className="value-dot" style={{ background: o.dot }} />
                <h3>{o.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{o.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="skjema">
        <div className="wrap prose">
          <h2 style={{ marginTop: 0 }}>Book en prat</h2>
          <p className="muted">
            Fortell oss litt om dere, så tar vi kontakt innen to virkedager. Du kan også skrive til{" "}
            <a href={`mailto:${SHOP.email}?subject=Book en prat`}>{SHOP.email}</a>.
          </p>
          <RetailerForm />
        </div>
      </section>
    </>
  );
}
