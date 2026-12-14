import { NextRequest, NextResponse } from "next/server";
import { sendEmail, shopEmail } from "@/lib/email";

// Forespørsler fra butikker som vil bli forhandlere (siden /for-butikker).
// Sendes som e-post til hei@pomum.no (eller ORDER_NOTIFY_EMAIL) via Resend.

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const clean = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));

  // Spam-felle: ekte besøkende ser ikke dette feltet.
  if (clean(body.website)) return NextResponse.json({ ok: true });

  const f = {
    store: clean(body.store),
    contact: clean(body.contact),
    email: clean(body.email),
    phone: clean(body.phone, 30),
    city: clean(body.city),
    when: clean(body.when),
    message: clean(body.message, 3000),
  };

  if (!f.store || !f.contact || !f.city || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) {
    return NextResponse.json(
      { ok: false, error: "Fyll ut butikkens navn, navnet ditt, e-post og hvor butikken ligger." },
      { status: 400 }
    );
  }

  const rows: [string, string][] = [
    ["Butikk", f.store],
    ["Navn", f.contact],
    ["E-post", f.email],
    ["Telefon", f.phone],
    ["Sted", f.city],
    ["Passer å prate", f.when],
  ];

  const html = `
    <h2>Butikk vil booke en prat</h2>
    <table cellpadding="4">${rows
      .filter(([, v]) => v)
      .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${esc(v)}</td></tr>`)
      .join("")}</table>
    ${f.message ? `<p><strong>Melding</strong></p><p>${esc(f.message).replace(/\n/g, "<br>")}</p>` : ""}
    <p>Svar direkte til ${esc(f.email)}.</p>`;

  try {
    await sendEmail(shopEmail(), `Book en prat: ${f.store} (${f.city})`, html);
  } catch (err) {
    console.error("Forhandlerforespørsel kunne ikke sendes:", err);
    return NextResponse.json(
      { ok: false, error: "Vi fikk ikke sendt forespørselen. Send oss en e-post på hei@pomum.no." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
