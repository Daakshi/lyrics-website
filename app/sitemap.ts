import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { SITE_URL, songPath } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Fetch all songs from the database to dynamically generate song pages URLs
  const songs = await prisma.song.findMany({
    select: {
      slug: true,
      title: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  const songEntries = songs.map((song) => ({
    url: SITE_URL + songPath(song),
    lastModified: song.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: SITE_URL,
      lastModified: songs[0]?.updatedAt,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    ...songEntries,
  ];
}
