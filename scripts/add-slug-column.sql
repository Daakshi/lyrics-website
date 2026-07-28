-- Step 1: Add the slug column as nullable first
ALTER TABLE "Song" ADD COLUMN IF NOT EXISTS "slug" TEXT;

-- Step 2: Backfill slugs using a temporary approach (lowercase title, replace spaces)
-- This gives a basic slug; the backfill-slugs.mjs script will clean up properly.
UPDATE "Song"
SET "slug" = LOWER(REPLACE(REPLACE("title", ' ', '-'), '''', ''))
WHERE "slug" IS NULL;

-- Step 3: Handle any remaining NULL slugs (edge case)
UPDATE "Song"
SET "slug" = "id"
WHERE "slug" IS NULL OR "slug" = '';

-- Step 4: Make the column NOT NULL and UNIQUE
ALTER TABLE "Song" ALTER COLUMN "slug" SET NOT NULL;

-- Step 5: Create unique index
CREATE UNIQUE INDEX IF NOT EXISTS "Song_slug_key" ON "Song"("slug");
