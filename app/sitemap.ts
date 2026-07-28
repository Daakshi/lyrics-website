import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://vibewithkrishna.com";

  // Fetch all songs from the database to dynamically generate song pages URLs
  const songs = await prisma.song.findMany({
    select: {
      slug: true,
      updatedAt: true,
    },
  });

  const songEntries = songs.map((song) => ({
    url: `${baseUrl}/song/${encodeURIComponent(song.slug)}`,
    lastModified: song.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    ...songEntries,
  ];
}
