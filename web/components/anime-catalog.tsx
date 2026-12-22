"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AnimeCard } from "@/components/anime-card";
import { getJson, uniqueCount, type HomeResponse, type SearchResponse } from "@/lib/api";

const gridClass = "grid grid-cols-[repeat(auto-fill,minmax(124px,1fr))] gap-3.5 sm:grid-cols-[repeat(auto-fill,minmax(156px,1fr))] sm:gap-[18px]";

function Loading({ label }: { label: string }) {
  return (
    <p className="py-7 font-mono text-xs uppercase tracking-[0.06em] text-fog">
      {label}
      <span className="dot-pulse" />
    </p>
  );
}

export function AnimeCatalog({ query }: { query: string }) {
  const [home, setHome] = useState<HomeResponse | null>(null);
  const [search, setSearch] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setError(null);
    setSearch(null);
    if (query) {
      getJson<SearchResponse>("/api/search?q=" + encodeURIComponent(query))
        .then(data => {
          if (alive) setSearch(data);
        })
        .catch(err => {
          if (alive) setError(err instanceof Error ? err.message : String(err));
        });
    } else {
      if (home) return;
      getJson<HomeResponse>("/api/home")
        .then(data => {
          if (alive) setHome(data);
        })
        .catch(err => {
          if (alive) setError(err instanceof Error ? err.message : String(err));
        });
    }
    return () => {
      alive = false;
    };
  }, [query, home]);

  if (query) {
    return (
      <div className="section-shell" id="searchView">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">Hasil pencarian</span>
            <h1 className="mt-3 text-[clamp(26px,4vw,40px)] font-extrabold leading-none tracking-[-0.03em] text-bone">
              “{query}”
            </h1>
            {search ? <p className="mt-2 text-sm text-fog">{search.count} judul ditemukan.</p> : null}
          </div>
          <Link
            href="/anime"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-slate px-3.5 py-2 text-[13px] font-semibold text-fog no-underline transition-colors duration-200 hover:border-accent hover:text-bone"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Katalog
          </Link>
        </div>
        {error ? (
          <div className="rounded-2xl border border-dashed border-line bg-slate p-5 text-sm text-fog">
            Pencarian gagal: {error}
          </div>
        ) : !search ? (
          <Loading label={`Mencari “${query}”`} />
        ) : search.items.length ? (
          <div className={gridClass}>
            {search.items.map(item => (
              <AnimeCard key={`${item.type}-${item.id}`} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-slate p-5 text-sm text-fog">
            Tidak ada judul yang cocok.
          </div>
        )}
      </div>
    );
  }

  return (
    <div id="homeView">
      <div className="section-shell !pb-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">Katalog</span>
            <h1 className="mt-3 text-[clamp(26px,4vw,40px)] font-extrabold leading-none tracking-[-0.03em] text-bone">
              Jelajahi anime
            </h1>
            {home ? (
              <p className="mt-2 text-sm text-fog">
                {uniqueCount(home.rows)} judul unik dalam {home.rows.length} rak · klik poster untuk detail, episode, dan
                pemutar.
              </p>
            ) : null}
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-slate px-3.5 py-2 text-[13px] font-semibold text-fog no-underline transition-colors duration-200 hover:border-accent hover:text-bone"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
        </div>
      </div>
      <div className="section-shell !pt-0">
        {error ? (
          <div className="rounded-2xl border border-dashed border-line bg-slate p-5 text-sm text-fog">
            Gagal memuat katalog: {error}
          </div>
        ) : !home ? (
          <Loading label="Memuat katalog" />
        ) : (
          home.rows.map(row => (
            <section key={row.key} className="shelf mb-10">
              <div className="mb-3.5 flex items-baseline gap-2.5">
                <h2 className="text-[19px] font-extrabold tracking-[-0.015em] text-bone">{row.title}</h2>
                <small className="font-mono text-[11px] uppercase tracking-[0.08em] text-fog">{row.items.length} judul</small>
              </div>
              <div className={gridClass}>
                {row.items.map(item => (
                  <AnimeCard key={`${row.key}-${item.type}-${item.id}`} item={item} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
