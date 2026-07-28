import { prisma } from "@/lib/prisma";

export async function GET(req) {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("q") || "";

    const songs = await prisma.song.findMany({
        where: {
            OR: [
                {
                    title: {
                        contains: query,
                        mode: "insensitive",
                    },
                },
                {
                    lyrics: {
                        contains: query,
                        mode: "insensitive",
                    },
                },
                {
                    artist: {
                        contains: query,
                        mode: "insensitive",
                    },
                },
            ],
        },
        select: {
            slug: true,
            title: true,
            lyrics: true,
            artist: true,
            image: true,
            createdAt: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return Response.json({ songs });
}