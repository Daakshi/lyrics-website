import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Home from "@/components/Home";
import JsonLd from "@/components/JsonLd";
import { getSongsPage, parsePage, PAGE_SIZE } from "@/lib/songs";
import { collectionPath, SITE_NAME, SITE_URL } from "@/lib/site";

type Props = {
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = parsePage((await searchParams).page);
  const canonical = collectionPath(page);
  if (page === 1) return { alternates: { canonical } };

  // The layout's title template doesn't apply to a page in the same segment
  return {
    title: `Krishna Bhajan Lyrics – Page ${page} | ${SITE_NAME}`,
    description: `Page ${page} of our collection of Krishna bhajans, with sacred lyrics to read and sing along.`,
    alternates: { canonical },
  };
}

export default async function HomePage({ searchParams }: Props) {
  const page = parsePage((await searchParams).page);
  const initial = await getSongsPage(page);

  if (page > initial.totalPages) notFound();

  return (
    <>
      {page === 1 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                url: SITE_URL,
                name: SITE_NAME,
                publisher: { "@id": `${SITE_URL}/#organization` },
              },
              {
                "@type": "Organization",
                "@id": `${SITE_URL}/#organization`,
                url: SITE_URL,
                name: SITE_NAME,
                sameAs: ["https://youtube.com/@vibewithkrishna-z4z"],
              },
            ],
          }}
        />
      )}
      <Home key={page} initial={initial} pageSize={PAGE_SIZE} />
    </>
  );
}
