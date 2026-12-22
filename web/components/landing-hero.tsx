"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import { Button3D } from "@/components/button-3d";
import { getJson, uniqueCount, type AnimeItem, type HomeResponse } from "@/lib/api";

type LandingData = {
  titles: number;
  shelves: number;
  genres: number;
  posters: AnimeItem[];
};

export function LandingHero() {
  const [data, setData] = useState<LandingData | null>(null);

  useEffect(() => {
    let alive = true;
    getJson<HomeResponse>("/api/home")
      .then(home => {
        if (!alive) return;
        const seen = new Set<string>();
        const posters: AnimeItem[] = [];
        home.rows.forEach(row =>
          row.items.forEach(item => {
            const key = `${item.type}-${item.id}`;
            if (seen.has(key) || !item.poster) return;
            seen.add(key);
            posters.push(item);
          })
        );
        setData({
          titles: uniqueCount(home.rows),
          shelves: home.rows.length,
          genres: home.genres.length,
          posters: posters.slice(0, 4)
        });
      })
      .catch(() => {
        if (alive) setData({ titles: 0, shelves: 0, genres: 0, posters: [] });
      });
    return () => {
      alive = false;
    };
  }, []);

  const posters = data?.posters ?? [];
  const stack = posters.length
    ? posters.map((item, index) => (
        <div
          key={`${item.type}-${item.id}`}
          className={[
            "absolute overflow-hidden rounded-[18px] border border-bone/15 bg-raised shadow-[0_24px_48px_-18px_rgba(0,0,0,0.75)]",
            index === 0 ? "left-0 top-[12%] w-[62%] rotate-[-7deg] opacity-80" : "",
            index === 1 ? "right-0 top-[6%] w-[62%] rotate-[6deg] opacity-85" : "",
            index === 2 ? "left-[17%] top-[16%] z-[2] w-[66%]" : "",
            index === 3 ? "bottom-0 left-[10%] z-[3] w-[30%] -rotate-[4deg] rounded-xl" : ""
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.poster}
            alt={`Poster ${item.title}`}
            referrerPolicy="no-referrer"
            className="aspect-[2/3] h-full w-full object-cover"
          />
        </div>
      ))
    : [0, 1, 2].map(index => (
        <div
          key={index}
          className={`absolute overflow-hidden rounded-[18px] border border-bone/10 bg-gradient-to-br from-raised to-slate ${
            index === 0
              ? "left-0 top-[12%] aspect-[2/3] w-[62%] rotate-[-7deg] opacity-80"
              : index === 1
                ? "right-0 top-[6%] aspect-[2/3] w-[62%] rotate-[6deg] opacity-85"
                : "left-[17%] top-[16%] z-[2] aspect-[2/3] w-[66%]"
          }`}
        />
      ));

  return (
    <section id="hero" className="hero-grid border-b border-line/60">
      <div className="section-shell grid items-center gap-14 !pb-16 !pt-12 sm:!pb-24 sm:!pt-20 lg:grid-cols-[1.1fr_minmax(0,0.9fr)]">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-slate px-3 py-1.5 text-xs text-fog">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            Lokal · katalog live malz-official.com
          </div>
          <h1 className="mt-6 text-4xl font-extrabold leading-[0.98] tracking-[-0.035em] text-bone sm:text-6xl lg:text-7xl">
            Nonton anime, <span className="text-accent">tanpa ribet.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-fog sm:text-lg">
            AnimePink mengumpulkan katalog anime dari malz-official.com lalu memutarnya langsung di browser lewat
            pemutar HLS lokal. Cari judul, baca sinopsis, pilih episode, tekan play.
          </p>
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button3D href="/anime" variant="accent" size="lg">
              Tonton sekarang
              <Play className="h-4 w-4" />
            </Button3D>
            <Button3D href="#fungsi" variant="raised" size="lg">
              Lihat fungsi
              <ArrowRight className="h-4 w-4" />
            </Button3D>
          </div>
          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-line/70 pt-6" id="landingStats">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog">Judul</dt>
              <dd className="mt-1 text-xl font-extrabold tracking-[-0.02em] text-accent sm:text-2xl">
                {data ? data.titles : "..."}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog">Rak koleksi</dt>
              <dd className="mt-1 text-xl font-extrabold tracking-[-0.02em] text-bone sm:text-2xl">
                {data ? data.shelves : "..."}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.16em] text-fog">Genre</dt>
              <dd className="mt-1 text-xl font-extrabold tracking-[-0.02em] text-bone sm:text-2xl">
                {data ? data.genres : "..."}
              </dd>
            </div>
          </dl>
        </div>
        <div className="relative flex justify-center lg:justify-end">
          <div className="relative aspect-[4/5] w-full max-w-[360px]">
            {stack}
            <span className="absolute -bottom-3 left-1/2 z-[4] flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-line bg-graphite px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-fog shadow-[0_10px_24px_-12px_rgba(0,0,0,0.8)]">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" />
              Stream HLS siap diputar
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
