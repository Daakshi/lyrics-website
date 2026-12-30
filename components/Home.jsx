"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";

async function fetchPage(query, page, signal) {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("q", query);
  const res = await fetch(`/api/search?${params}`, { signal });
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
  return res.json();
}

/** Adds a page to a list. Songs added meanwhile shift the pages, so skip repeats. */
function appendPage(list, data) {
  const seen = new Set(list.songs.map((song) => song.id));
  return {
    ...list,
    songs: [...list.songs, ...data.songs.filter((song) => !seen.has(song.id))],
    page: data.page,
    totalPages: data.totalPages,
    failed: false,
  };
}

// What was loaded by scrolling, so that going back from a song finds the list
// (and with it the scroll position) as it was left. Only written in the browser.
let remembered = null;

export default function Home({ initial, pageSize }) {
  const [search, setSearch] = useState("");
  const [collection, setCollection] = useState(() =>
    remembered?.initial === initial ? remembered.collection : { ...initial, failed: false }
  );
  const [results, setResults] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const moreRequest = useRef(null);

  const query = search.trim();
  const loading = query !== "" && results?.query !== query;
  const list = query ? results : collection;
  const setList = query ? setResults : setCollection;

  useEffect(() => {
    remembered = { initial, collection };
  }, [initial, collection]);

  // Debounced search
  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const data = await fetchPage(query, 1, controller.signal);
        setResults({ ...data, query, failed: false });
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Failed to search songs:", err);
        // Page 0 of 1: trying again loads the first page
        setResults({ query, songs: [], page: 0, totalPages: 1, failed: true });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  // A page still loading for the previous search must not end up in this one
  useEffect(() => () => {
    moreRequest.current?.abort();
    moreRequest.current = null;
    setLoadingMore(false);
  }, [query]);

  const nextPage = !loading && list.page < list.totalPages ? list.page + 1 : null;

  const loadMore = useCallback(async () => {
    if (!nextPage || moreRequest.current) return;
    const controller = new AbortController();
    moreRequest.current = controller;
    setLoadingMore(true);
    try {
      const data = await fetchPage(query, nextPage, controller.signal);
      if (controller.signal.aborted) return;
      setList((current) => appendPage(current, data));
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error("Failed to load more songs:", err);
      setList((current) => ({ ...current, failed: true }));
    } finally {
      if (moreRequest.current === controller) {
        moreRequest.current = null;
        setLoadingMore(false);
      }
    }
  }, [query, nextPage, setList]);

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
        <Navbar search={search} setSearch={setSearch} />
        <main className="flex-grow">
          <Hero
            songs={loading ? [] : list.songs}
            search={query}
            loading={loading}
            firstIndex={query ? 0 : (initial.page - 1) * pageSize}
            page={loading ? 1 : list.page}
            totalPages={loading ? 1 : list.totalPages}
            loadingMore={loadingMore}
            failed={!loading && list.failed}
            onLoadMore={loadMore}
          />
        </main>
        {/* Not a scroll anchor: songs loaded above it should appear in view,
            instead of being pushed out of it and setting off the next load */}
        <div style={{ overflowAnchor: "none" }}>
          <Footer />
        </div>
      </div>
    </div>
  );
}
