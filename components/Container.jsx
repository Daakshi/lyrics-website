"use client";

import { Pencil, Trash2, X, AlertTriangle } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import EditSong from "./EditSong";
import Link from "next/link";
import Pagination from "./Pagination";
import { scriptLang, songPath } from "@/lib/site";

export default function Container({
  songs = [],
  search = "",
  loading = false,
  firstIndex = 0,
  page = 1,
  totalPages = 1,
  loadingMore = false,
  failed = false,
  onLoadMore,
}) {
  const sentinelRef = useRef(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingSong, setEditingSong] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // Custom Delete Confirmation Modal State
  const [deletingSong, setDeletingSong] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const admin = localStorage.getItem("admin");
    if (admin === "true") setIsAdmin(true);
  }, []);

  // Load the next page shortly before the end of the list scrolls into view.
  // The end also counts when it is above the view, after a jump to the footer.
  // Observing anew after each page reports again if the end is still in view.
  const autoLoad = !loading && !failed && page < totalPages;
  useEffect(() => {
    if (!autoLoad || !sentinelRef.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) onLoadMore(); },
      { rootMargin: "100000px 0px 400px 0px" }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [autoLoad, onLoadMore]);

  // The list only holds what the cards show; the form needs the lyrics too
  const openEdit = async (song) => {
    try {
      const res = await fetch(`/api/songs/${encodeURIComponent(song.slug)}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      setEditingSong(data.song);
      setShowEditModal(true);
    } catch (err) {
      console.error("Failed to load song:", err);
      alert("Could not load this bhajan. Please try again.");
    }
  };

  const confirmDelete = () => {
    if (!deletingSong) return;
    setIsDeleting(true);
    fetch(`/api/songs/${deletingSong.slug}`, { method: "DELETE" })
      .then((res) => res.json())
      .then(() => {
        setDeletingSong(null);
        setIsDeleting(false);
        window.location.reload();
      })
      .catch((err) => {
        console.error(err);
        setIsDeleting(false);
      });
  };

  return (
    <div className="w-full">
      {/* Section Header */}
      <div style={{ marginBottom: '2.5rem' }}>
        {!search && (
          <div className="flex items-center" style={{ gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span style={{ width: '2rem', height: '1.5px', background: '#C07A2B' }} />
            <span
              className="font-sans uppercase font-semibold text-[#C07A2B]"
              style={{ fontSize: '11px', letterSpacing: '0.22em' }}
            >
              CURATED FOR YOUR QUIET MOMENTS
            </span>
          </div>
        )}
        <h2
          className="font-serif font-bold text-[#4A1010]"
          style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', lineHeight: '1.2' }}
        >
          {search ? (
            <>
              Search Results for <span className="italic text-[#C07A2B]">&ldquo;{search}&rdquo;</span>
            </>
          ) : (
            <>
              Bhajan <span className="italic font-normal text-[#C07A2B]">lyrics</span>
            </>
          )}
        </h2>
      </div>

      {/* Loading State */}
      {loading || !Array.isArray(songs) ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2"
          style={{ gap: '1.5rem' }}
        >
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="animate-pulse flex items-center"
              style={{
                background: '#EDE4D8',
                borderRadius: '1.25rem',
                padding: '1.25rem',
                gap: '1.25rem',
                border: '1px solid rgba(107,26,26,0.06)',
              }}
            >
              <div style={{ width: '100px', height: '100px', borderRadius: '0.75rem', background: 'rgba(107,26,26,0.08)', flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                <div style={{ width: '40px', height: '16px', borderRadius: '999px', background: 'rgba(107,26,26,0.08)', marginBottom: '0.75rem' }} />
                <div style={{ width: '80%', height: '20px', borderRadius: '999px', background: 'rgba(107,26,26,0.08)', marginBottom: '0.5rem' }} />
                <div style={{ width: '50%', height: '14px', borderRadius: '999px', background: 'rgba(107,26,26,0.05)' }} />
              </div>
            </div>
          ))}
        </div>
      ) : songs.length === 0 && !failed ? (
        /* Empty State */
        <div
          style={{
            background: 'rgba(237,228,216,0.6)',
            border: '1px solid rgba(107,26,26,0.1)',
            borderRadius: '2rem',
            padding: '4rem 2rem',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🪔</div>
          <h3 className="font-serif font-bold text-[#4A1010]" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>
            No Bhajans Found
          </h3>
          <p className="font-sans text-[#6B5D5D]" style={{ fontSize: '0.875rem' }}>
            {search
              ? <>We couldn&apos;t find any bhajans matching &ldquo;{search}&rdquo;.</>
              : "New bhajans are on their way."}
          </p>
        </div>
      ) : (
        /* 2-Column Grid of Horizontal Cards */
        <div
          className="grid grid-cols-1 md:grid-cols-2"
          style={{ gap: '1.5rem' }}
        >
          {songs.map((song, index) => (
            <SongCard
              key={song.slug ?? index}
              song={song}
              index={firstIndex + index}
              isAdmin={isAdmin}
              onEdit={() => openEdit(song)}
              onDelete={() => setDeletingSong(song)}
            />
          ))}
        </div>
      )}

      {/* Auto-load status */}
      <div ref={sentinelRef} role="status" className="font-sans text-sm text-[#6B5D5D] text-center" style={{ overflowAnchor: 'none' }}>
        {loadingMore && <p style={{ paddingTop: '2rem' }}>Loading more bhajans…</p>}
      </div>
      {failed && !loadingMore && (
        <div className="font-sans text-sm text-[#6B5D5D] text-center" style={{ paddingTop: '2rem' }}>
          <p style={{ marginBottom: '1rem' }}>Could not load the bhajans.</p>
          <button
            onClick={onLoadMore}
            className="bg-[#6B1A1A] hover:bg-[#4A1010] text-white font-medium rounded-full transition-colors cursor-pointer"
            style={{ padding: '0.65rem 1.6rem' }}
          >
            Try again
          </button>
        </div>
      )}

      {/* Searches have no address of their own to link to */}
      {!search && <Pagination page={page} totalPages={totalPages} />}

      {/* Edit Modal */}
      {showEditModal && editingSong && (
        <EditSong song={editingSong} close={() => { setShowEditModal(false); setEditingSong(null); }} />
      )}

      {/* Custom Delete Confirmation Modal */}
      {deletingSong && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-[110] p-4 backdrop-blur-sm animate-fadeIn">
          <div
            className="relative overflow-hidden animate-fadeInScale"
            style={{
              background: '#FDFBF7',
              border: '1px solid rgba(107,26,26,0.08)',
              borderRadius: '2rem',
              width: '100%',
              maxWidth: '440px',
              padding: '2.25rem',
              boxShadow: '0 25px 60px rgba(0,0,0,0.18)',
              textAlign: 'center',
            }}
          >
            {/* Warning Icon */}
            <div
              style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'rgba(107,26,26,0.08)',
                color: '#6B1A1A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.25rem auto',
              }}
            >
              <AlertTriangle size={28} />
            </div>

            {/* Title */}
            <h3
              className="font-serif font-bold text-[#4A1010]"
              style={{ fontSize: '1.75rem', marginBottom: '0.75rem', lineHeight: '1.2' }}
            >
              Delete Bhajan?
            </h3>

            {/* Subtext */}
            <p
              className="font-sans text-[#6B5D5D]"
              style={{ fontSize: '0.9rem', lineHeight: '1.5', marginBottom: '1.75rem' }}
            >
              Are you sure you want to delete <span className="font-semibold text-[#4A1010]">&ldquo;{deletingSong.title}&rdquo;</span>? This action cannot be undone.
            </p>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.85rem' }}>
              <button
                onClick={confirmDelete}
                disabled={isDeleting}
                className="cursor-pointer font-sans transition-colors"
                style={{
                  flex: 1,
                  background: '#6B1A1A',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.85rem 1.25rem',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                  boxShadow: '0 4px 12px rgba(107,26,26,0.2)',
                  opacity: isDeleting ? 0.7 : 1,
                }}
                onMouseEnter={(e) => !isDeleting && (e.currentTarget.style.background = '#4A1010')}
                onMouseLeave={(e) => !isDeleting && (e.currentTarget.style.background = '#6B1A1A')}
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>

              <button
                onClick={() => setDeletingSong(null)}
                disabled={isDeleting}
                className="cursor-pointer font-sans transition-colors"
                style={{
                  flex: 1,
                  background: '#EAE0D0',
                  color: '#4A1010',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.85rem 1.25rem',
                  fontSize: '0.95rem',
                  fontWeight: '600',
                }}
                onMouseEnter={(e) => !isDeleting && (e.currentTarget.style.background = '#DFD2BE')}
                onMouseLeave={(e) => !isDeleting && (e.currentTarget.style.background = '#EAE0D0')}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SongCard({ song, index, isAdmin, onEdit, onDelete }) {
  return (
    <div
      className="group relative cursor-pointer transition-all duration-300"
      style={{
        background: '#EDE4D8',
        border: '1px solid rgba(107,26,26,0.06)',
        borderRadius: '1.25rem',
        padding: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1.25rem',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = '#FFFFFF';
        e.currentTarget.style.boxShadow = '0 8px 30px rgba(107,26,26,0.08)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = '#EDE4D8';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Card Image */}
      <div
        style={{
          width: '100px',
          height: '100px',
          borderRadius: '0.75rem',
          overflow: 'hidden',
          flexShrink: 0,
          background: 'rgba(107,26,26,0.05)',
        }}
      >
        <img
          src={song.image || "/song-placeholder.svg"}
          alt={song.title}
          width={100}
          height={100}
          loading="lazy"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.5s ease',
          }}
          className="group-hover:scale-110"
        />
      </div>

      {/* Card Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* Index Number */}
        <span
          className="font-serif font-bold text-[#C07A2B]"
          style={{ fontSize: '1.1rem', display: 'block', marginBottom: '0.25rem' }}
        >
          {(index + 1).toString().padStart(2, '0')}
        </span>

        {/* Song Title */}
        <h3
          className="font-serif font-bold text-[#4A1010] group-hover:text-[#6B1A1A] transition-colors"
          style={{
            fontSize: 'clamp(0.95rem, 1.5vw, 1.15rem)',
            lineHeight: '1.35',
            marginBottom: '0.5rem',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {/* Stretched over the whole card */}
          <Link href={songPath(song.slug)} lang={scriptLang(song.title)} className="after:absolute after:inset-0 after:content-['']">
            {song.title}
          </Link>
        </h3>

        {/* View Link */}
        <div className="flex items-center justify-between">
          <span
            className="font-sans font-semibold text-[#C07A2B]"
            style={{ fontSize: '0.75rem', letterSpacing: '0.02em' }}
          >
            View Meaning & Lyrics{' '}
            <span className="inline-block transition-transform group-hover:translate-x-1" style={{ marginLeft: '0.25rem' }}>→</span>
          </span>

          {/* Admin Controls */}
          {isAdmin && (
            <div className="flex relative z-10" style={{ gap: '0.25rem' }}>
              <button
                onClick={onEdit}
                className="rounded-full text-[#6B1A1A] hover:bg-[#6B1A1A] hover:text-white transition-colors"
                style={{ padding: '0.375rem' }}
                title="Edit"
              >
                <Pencil size={12} />
              </button>
              <button
                onClick={onDelete}
                className="rounded-full text-[#6B1A1A] hover:bg-red-600 hover:text-white transition-colors"
                style={{ padding: '0.375rem' }}
                title="Delete"
              >
                <Trash2 size={12} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
