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
const linkClass = `${base} cursor-pointer text-[#6B1A1A] hover:bg-[#6B1A1A]/10`;
const size = { minWidth: "2.5rem", height: "2.5rem", padding: "0 0.75rem" };

/** A link to a page of the collection, or a button when `onSelect` is given. */
function PageLink({ page, onSelect, ...props }) {
  if (onSelect) {
    return <button type="button" onClick={() => onSelect(page)} className={linkClass} style={size} {...props} />;
  }
  return <Link href={`${collectionPath(page)}#lyrics`} className={linkClass} style={size} {...props} />;
}

/**
 * The collection gets real links, so every page can be reached without JavaScript
 * and by crawlers. Searches have no address to link to and pass `onSelect`.
 */
export default function Pagination({ page, totalPages, onSelect }) {
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Bhajan pages"
      className="flex items-center justify-center flex-wrap"
      style={{ gap: "0.35rem", marginTop: "2.5rem" }}
    >
      {page > 1 && (
        <PageLink page={page - 1} onSelect={onSelect}>← Previous</PageLink>
      )}
      {pageItems(page, totalPages).map((p, i) =>
        p === null ? (
          <span key={`gap-${i}`} className="text-[#6B5D5D]">…</span>
        ) : p === page ? (
          <span key={p} aria-current="page" className={`${base} bg-[#6B1A1A] text-white font-semibold`} style={size}>
            {p}
          </span>
        ) : (
          <PageLink key={p} page={p} onSelect={onSelect} aria-label={`Page ${p}`}>{p}</PageLink>
        )
      )}
      {page < totalPages && (
        <PageLink page={page + 1} onSelect={onSelect}>Next →</PageLink>
      )}
    </nav>
  );
}
