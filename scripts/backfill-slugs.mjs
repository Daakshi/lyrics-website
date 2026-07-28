/**
 * Backfill slugs for all existing Song records that are missing a slug.
 *
 * Usage:
 *   node scripts/backfill-slugs.mjs
 *
 * Requires DATABASE_URL to be set in .env (loaded via dotenv).
 */

import "dotenv/config";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import slugify from "slugify";

// Dynamic import for Prisma client from the custom output path
const { PrismaClient } = await import("../app/generated/prisma/index.js");

neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

function createSlug(title) {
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
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{M}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return fallback;
}

async function backfillSlugs() {
  console.log("🔄 Starting slug backfill...\n");

  // Fetch all songs (including ones that may already have a slug)
  const songs = await prisma.song.findMany({
    select: { id: true, title: true, slug: true },
    orderBy: { createdAt: "asc" },
  });

  console.log(`Found ${songs.length} song(s) in the database.\n`);

  // Track used slugs to handle duplicates within this batch
  const usedSlugs = new Set();

  // Pre-load existing slugs
  for (const song of songs) {
    if (song.slug) {
      usedSlugs.add(song.slug);
    }
  }

  let updated = 0;
  let skipped = 0;

  for (const song of songs) {
    // Skip songs that already have a slug
    if (song.slug) {
      console.log(`  ⏭  "${song.title}" — already has slug: ${song.slug}`);
      skipped++;
      continue;
    }

    const baseSlug = createSlug(song.title) || `song-${song.id}`;
    let candidate = baseSlug;
    let counter = 1;

    while (usedSlugs.has(candidate)) {
      counter++;
      candidate = `${baseSlug}-${counter}`;
    }

    usedSlugs.add(candidate);

    await prisma.song.update({
      where: { id: song.id },
      data: { slug: candidate },
    });

    console.log(`  ✅ "${song.title}" → ${candidate}`);
    updated++;
  }

  console.log(`\n🎉 Done! Updated: ${updated}, Skipped: ${skipped}`);
}

backfillSlugs()
  .catch((err) => {
    console.error("❌ Error during backfill:", err);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
