"use client";

import { useEffect, useRef, useState } from "react";
import type { PlayResponse } from "@/lib/api";

function loadHls(): Promise<Window["Hls"]> {
  if (window.Hls) return Promise.resolve(window.Hls);
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="/hls.min.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(window.Hls), { once: true });
      existing.addEventListener("error", () => reject(new Error("hls.js gagal dimuat")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "/hls.min.js";
    script.async = true;
    script.onload = () => resolve(window.Hls);
    script.onerror = () => reject(new Error("hls.js gagal dimuat"));
    document.head.appendChild(script);
  });
}

export function HlsPlayer({ watch }: { watch: PlayResponse }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState("Memuat manifest...");
  const [failed, setFailed] = useState(false);
  const tracks = watch.subtitles || [];
  const defaultTrack = tracks.length
    ? Math.max(0, tracks.findIndex(track => /indonesia|indonesian/i.test(track.label)))
    : -1;

  useEffect(() => {
    let disposed = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let hls: any = null;
    const video = videoRef.current;
    if (!video) return;
    const source = watch.sources[0];
    const streamUrl = "/api/stream?url=" + encodeURIComponent(source.src);
    const fail = (message: string) => {
      if (disposed) return;
      setStatus(message);
      setFailed(true);
    };
    const onPlaying = () => {
      if (disposed) return;
      setStatus("Memutar");
      setFailed(false);
    };
    const onError = () => fail("Video gagal diputar");
    video.addEventListener("playing", onPlaying);
    video.addEventListener("error", onError);

    loadHls()
      .then(Hls => {
        if (disposed) return;
        if (Hls && Hls.isSupported()) {
          hls = new Hls({ enableWorker: false });
          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            if (!disposed) setStatus("Stream siap · klik play");
          });
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          hls.on(Hls.Events.ERROR, (_event: unknown, data: any) => {
            if (data && data.fatal) fail("Video gagal dimuat: " + (data.details || data.type));
          });
          hls.loadSource(streamUrl);
          hls.attachMedia(video);
          return;
        }
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = streamUrl;
          setStatus("Stream siap · klik play");
          return;
        }
        fail("Browser tidak mendukung pemutar HLS");
      })
      .catch(error => fail(error instanceof Error ? error.message : String(error)));

    return () => {
      disposed = true;
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("error", onError);
      if (hls) {
        try {
          hls.destroy();
        } catch {}
      }
      try {
        video.pause();
        video.removeAttribute("src");
        video.load();
      } catch {}
    };
  }, [watch]);

  const selectSubtitle = (wanted: number) => {
    const video = videoRef.current;
    if (!video) return;
    Array.from(video.textTracks).forEach((track, index) => {
      track.mode = index === wanted ? "showing" : "disabled";
    });
  };

  return (
    <>
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-bone/10 bg-black">
        <video
          id="playerVideo"
          ref={videoRef}
          controls
          playsInline
          preload="metadata"
          poster={watch.item?.backdrop || watch.item?.poster || ""}
          className="block h-full w-full bg-black"
        >
          {tracks.map((track, index) => (
            <track
              key={track.label + index}
              kind="subtitles"
              label={track.label}
              srcLang={/indonesia|indonesian/i.test(track.label) ? "id" : "en"}
              src={"/api/stream?url=" + encodeURIComponent(track.src)}
              default={index === defaultTrack}
            />
          ))}
        </video>
      </div>
      <div className="player-tools mt-3.5 flex flex-wrap items-center gap-x-[18px] gap-y-2.5 text-xs text-fog">
        <span id="playerStatus" className={`font-mono text-[11px] tracking-[0.02em] ${failed ? "text-bad" : "text-fog"}`}>
          {status}
        </span>
        {tracks.length ? (
          <label className="flex items-center gap-2">
            Subtitle
            <select
              id="subtitleSelect"
              defaultValue={defaultTrack}
              onChange={event => selectSubtitle(Number(event.target.value))}
              className="input !h-9 !w-auto !py-0 !pl-3 !pr-8 !text-xs"
              aria-label="Pilih subtitle"
            >
              <option value={-1}>Off</option>
              {tracks.map((track, index) => (
                <option key={track.label + index} value={index}>
                  {track.label}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <span className="font-mono text-[11px] tracking-[0.02em] text-fog">
          Sumber: {watch.sourceTitle || "MALZ Server"}
        </span>
      </div>
    </>
  );
}
