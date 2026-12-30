import { publicSlug } from "./latinSlug";

export const SITE_URL = "https://vibewithkrishna.com";
export const SITE_NAME = "Vibe with Krishna";

/** Site-relative path of a song page. */
export function songPath(song: { slug: string; title: string }) {
  return `/song/${encodeURIComponent(publicSlug(song))}`;
}

/** Site-relative path of a page of the collection. Page 1 is the home page. */
export function collectionPath(page: number) {
  return page > 1 ? `/?page=${page}` : "/";
}

/** Language code of a text, judged by its script. Undefined for Latin script,
 *  where Hinglish and English can't be told apart. */
export function scriptLang(text?: string | null) {
  return text && /[\u0900-\u097F]/.test(text) ? "hi" : undefined;
}

/** Collapses whitespace and cuts at a word boundary. */
export function truncate(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max / 2 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
