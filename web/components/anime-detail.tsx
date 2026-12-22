"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Play } from "lucide-react";
import { HlsPlayer } from "@/components/hls-player";
import { getJson, type DetailResponse, type PlayResponse, type SeasonInfo } from "@/lib/api";

function Loading({ label }: { label: string }) {
  return (
    <p className="py-7 font-mono text-xs uppercase tracking-[0.06em] text-fog">
      {label}
      <span className="dot-pulse" />
    </p>
  );
}

export function AnimeDetail({ type, id }: { type: string; id: string }) {
  const [item, setItem] = useState<DetailResponse["item"] | null>(null);
  const [seasons, setSeasons] = useState<SeasonInfo[]>([]);
  const [season, setSeason] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [playError, setPlayError] = useState<string | null>(null);
  const [loadingPlay, setLoadingPlay] = useState(false);
  const [watch, setWatch] = useState<PlayResponse | null>(null);

  useEffect(() => {
    let alive = true;
    setItem(null);
    setError(null);
    setWatch(null);
    setPlayError(null);
    getJson<DetailResponse>(`/api/detail?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`)
      .then(data => {
        if (!alive) return;
        const nextSeasons = (data.item.seasons || []).filter(row => Number(row.season) > 0 && Number(row.episodes) > 0);
        setItem(data.item);
        setSeasons(nextSeasons);
        setSeason(nextSeasons.length ? Number(nextSeasons[0].season) : 1);
      })
      .catch(err => {
        if (alive) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      alive = false;
    };
  }, [type, id]);

  const play = async (episode: number | null) => {
    if (!item) return;
    setLoadingPlay(true);
    setPlayError(null);
    setWatch(null);
    const params = new URLSearchParams({ type: item.type, id: String(item.id) });
    if (item.type === "tv" && episode !== null) {
      params.set("season", String(season));
      params.set("episode", String(episode));
    }
    try {
      const data = await getJson<PlayResponse>("/api/play?" + params.toString());
      setWatch(data);
    } catch (err) {
      setPlayError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoadingPlay(false);
    }
  };

  if (error) {
    return (
      <div className="section-shell">
        <Link
          href="/anime"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-slate px-3.5 py-2 text-[13px] font-semibold text-fog no-underline transition-colors duration-200 hover:border-accent hover:text-bone"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Katalog
        </Link>
        <div className="mt-4 rounded-2xl border border-dashed border-line bg-slate p-5 text-sm text-fog">
          Gagal memuat detail: {error}
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="section-shell">
        <Loading label="Memuat detail anime" />
      </div>
    );
  }

  const backdrop = (item.backdrop || item.poster || "").replace(/"/g, "%22");
  const current = seasons.find(row => Number(row.season) === Number(season));
  const episodeButtons = current
    ? Array.from({ length: Number(current.episodes) }, (_, index) => index + 1)
    : [];
  const playerKey = watch ? `${watch.type}-${watch.id}-${watch.season ?? 0}-${watch.episode ?? 0}-${watch.sources[0]?.src?.slice(-32) ?? ""}` : "";

  return (
    <div className="section-shell" id="detailView">
      <Link
        href="/anime"
        className="inline-flex items-center gap-2 rounded-full border border-line bg-slate px-3.5 py-2 text-[13px] font-semibold text-fog no-underline transition-colors duration-200 hover:border-accent hover:text-bone"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Katalog
      </Link>

      <article className="mt-[18px] mb-6 overflow-hidden rounded-3xl border border-line bg-slate shadow-[0_30px_60px_-40px_rgba(0,0,0,0.9)]">
        <div
          className="relative flex min-h-[240px] flex-col gap-4 p-5 sm:flex-row sm:gap-6 sm:p-7"
          style={{ backgroundImage: `url("${backdrop}")`, backgroundSize: "cover", backgroundPosition: "center" }}
        >
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(32,33,38,0.62),rgba(32,33,38,0.96))]" />
          {item.poster ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.poster}
              alt={`Poster ${item.title}`}
              referrerPolicy="no-referrer"
              className="detail-poster relative aspect-[2/3] w-[130px] shrink-0 rounded-2xl border border-bone/15 bg-raised object-cover shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)] sm:w-40"
            />
          ) : null}
          <div className="relative min-w-0 flex-1">
            <h1 className="mb-2.5 text-[clamp(22px,3.2vw,36px)] font-extrabold leading-[1.08] tracking-[-0.03em] text-bone">
              {item.title}
            </h1>
            <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[13px] text-fog">
              {Number(item.rating) > 0 ? (
                <span className="inline-flex items-center rounded-full border border-accent/40 bg-accent/10 px-3 py-1 text-[11px] font-semibold text-accentSoft">
                  ★ {Number(item.rating).toFixed(1)}
                </span>
              ) : null}
              {item.year ? <span>{item.year}</span> : null}
              <span className="inline-flex items-center rounded-full border border-line bg-graphite px-3 py-1 text-[11px] font-semibold text-bone">
                {item.type === "tv" ? "Serial" : "Film"}
              </span>
              {Number(item.runtime) > 0 ? <span>{Number(item.runtime)} menit</span> : null}
              {item.date ? <span>{item.date}</span> : null}
            </div>
            <div className="mb-2.5 flex flex-wrap items-center gap-2">
              {(item.genres || []).map(genre => (
                <span
                  key={genre}
                  className="chip inline-flex items-center rounded-full border border-line bg-graphite px-2.5 py-1 text-[11px] font-semibold text-bone"
                >
                  {genre}
                </span>
              ))}
            </div>
            <p className="synopsis mt-3.5 max-w-[90ch] text-sm leading-[1.7] text-[#d5d2c9]">
              {item.overview || "Sinopsis belum tersedia."}
            </p>
          </div>
        </div>

        <div className="border-t border-line px-5 py-6 sm:px-7 sm:pb-7">
          <h3 className="mb-3 text-base font-extrabold tracking-[-0.01em] text-bone">Daftar episode &amp; pemutar</h3>
          {item.type === "tv" ? (
            <>
              <div className="mb-3.5 flex flex-wrap items-center gap-3">
                <select
                  id="seasonSelect"
                  value={season}
                  onChange={event => {
                    setSeason(Number(event.target.value));
                    setWatch(null);
                    setPlayError(null);
                  }}
                  className="input !h-[42px] !w-auto !py-0 !pl-3.5 !pr-9"
                  aria-label="Pilih musim"
                >
                  {seasons.map(row => (
                    <option key={row.season} value={row.season}>
                      {row.name || `Musim ke ${row.season}`} · {row.episodes} episode
                    </option>
                  ))}
                </select>
                <span className="font-mono text-[11px] tracking-[0.02em] text-fog">{episodeButtons.length} episode</span>
              </div>
              <div
                id="episodeList"
                className="scroll-thin grid max-h-[280px] grid-cols-[repeat(auto-fill,minmax(64px,1fr))] gap-2 overflow-auto pr-1"
              >
                {episodeButtons.map(episode => {
                  const active = watch && watch.season === season && watch.episode === episode;
                  return (
                    <button
                      key={episode}
                      type="button"
                      data-episode={episode}
                      onClick={() => play(episode)}
                      className={`ep-btn rounded-xl border px-1 py-2.5 font-mono text-xs font-bold transition-all duration-150 ${
                        active
                          ? "border-accent bg-accent/15 text-accentSoft shadow-[0_0_0_3px_rgba(240,138,143,0.1)]"
                          : "border-line bg-graphite text-bone hover:border-accent hover:text-accentSoft"
                      }`}
                    >
                      E{episode}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <button
              type="button"
              id="playMovie"
              onClick={() => play(null)}
              className="inline-flex items-center gap-2 rounded-[14px] border-0 bg-gradient-to-b from-[#f8a2a6] to-accent px-5 py-3 text-[15px] font-extrabold text-accentInk shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_4px_0_#9c3f44,0_10px_20px_-8px_rgba(240,138,143,0.4)] transition-all duration-150 hover:-translate-y-px hover:brightness-105 active:translate-y-0.5 active:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_1px_0_#9c3f44]"
            >
              <Play className="h-4 w-4" />
              Tonton film
            </button>
          )}
        </div>
      </article>

      {loadingPlay || watch || playError ? (
        <section
          id="playerPanel"
          className="player mb-6 rounded-3xl border border-line bg-slate px-4 py-4 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.9)] sm:px-5 sm:pb-5"
        >
          {loadingPlay ? (
            <Loading label="Menyiapkan stream" />
          ) : playError ? (
            <div className="rounded-2xl border border-dashed border-line bg-slate p-5 text-sm text-fog">
              Gagal memuat stream: {playError}
            </div>
          ) : watch ? (
            <>
              <div className="player-head mb-3.5 flex flex-wrap items-center gap-2.5">
                <h2 className="text-[17px] font-extrabold tracking-[-0.01em] text-bone">
                  {watch.title}
                  {watch.type === "tv" ? ` · Episode ${watch.episode} (S${watch.season} E${watch.episode})` : ""}
                </h2>
                <span className="inline-flex items-center rounded-full border border-line bg-graphite px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-ok">
                  {watch.playable ? "MALZ Server" : "Tidak tersedia"}
                </span>
                <span className="inline-flex items-center rounded-full border border-accent/40 bg-graphite px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-accentSoft">
                  {watch.aud === "dub" ? "Dub" : "Sub"}
                </span>
              </div>
              {!watch.playable || !watch.sources.length ? (
                <div className="rounded-2xl border border-dashed border-line bg-slate p-5 text-sm text-fog">
                  {watch.error || "Episode belum tersedia di MALZ Server."}
                </div>
              ) : (
                <HlsPlayer key={playerKey} watch={watch} />
              )}
            </>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
