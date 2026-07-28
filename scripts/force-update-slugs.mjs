/**
 * Force-update slugs for ALL Song records using improved slug generation.
 * This replaces any existing slugs (including ID-based fallbacks) with
 * proper title-based slugs.
 *
 * Usage:
 *   node scripts/force-update-slugs.mjs
 */

import "dotenv/config";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import slugify from "slugify";

const { PrismaClient } = await import("../app/generated/prisma/index.js");

neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function createSlug(title) {
  const strict = slugify(title, { lower: true, strict: true, trim: true });
  if (strict) return strict;

  const fallback = title
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{M}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return fallback;
}

async function forceUpdateSlugs() {
  console.log("🔄 Force-updating all slugs...\n");

  const songs = await prisma.song.findMany({
    select: { id: true, title: true, slug: true },
    orderBy: { createdAt: "asc" },
  });

  console.log(`Found ${songs.length} song(s).\n`);

  const usedSlugs = new Set();

  for (const song of songs) {
    const baseSlug = createSlug(song.title) || `song-${song.id}`;
    let candidate = baseSlug;
    let counter = 1;

    while (usedSlugs.has(candidate)) {
      counter++;
      candidate = `${baseSlug}-${counter}`;
    }

    usedSlugs.add(candidate);

    if (candidate !== song.slug) {
      await prisma.song.update({
        where: { id: song.id },
        data: { slug: candidate },
      });
      console.log(`  ✅ "${song.title}" → ${candidate}  (was: ${song.slug})`);
    } else {
      console.log(`  ⏭  "${song.title}" → ${candidate}  (unchanged)`);
    }
  }

  console.log(`\n🎉 Done!`);
}

forceUpdateSlugs()
  .catch((err) => {
    console.error("❌ Error:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
