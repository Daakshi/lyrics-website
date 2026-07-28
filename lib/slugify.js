import slugify from "slugify";
import { prisma } from "@/lib/prisma";

/**
 * Generate a URL-safe slug from a title string.
 * Uses only the title — converts to lowercase, replaces spaces with hyphens,
 * and strips special characters. For non-Latin scripts (e.g. Hindi),
 * keeps Unicode characters if the strict pass produces an empty result.
 */
export function createSlug(title) {
  // First try strict mode (best for Latin scripts)
  const strict = slugify(title, {
    lower: true,
    strict: true,
    trim: true,
  });

  if (strict) return strict;

  // For non-Latin scripts: keep unicode chars, just normalize separators
  const fallback = title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")           // spaces → hyphens
    .replace(/[^\p{L}\p{M}\p{N}-]/gu, "") // keep letters, marks, numbers, hyphens
    .replace(/-+/g, "-")            // collapse multiple hyphens
    .replace(/^-|-$/g, "");         // trim leading/trailing hyphens

  return fallback;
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

  let candidate = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.song.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });

    // No collision, or the collision is the same record we're updating
    if (!existing || (excludeId && existing.id === excludeId)) {
      return candidate;
    }

    counter++;
    candidate = `${baseSlug}-${counter}`;
  }
}
