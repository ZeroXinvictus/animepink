export type AnimeItem = {
  id: number;
  type: "tv" | "movie";
  title: string;
  path: string;
  year?: string;
  date?: string;
  rating?: number;
  poster?: string;
  backdrop?: string;
  overview?: string;
  ep_label?: string;
  genres?: string[];
  runtime?: number;
  seasons?: SeasonInfo[];
};

export type SeasonInfo = {
  season: number;
  episodes: number;
  name?: string;
};

export type Shelf = {
  key: string;
  title: string;
  type: "tv" | "movie";
  items: AnimeItem[];
};

export type HomeResponse = {
  ok: boolean;
  count: number;
  rows: Shelf[];
  genres: { id: number | string; name: string }[];
  version: number | string | null;
  author: string;
};

export type SearchResponse = {
  ok: boolean;
  query: string;
  count: number;
  items: AnimeItem[];
  author: string;
};

export type DetailResponse = {
  ok: boolean;
  item: AnimeItem;
  author: string;
};

export type StreamSource = {
  type: string;
  src: string;
};

export type SubtitleTrack = {
  label: string;
  src: string;
};

export type PlayResponse = {
  ok: boolean;
  type: "tv" | "movie";
  id: number;
  title: string;
  season: number | null;
  episode: number | null;
  absEpisode: number | null;
  aud: string;
  watchPath: string;
  playable: boolean;
  error: string | null;
  dubAvailable: boolean;
  sourceTitle: string | null;
  sources: StreamSource[];
  subtitles: SubtitleTrack[];
  item: AnimeItem;
  author: string;
};

export async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  const data = (await response.json()) as T & { ok?: boolean; error?: string };
  if (!response.ok || data.ok === false) {
    throw new Error(data.error || `HTTP ${response.status}`);
  }
  return data;
}

export function uniqueCount(rows: Shelf[]): number {
  const seen = new Set<string>();
  rows.forEach(row => row.items.forEach(item => seen.add(`${item.type}-${item.id}`)));
  return seen.size;
}
