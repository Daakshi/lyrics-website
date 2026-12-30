import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vibe with Krishna | Sacred Bhajan Lyrics & Meanings",
    template: "%s | Vibe with Krishna"
  },
  description: "A gentle collection of Krishna bhajans, sacred lyrics, and timeless stories to bring devotion closer to home. Find your stillness in every verse.",
  keywords: ["krishna", "bhajan", "lyrics", "devotion", "iskcon", "kirtan", "spirituality", "sacred songs"],
  openGraph: {
    title: "Vibe with Krishna | Sacred Bhajan Lyrics",
    description: "A gentle collection of Krishna bhajans, sacred lyrics, and timeless stories to bring devotion closer to home.",
    url: "/",
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vibe with Krishna | Sacred Bhajan Lyrics",
    description: "Find your stillness in every verse. Explore sacred bhajan lyrics and meanings.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col" style={{ background: 'var(--bg)' }}>{children}</body>
    </html>
  );
}
