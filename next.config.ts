import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Tell Next.js NOT to try to bundle these packages during static analysis.
  // Prisma, Neon adapter and ws are Node.js-only runtime packages.
  serverExternalPackages: [
    "@prisma/client",
    "@prisma/adapter-neon",
    "@neondatabase/serverless",
    "ws",
    "@indic-transliteration/sanscript",
  ],
};

export default nextConfig;
