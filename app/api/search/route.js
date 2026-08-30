export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import { searchSongs } from "@/lib/semanticSearch";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") || "").trim();

    // Fetch all songs with full metadata including youtubeUrl
    const allSongs = await prisma.song.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        lyrics: true,
        artist: true,
        image: true,
        youtubeUrl: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (!query) {
      return Response.json({ songs: allSongs });
    }

    // Perform hybrid multilingual semantic search
    const results = await searchSongs(allSongs, query);

    return Response.json({ songs: results });
  } catch (error) {
    console.error("[search route] Error:", error);
    return Response.json({ songs: [], error: "Search failed" }, { status: 500 });
  }
}