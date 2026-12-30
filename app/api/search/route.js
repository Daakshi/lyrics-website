export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import { searchSongs } from "@/lib/semanticSearch";
import { getSongsPage, parsePage, toListItem, PAGE_SIZE } from "@/lib/songs";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const query = (searchParams.get("q") || "").trim();

    const page = parsePage(searchParams.get("page"));

    if (!query) {
      return Response.json(await getSongsPage(page));
    }

    // Ranking needs every song, so fetch them all with their lyrics
    const allSongs = await prisma.song.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        lyrics: true,
        artist: true,
        image: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Perform hybrid multilingual semantic search
    const results = await searchSongs(allSongs, query);

    return Response.json({
      songs: results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(toListItem),
      page,
      total: results.length,
      totalPages: Math.max(1, Math.ceil(results.length / PAGE_SIZE)),
    });
  } catch (error) {
    console.error("[search route] Error:", error);
    return Response.json({ songs: [], error: "Search failed" }, { status: 500 });
  }
}