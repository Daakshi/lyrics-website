"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";

export default function Home({ initial, pageSize }) {
  const [search, setSearch] = useState("");
  const [searchPage, setSearchPage] = useState(1);
  const [results, setResults] = useState(null);
  const [attempt, setAttempt] = useState(0);

  const query = search.trim();
  const loading = query !== "" && (results?.query !== query || results.page !== searchPage);
  const list = query ? results : initial;

  const handleSearch = (text) => {
    setSearch(text);
    setSearchPage(1);
  };

  const showSearchPage = (page) => {
    setSearchPage(page);
    document.getElementById("lyrics")?.scrollIntoView();
  };

  const retry = () => {
    setResults(null);
    setAttempt(attempt + 1);
  };

  // Searches wait for a pause in typing
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams({ q: query, page: String(searchPage) });
        const res = await fetch(`/api/search?${params}`, { signal: controller.signal });
        if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
        setResults({ ...(await res.json()), query });
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Failed to search songs:", err);
        setResults({ query, songs: [], page: searchPage, totalPages: 1, failed: true });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchPage, attempt]);

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F2EBE0]">
      {/* Translucent background image covering entire page */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: "url('/home-bg.webp')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          opacity: 0.25,
        }}
      />
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar search={search} setSearch={handleSearch} />
        <main className="flex-grow">
          <Hero
            songs={loading ? [] : list.songs}
            search={query}
            loading={loading}
            firstIndex={loading ? 0 : (list.page - 1) * pageSize}
            page={loading ? 1 : list.page}
            totalPages={loading ? 1 : list.totalPages}
            failed={!loading && list.failed}
            onRetry={retry}
            onSelectPage={query ? showSearchPage : undefined}
          />
        </main>
        <Footer />
      </div>
    </div>
  );
}
