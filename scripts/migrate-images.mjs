/**
 * One-time migration script to convert base64 data-URL images stored in
 * PostgreSQL to Cloudinary secure URLs.
 *
 * Usage:
 *   node scripts/migrate-images.mjs
 *
 * Requires DATABASE_URL, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, 
 * and CLOUDINARY_API_SECRET to be set in .env.
 */

import "dotenv/config";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import { uploadImage } from "../lib/cloudinary.js";

// Dynamic import for Prisma client from the custom output path
const { PrismaClient } = await import("../app/generated/prisma/index.js");

neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function migrateImages() {
  console.log("🔄 Starting cover image migration to Cloudinary...\n");

  // Fetch all songs
  const songs = await prisma.song.findMany({
    select: { id: true, title: true, slug: true, image: true },
    orderBy: { createdAt: "asc" },
  });

  console.log(`Found ${songs.length} song(s) in the database.\n`);

  let migrated = 0;
  let skipped = 0;
  let failed = 0;
  const errors = [];

  for (const song of songs) {
    const imageUrl = song.image;

    // Check if image is missing
    if (!imageUrl) {
      console.log(`  ⏭  "${song.title}" — no image (skipped)`);
      skipped++;
      continue;
    }

    // Skip if already a remote URL
    if (imageUrl.startsWith("http")) {
      console.log(`  ⏭  "${song.title}" — image is already a remote URL (skipped)`);
      skipped++;
      continue;
    }

    // Skip if it doesn't look like a Base64 data-URL
    if (!imageUrl.startsWith("data:image")) {
      console.log(`  ⏭  "${song.title}" — image is not a Base64 data-URL (skipped)`);
      skipped++;
      continue;
    }

    try {
      console.log(`  ⏳ Migrating "${song.title}"...`);

      // Extract the base64 payload and mime-type
      // Format: data:image/png;base64,iVBORw0KGgoAAAANS...
      const match = imageUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        throw new Error("Invalid base64 data-URL format");
      }

      const base64Data = match[2];
      const buffer = Buffer.from(base64Data, "base64");

      // Upload to Cloudinary using existing uploadImage helper under the "songs" folder
      const result = await uploadImage(buffer, "songs");
      const cloudinaryUrl = result.secure_url;

      // Update the song's image field in the DB
      await prisma.song.update({
        where: { id: song.id },
        data: { image: cloudinaryUrl },
      });

      console.log(`  ✅ "${song.title}" migrated successfully -> ${cloudinaryUrl}`);
      migrated++;
    } catch (err) {
      console.error(`  ❌ Failed to migrate "${song.title}":`, err.message || err);
      failed++;
      errors.push({ title: song.title, slug: song.slug, error: err.message || err });
    }
  }

  console.log("\n========================================");
  console.log("🏁 Migration Finished Summary:");
  console.log(`  Total processed: ${songs.length}`);
  console.log(`  Migrated to Cloudinary: ${migrated}`);
  console.log(`  Skipped: ${skipped}`);
  console.log(`  Failed: ${failed}`);
  console.log("========================================");

  if (errors.length > 0) {
    console.log("\n❌ Details of failures:");
    errors.forEach((e) => {
      console.log(`  - "${e.title}" (slug: ${e.slug}): ${e.error}`);
    });
  }
}

migrateImages()
  .catch((err) => {
    console.error("❌ Fatal error during migration:", err);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
