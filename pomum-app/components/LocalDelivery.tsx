import { LOCAL_DELIVERY, LOCAL_TEXT, LOCAL_TITLE } from "@/lib/delivery";

/** «Bor du på Oslo vest?» – vises bare når egen levering er slått på. */
export function LocalDelivery() {
  if (!LOCAL_DELIVERY || !LOCAL_TEXT) return null;
  return (
    <p className="small" style={{ marginTop: 12 }}>
      {LOCAL_TITLE && <strong style={{ fontWeight: 500 }}>{LOCAL_TITLE} </strong>}{LOCAL_TEXT}
    </p>
  );
}
