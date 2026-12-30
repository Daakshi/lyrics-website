import type { Metadata } from "next";
import { cache } from "react";
import { findSongByAddress } from "@/lib/songs";
import Navbar from "@/components/Navbar";
import Lyrics from "@/components/Lyrics";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { scriptLang, SITE_NAME, SITE_URL, songPath, truncate } from "@/lib/site";
import { notFound, permanentRedirect } from "next/navigation";

type Props = {
  params: Promise<{ slug: string }>;
};

// Shared by the metadata and the page, so a request queries the song once
const getSong = cache((slug: string) => findSongByAddress(slug));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const song = await getSong(decodeURIComponent(rawSlug));

  if (!song) {
    return { title: "Song Not Found" };
  }

  const title = /lyrics|लिरिक्स/i.test(song.title) ? song.title : `${song.title} Lyrics`;
  const description = truncate(
    `${title}${song.artist ? ` by ${song.artist}` : ""}. ${song.lyrics || "Read the full bhajan lyrics."}`,
    160
  );
  const url = songPath(song);
  const images = [song.image ? { url: song.image, alt: song.title } : "/opengraph-image"];

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "article",
      modifiedTime: song.updatedAt.toISOString(),
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function SongPage({ params }: Props) {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);
  const song = await getSong(slug);

  if (!song) {
    notFound();
  }

  // Addresses with the Hindi slug were shared before there were Latin ones
  const path = songPath(song);
  if (path !== `/song/${encodeURIComponent(slug)}`) {
    permanentRedirect(path);
  }

  const url = SITE_URL + path;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "MusicComposition",
              "@id": `${url}#song`,
              url,
              name: song.title,
              image: song.image ? new URL(song.image, SITE_URL).href : undefined,
              inLanguage: scriptLang(song.lyrics),
              dateModified: song.updatedAt.toISOString(),
              lyrics: song.lyrics ? { "@type": "CreativeWork", text: song.lyrics } : undefined,
              recordedAs: song.artist
                ? {
                    "@type": "MusicRecording",
                    name: song.title,
                    byArtist: { "@type": "MusicGroup", name: song.artist },
                  }
                : undefined,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Bhajan Lyrics", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: song.title, item: url },
              ],
            },
          ],
        }}
      />
      <Navbar search="" setSearch={null} />
      <Lyrics song={song} />
      <Footer />
    </>
  );
}
