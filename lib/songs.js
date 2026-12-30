import { prisma } from "@/lib/prisma";
import { isLatinSlug, publicSlug } from "@/lib/latinSlug";

export const PAGE_SIZE = 12;

/** Parses a `page` query value; anything that isn't a positive integer is page 1. */
export function parsePage(value) {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isSafeInteger(page) && page > 0 && page < 1e6 ? page : 1;
}

/** The fields a song card needs. Lyrics are left out to keep lists small. */
export function toListItem({ id, slug, title, image }) {
  return { id, slug, title, image };
}

/** One page of the collection, newest first. */
export async function getSongsPage(page) {
  const [songs, total] = await Promise.all([
    prisma.song.findMany({
      select: { id: true, slug: true, title: true, image: true },
      // id breaks ties, so a song can't show up on two pages
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.song.count(),
  ]);

  return { songs, page, total, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

/** The song at an address, by its own slug or the one made for its address. */
export async function findSongByAddress(slug) {
  const song = await prisma.song.findUnique({ where: { slug } });
  if (song || !isLatinSlug(slug)) return song;

  const all = await prisma.song.findMany({ select: { id: true, slug: true, title: true } });
  const match = all.find((other) => publicSlug(other) === slug);
  return match ? prisma.song.findUnique({ where: { id: match.id } }) : null;
}
