"use client";

import { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Lyrics from "@/components/Lyrics";
import Footer from "@/components/Footer";

export default function Home() {
  const [search, setSearch] = useState("");
  const [songs, setSongs] = useState([]);
  const [selectedSong, setSelectedSong] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch songs from API with search query
  const fetchSongs = useCallback(async (query: string) => {
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSongs(data.songs || []);
    } catch (err) {
      console.error("Failed to fetch songs:", err);
      setSongs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      fetchSongs(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search, fetchSongs]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F2EBE0]">
      {/* Translucent background image covering entire page */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: "url('/home-bg.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 0.25,
        }}
      />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar search={search} setSearch={setSearch} />
        <main className="flex-grow">
          <Hero songs={songs} search={search} loading={loading} />
        </main>
        <Footer />
      </div>
    </div>
  );
}