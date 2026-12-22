"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function SearchForm() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  return (
    <form
      id="searchForm"
      role="search"
      className="flex min-w-0 flex-1 items-center gap-2 md:max-w-[420px]"
      onSubmit={event => {
        event.preventDefault();
        const text = query.trim();
        router.push(text ? `/anime?q=${encodeURIComponent(text)}` : "/anime");
      }}
    >
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-dim" aria-hidden="true" />
        <input
          id="searchInput"
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Cari judul anime..."
          maxLength={100}
          autoComplete="off"
          aria-label="Cari anime"
          className="input !h-10 !pl-10"
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl border-0 bg-gradient-to-b from-[#f8a2a6] to-accent px-4 text-sm font-bold text-accentInk shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_2px_0_#9c3f44] transition-transform duration-150 hover:-translate-y-px active:translate-y-px"
      >
        Cari
      </button>
    </form>
  );
}
