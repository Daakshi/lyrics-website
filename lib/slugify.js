import slugify from "slugify";
import { prisma } from "@/lib/prisma";
import { publicSlug, shortenSlug, toLatin } from "@/lib/latinSlug";

/**
 * Generate a URL-safe slug from a title string, with Hindi in Latin letters.
 * Empty if nothing in the title can be used.
 */
export function createSlug(title) {
  return shortenSlug(slugify(toLatin(title), { lower: true, strict: true, trim: true }));
}

/**
 * Generate a unique slug for a Song.
 * If "tum-hi-ho" already exists, returns "tum-hi-ho-2", then "tum-hi-ho-3", etc.
 *
 * @param {string} title  – The song title to slugify
 * @param {string|null} excludeId – Optional song ID to exclude (for updates)
 * @returns {Promise<string>} A unique slug
 */
export async function generateUniqueSlug(title, excludeId = null) {
  const baseSlug = createSlug(title);

  if (!baseSlug) {
    // Fallback for titles that produce empty slugs (e.g. all special chars)
    const fallback = `song-${Date.now()}`;
    return fallback;
  }

  // Neither another song's slug nor the one in its address
  const others = await prisma.song.findMany({
    where: excludeId ? { id: { not: excludeId } } : undefined,
    select: { slug: true, title: true },
  });
  const taken = new Set(others.flatMap((song) => [song.slug, publicSlug(song)]));

  let candidate = baseSlug;
  for (let counter = 2; taken.has(candidate); counter++) {
    candidate = `${baseSlug}-${counter}`;
  }
  return candidate;
}
