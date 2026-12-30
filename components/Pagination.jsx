import Link from "next/link";
import { collectionPath } from "@/lib/site";

/** First, last and the pages around the current one; null marks a gap. */
function pageItems(current, total) {
  const pages = [];
  for (let p = 1; p <= total; p++) {
    if (p === 1 || p === total || Math.abs(p - current) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== null) pages.push(null);
  }
  return pages;
}

const base = "font-sans text-sm rounded-full flex items-center justify-center transition-colors";
const linkClass = `${base} text-[#6B1A1A] hover:bg-[#6B1A1A]/10`;
const size = { minWidth: "2.5rem", height: "2.5rem", padding: "0 0.75rem" };

/** Real links, so every page can be reached without JavaScript and by crawlers. */
export default function Pagination({ page, totalPages }) {
  if (totalPages <= 1) return null;
  const href = (p) => `${collectionPath(p)}#lyrics`;

  return (
    <nav
      aria-label="Bhajan pages"
      className="flex items-center justify-center flex-wrap"
      style={{ gap: "0.35rem", marginTop: "2.5rem", overflowAnchor: "none" }}
    >
      {page > 1 && (
        <Link href={href(page - 1)} className={linkClass} style={size}>← Previous</Link>
      )}
      {pageItems(page, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className="text-[#6B5D5D]">…</span>
        ) : p === page ? (
          <span key={p} aria-current="page" className={`${base} bg-[#6B1A1A] text-white font-semibold`} style={size}>
            {p}
          </span>
        ) : (
          <Link key={p} href={href(p)} aria-label={`Page ${p}`} className={linkClass} style={size}>{p}</Link>
        )
      )}
      {page < totalPages && (
        <Link href={href(page + 1)} className={linkClass} style={size}>Next →</Link>
      )}
    </nav>
  );
}
