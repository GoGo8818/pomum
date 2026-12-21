// Sender hendelser til Meta-pikselen, men bare hvis kunden har sagt ja til markedsføringscookies.
// Uten samtykke gjør funksjonene ingenting.
type Params = Record<string, unknown>;

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

export const CONSENT_KEY = "pomum_consent";

export function hasMarketingConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === "all";
  } catch {
    return false;
  }
}

export function track(event: string, params?: Params) {
  if (typeof window === "undefined" || !window.fbq || !hasMarketingConsent()) return;
  window.fbq("track", event, params);
}
