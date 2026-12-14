import type { Metadata } from "next";
import { SHOP } from "@/lib/config";
import { RetailerForm } from "@/components/RetailerForm";

export const metadata: Metadata = {
  title: "For butikker",
  description:
    "Vil du selge Pomum i butikken din? Safran, granateplesaus og pistasjsmør for delikatesser, gårdsbutikker, kafeer og interiørbutikker.",
};

const dots = ["var(--pomegranate)", "var(--saffron)", "var(--pistachio)"];

const reasons = [
  {
    title: "Noe kundene ikke har sett før",
    text: "Råvarer som skiller seg ut i hylla, med emballasje som forteller en historie og gjør produktet lett å selge.",
  },
  {
    title: "Små volum, enkel start",
    text: "Du trenger ikke et stort lager. Vi finner en startpakke som passer butikken din, og sender raskt når du trenger mer.",
  },
  {
    title: "Oppskrifter og inspirasjon",
    text: "Du får tips og oppskrifter du kan dele med kundene, slik at de vet hva de skal lage når de kommer hjem.",
  },
];

export default function RetailerPage() {
  return (
    <>
      <section className="wrap page">
        <div className="story-grid">
          <div>
            <p className="eyebrow">For butikker</p>
            <h1>Vil du selge Pomum?</h1>
            <p className="lead">
              Vi ser etter butikker som vil gi kundene sine noe ekstra. Safran, granateplesaus og
              pistasjsmør passer like godt i delikatessen som i gårdsbutikken, kafeen eller
              interiørbutikken.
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
          <h2 style={{ marginTop: 0 }}>Hvorfor Pomum i hylla?</h2>
          <div className="values">
            {reasons.map((r, i) => (
              <div className="value" key={r.title}>
                <div className="value-dot" style={{ background: dots[i % dots.length] }} />
                <h3>{r.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap prose">
          <h2 style={{ marginTop: 0 }}>Slik fungerer det</h2>
          <div className="facts">
            <details open>
              <summary>1. Book en prat</summary>
              <p>Si fra når det passer, så tar vi en uforpliktende prat på telefon eller video. Vi tar kontakt innen to virkedager.</p>
            </details>
            <details>
              <summary>2. Smak selv</summary>
              <p>I Oslo og omegn kommer vi innom butikken med smaksprøver. Ellers sender vi dem i posten.</p>
            </details>
            <details>
              <summary>3. Vi blir enige</summary>
              <p>Du får priser og vilkår, og vi setter opp en enkel forhandleravtale. Deretter bestiller du på e-post, og vi fakturerer butikken.</p>
            </details>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="skjema">
        <div className="wrap prose">
          <h2 style={{ marginTop: 0 }}>Book en prat</h2>
          <p className="muted">
            Legg igjen navn og når det passer, så tar vi kontakt. Du kan også sende en e-post til{" "}
            <a href={`mailto:${SHOP.email}?subject=Book en prat`}>{SHOP.email}</a>.
          </p>
          <RetailerForm />
        </div>
      </section>
    </>
  );
}
