"use client";

import { ArrowLeft, Share2, Copy, Check, X, Headphones } from "lucide-react";
import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { extractYouTubeId } from "@/lib/youtube";
import { scriptLang, songPath } from "@/lib/site";

const Lyrics = ({ song }) => {
  const [toast, setToast] = useState(null);
  const videoId = useMemo(() => extractYouTubeId(song.youtubeUrl), [song.youtubeUrl]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  const buildShareMessage = useCallback(() => {
    const lyricsSnippet = song.lyrics
      ? song.lyrics.substring(0, 120).trim() + "..."
      : "";

    return (
      `🎵 ${song.title}\n\n` +
      `${lyricsSnippet}\n\n` +
      `Read full lyrics here 👇\n` +
      `${window.location.origin}${songPath(song)}`
    );
  }, [song]);

  const handleShare = useCallback(async () => {
    const shareText = buildShareMessage();
    try {
      if (navigator.share) {
        await navigator.share({
          title: song.title,
          text: shareText, // has the link in it; a url as well would show it twice
        });
      } else {
        await navigator.clipboard.writeText(shareText);
        showToast("Share link copied to clipboard!");
      }
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error("Share failed:", err);
      showToast("Could not share. Please try again.", "error");
    }
  }, [song, buildShareMessage, showToast]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(song.lyrics || "");
      showToast("Lyrics copied to clipboard!");
    } catch (err) {
      console.error("Copy failed:", err);
      showToast("Could not copy lyrics. Please try again.", "error");
    }
  }, [song, showToast]);

  const containerStyle = { maxWidth: '860px', width: '100%', marginLeft: 'auto', marginRight: 'auto' };

  return (
    <main
      className="w-full min-h-screen bg-[#F2EBE0]"
      style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}
    >
      <div style={containerStyle} className="px-6 sm:px-10 animate-fadeInUp">

        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-sans font-semibold text-[#6B1A1A] hover:text-[#C07A2B] transition-colors"
          style={{ fontSize: '0.8rem', marginBottom: '2rem', display: 'inline-flex' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Collection</span>
        </Link>

        {/* ── Hero: Image + Title Side by Side ── */}
        <div
          style={{
            display: 'flex',
            gap: '2rem',
            alignItems: 'flex-start',
            marginBottom: '2rem',
          }}
        >
          {/* Song Artwork */}
          <div
            style={{
              width: '200px',
              height: '240px',
              borderRadius: '1rem',
              overflow: 'hidden',
              flexShrink: 0,
              background: 'rgba(107,26,26,0.05)',
              boxShadow: '0 8px 30px rgba(107,26,26,0.12)',
            }}
          >
            <img
              src={song.image || "/song-placeholder.svg"}
              alt={song.title}
              width={200}
              height={240}
              fetchPriority="high"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>

          {/* Title + Buttons */}
          <div style={{ flex: 1, minWidth: 0, paddingTop: '0.5rem' }}>
            <h1
              lang={scriptLang(song.title)}
              className="font-serif font-bold text-[#4A1010]"
              style={{
                fontSize: 'clamp(1.5rem, 4vw, 2.75rem)',
                lineHeight: '1.2',
                marginBottom: '0.75rem',
              }}
            >
              {song.title}
            </h1>

            {song.artist && (
              <p
                className="font-sans font-medium text-[#C07A2B]"
                style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}
              >
                {song.artist}
              </p>
            )}

            {/* Golden Divider */}
            <div
              style={{
                width: '3.5rem',
                height: '3px',
                background: '#C07A2B',
                borderRadius: '999px',
                marginBottom: '1.5rem',
              }}
            />

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                id="copy-lyrics-btn"
                onClick={handleCopy}
                className="cursor-pointer transition-colors"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: '#6B1A1A',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.65rem 1.4rem',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  fontFamily: 'inherit',
                }}
              >
                <Copy size={15} />
                Copy Lyrics
              </button>

              <button
                id="share-lyrics-btn"
                onClick={handleShare}
                className="cursor-pointer transition-colors"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: '#C07A2B',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.65rem 1.4rem',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  fontFamily: 'inherit',
                }}
              >
                <Share2 size={15} />
                Share
              </button>
            </div>
          </div>
        </div>

        {/* ── YouTube Player Section ── */}
        {videoId && (
          <div style={{ marginBottom: '2rem' }}>
            <h2
              className="font-serif font-bold text-[#4A1010]"
              style={{
                fontSize: '1.1rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1rem',
              }}
            >
              <Headphones size={20} style={{ color: '#6B1A1A' }} />
              Listen while reading lyrics
            </h2>
            <div
              style={{
                borderRadius: '1rem',
                overflow: 'hidden',
                border: '1px solid rgba(107,26,26,0.1)',
                boxShadow: '0 4px 16px rgba(107,26,26,0.06)',
                maxWidth: '100%',
              }}
            >
              <iframe
                width="100%"
                height="240"
                src={`https://www.youtube.com/embed/${videoId}`}
                title={`${song.title} – YouTube video`}
                loading="lazy"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ display: 'block' }}
              />
            </div>
          </div>
        )}

        {/* ── Lyrics Card ── */}
        <div
          style={{
            background: '#FDFBF7',
            border: '1px solid rgba(107,26,26,0.08)',
            borderLeft: '4px solid #C07A2B',
            borderRadius: '1rem',
            padding: '2.5rem 2rem',
            boxShadow: '0 2px 12px rgba(107,26,26,0.04)',
          }}
        >
          <pre
            lang={scriptLang(song.lyrics)}
            className="font-serif text-[#2A1010]"
            style={{
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              fontSize: 'clamp(1rem, 2vw, 1.35rem)',
              lineHeight: '2',
              margin: 0,
              fontWeight: '400',
            }}
          >
            {song.lyrics}
          </pre>
        </div>

      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] animate-slideIn">
          <div
            className="flex items-center gap-3 rounded-full shadow-xl border backdrop-blur-md font-sans font-semibold"
            style={{
              padding: '0.75rem 1.5rem',
              fontSize: '0.8rem',
              background: toast.type === "error" ? 'rgba(254,242,242,0.95)' : 'rgba(236,253,245,0.95)',
              borderColor: toast.type === "error" ? '#fecaca' : '#a7f3d0',
              color: toast.type === "error" ? '#7f1d1d' : '#064e3b',
            }}
          >
            {toast.type === "error" ? <X size={16} /> : <Check size={16} />}
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </main>
  );
};

export default Lyrics;
