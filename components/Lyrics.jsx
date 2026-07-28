"use client";

import { ArrowLeft, Share2, Copy, Check, X } from "lucide-react";
import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { extractYouTubeId } from "@/lib/youtube";

const Lyrics = ({ song }) => {
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' }
  const videoId = useMemo(() => extractYouTubeId(song.youtubeUrl), [song.youtubeUrl]);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  /**
   * Build the share message from song data.
   */
  const buildShareMessage = useCallback(() => {
    const lyricsSnippet = song.lyrics
      ? song.lyrics.substring(0, 120).trim() + "..."
      : "";

    return (
      `🎵 ${song.title}\n\n` +
      `${lyricsSnippet}\n\n` +
      `Read full lyrics here 👇\n` +
      `${window.location.href}`
    );
  }, [song]);

  /**
   * Share: use native Web Share API on mobile, clipboard fallback on desktop.
   */
  const handleShare = useCallback(async () => {
    const shareText = buildShareMessage();

    try {
      if (navigator.share) {
        await navigator.share({
          title: song.title,
          text: shareText,
          url: window.location.href,
        });
        // Don't show toast on success — the OS share sheet handles confirmation
      } else {
        // Desktop fallback: copy share message to clipboard
        await navigator.clipboard.writeText(shareText);
        showToast("Share link copied to clipboard!");
      }
    } catch (err) {
      // User cancelled the share sheet — not an error
      if (err.name === "AbortError") return;
      console.error("Share failed:", err);
      showToast("Could not share. Please try again.", "error");
    }
  }, [song, buildShareMessage, showToast]);

  /**
   * Copy full lyrics text to clipboard.
   */
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(song.lyrics || "");
      showToast("Lyrics copied to clipboard!");
    } catch (err) {
      console.error("Copy failed:", err);
      showToast("Could not copy lyrics. Please try again.", "error");
    }
  }, [song, showToast]);

  return (
    <div className="max-w-6xl mx-auto animate-fadeInScale px-4">
      <Link
        href="/"
        className="text-[#5D1E1E] font-serif font-bold flex items-center gap-2 mb-10 hover:text-[#C07A2B] transition-colors inline-flex"
      >
        <ArrowLeft size={24} />
        <span>Back to Collection</span>
      </Link>

      <div className="bg-white/90 backdrop-blur-md rounded-[3rem] p-6 md:p-16 border border-red-900/5 shadow-2xl shadow-red-900/10 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-100/30 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-red-100/20 blur-3xl rounded-full translate-y-1/2 -translate-x-1/2"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row gap-12">
          {/* Side Artwork Placeholder */}
          <div className="shrink-0 w-full md:w-80 h-[400px] rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src={song.image || "https://images.unsplash.com/photo-1544923246-77307dd654ca?q=80&w=600&auto=format&fit=crop"} 
                alt={song.title} 
                className="w-full h-full object-cover"
              />
          </div>

          <div className="flex-grow">
            <h2 className="text-[#5D1E1E] font-serif font-black text-5xl md:text-7xl mb-4 leading-tight">
              {song.title}
            </h2>
            {song.artist && (
              <p className="text-[#C07A2B] font-serif text-xl mb-4 font-medium">
                {song.artist}
              </p>
            )}
            <div className="h-1 w-24 bg-amber-500 rounded-full mb-10"></div>
            
            <div className="flex flex-wrap gap-4 mb-12">
              <button
                id="copy-lyrics-btn"
                onClick={handleCopy}
                className="bg-red-900 text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-red-900/20 hover:bg-red-800 active:scale-95 transition-all flex items-center gap-3"
              >
                <Copy size={20} />
                Copy Lyrics
              </button>

              <button
                id="share-lyrics-btn"
                onClick={handleShare}
                className="bg-[#C07A2B] text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-amber-700/20 hover:bg-amber-700 active:scale-95 transition-all flex items-center gap-3"
              >
                <Share2 size={20} />
                Share
              </button>
            </div>

            {/* YouTube Embed */}
            {videoId && (
              <div className="mb-12">
                <h3 className="text-[#5D1E1E] font-serif font-bold text-xl md:text-2xl mb-5 flex items-center gap-3">
                  <span>🎧</span> Listen while reading lyrics
                </h3>
                <div className="rounded-2xl overflow-hidden shadow-lg border border-red-900/5">
                  <iframe
                    width="100%"
                    height="220"
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title="YouTube player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="block"
                  />
                </div>
              </div>
            )}

            <div className="bg-[#FDF8F1] border border-red-900/5 rounded-[2rem] p-6 md:p-12 shadow-inner">
               <pre className="whitespace-pre-wrap font-serif text-xl md:text-2xl leading-relaxed text-[#2D1A1A]">
                  {song.lyrics}
               </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[200] animate-slideIn"
        >
          <div
            className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-md font-bold text-sm md:text-base ${
              toast.type === "error"
                ? "bg-red-50/95 border-red-200 text-red-900"
                : "bg-green-50/95 border-green-200 text-green-900"
            }`}
          >
            {toast.type === "error" ? (
              <X size={18} className="shrink-0" />
            ) : (
              <Check size={18} className="shrink-0" />
            )}
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
};
export default Lyrics;
