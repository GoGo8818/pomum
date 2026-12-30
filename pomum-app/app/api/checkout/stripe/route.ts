import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { buildOrder, parseCustomer, orderSummaryText } from "@/lib/order";
import { siteUrl, PAYMENTS_OPEN } from "@/lib/config";

export async function POST(req: Request) {
  if (!PAYMENTS_OPEN) {
    return NextResponse.json({ error: "Bestilling er ikke åpnet ennå." }, { status: 403 });
  }
  try {
    const body = await req.json();
    const customer = parseCustomer(body.customer);
    const order = buildOrder(body.items, body.delivery, customer.postcode);
    const klarna = body.method === "klarna";
    const stripe = getStripe();
    const base = siteUrl(new URL(req.url).origin);

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      locale: "nb",
      ...(klarna
        ? { allowed_payment_method_types: ["klarna" as const] }
        : { excluded_payment_method_types: ["klarna" as const] }),
      customer_email: customer.email,
      line_items: order.lines.map((l) => ({
        quantity: l.qty,
        price_data: {
          currency: "nok",
          unit_amount: l.unitOre,
          product_data: {
            name: `${l.name} ${l.size}`,
          },
        },
      })),
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: order.deliveryName ?? (order.shippingOre === 0 ? "Gratis frakt" : "Frakt"),
            fixed_amount: { amount: order.shippingOre, currency: "nok" },
          },
        },
      ],
      custom_text: {
        submit: {
          message: `Takk for bestillingen. Vi sender den innen to arbeidsdager.`,
        },
      },
      metadata: {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        postcode: customer.postcode,
        city: customer.city,
        delivery: typeof body.delivery === "string" ? body.delivery : "",
        items: JSON.stringify(order.lines.map((l) => ({ slug: l.slug, qty: l.qty }))),
      },
      payment_intent_data: {
        description: `Pomum bestilling: ${orderSummaryText(order)}`.slice(0, 500),
      },
      success_url: `${base}/takk?metode=kort&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/kasse?avbrutt=1`,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Noe gikk galt.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
