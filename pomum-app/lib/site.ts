// Felles adresse for nettsiden, brukt i produktfeed, sitemap og strukturerte data.
export const SITE_URL = "https://pomum.no";

export function absoluteUrl(path: string): string {
  if (!path) return SITE_URL;
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}
