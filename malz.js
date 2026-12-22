/*
 * malz.js — AnimePink (malz-official.com) scraper + local player
 * author: zeprhx
 *
 * usage:
 *   node malz.js list [type] [limit]
 *   node malz.js search <query>
 *   node malz.js detail <type> <id>
 *   node malz.js episodes <type> <id>
 *   node malz.js play <type> <id> [season] [episode] [aud]
 *   node malz.js serve [port]
 *   node malz.js selfcheck
 *   node malz.js all
 *
 * info:
 *   type  : tv | movie
 *   aud   : sub | dub (default sub)
 *   env host   default https://malz-official.com
 *   env delay  default 150 ms between upstream api/detail requests
 *   env port   default 4174 for serve
 */

const http = require("http");
const { Readable } = require("stream");

const defaultHost = (process.env.host || "https://malz-official.com").replace(/\/+$/, "");
const basePath = "/Netflix/animepink";
const userAgent = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/146.0.0.0 Safari/537.36";
const author = "zeprhx";
const defaultDelay = Number(process.env.delay ?? 150);
const defaultPort = Number(process.env.port || 4174);
const cache = new Map();
const upstreamCookies = { session: "", lastPlay: "", playBySource: new Map() };
let lastRequestAt = 0;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function pace(delay = defaultDelay) {
  const wait = lastRequestAt + delay - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();
}

function absoluteUrl(value) {
  if (/^https?:\/\//i.test(value)) return value;
  return defaultHost + (value.startsWith("/") ? value : "/" + value);
}

function siteUrl(pathname) {
  return absoluteUrl(basePath + pathname);
}

function parseType(type) {
  if (type !== "tv" && type !== "movie") throw new Error("type harus tv atau movie");
  return type;
}

function parseId(id) {
  const value = String(id ?? "");
  if (!/^\d+$/.test(value) || Number(value) <= 0) throw new Error("id harus angka positif");
  return Number(value);
}

function captureCookies(response) {
  const list = typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];
  for (const raw of list) {
    const pair = raw.split(";")[0];
    const index = pair.indexOf("=");
    if (index <= 0) continue;
    const name = pair.slice(0, index);
    const value = pair.slice(index + 1);
    if (name === "PHPSESSID") upstreamCookies.session = pair;
    if (name === "ap_play") {
      upstreamCookies.lastPlay = pair;
      upstreamCookies.playBySource.set(value.split(".")[0], pair);
    }
  }
}

function buildCookie(target) {
  const parts = [];
  if (upstreamCookies.session) parts.push(upstreamCookies.session);
  try {
    const source = new URL(target).searchParams.get("ps");
    const play = (source && upstreamCookies.playBySource.get(source)) || upstreamCookies.lastPlay;
    if (play) parts.push(play);
  } catch {
    if (upstreamCookies.lastPlay) parts.push(upstreamCookies.lastPlay);
  }
  return parts.join("; ");
}

async function requestText(url, { accept = "text/html,application/xhtml+xml", timeout = 30000 } = {}) {
  await pace();
  const response = await fetch(url, {
    headers: {
      "User-Agent": userAgent,
      Accept: accept,
      "Accept-Language": "id-ID,id;q=0.9,en;q=0.8"
    },
    redirect: "follow",
    signal: AbortSignal.timeout(timeout)
  });
  captureCookies(response);
  if (response.status === 401 || response.status === 403) throw new Error("akses ditolak upstream (401/403)");
  if (response.status === 429) throw new Error("terlalu banyak permintaan (429)");
  if (!response.ok) throw new Error("request gagal: HTTP " + response.status);
  return response.text();
}

async function requestJson(url) {
  const text = await requestText(url, { accept: "application/json" });
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("respons upstream bukan JSON");
  }
  if (data && data.ok === false) throw new Error(data.error || "upstream mengembalikan ok:false");
  return data;
}

function decodeEntities(text) {
  return String(text).replace(/&(#x[0-9a-f]+|#\d+|quot|amp|lt|gt|apos);/gi, (match, code) => {
    const lower = code.toLowerCase();
    if (lower === "quot") return "\"";
    if (lower === "amp") return "&";
    if (lower === "lt") return "<";
    if (lower === "gt") return ">";
    if (lower === "apos") return "'";
    if (lower.startsWith("#x")) return String.fromCodePoint(parseInt(lower.slice(2), 16));
    if (lower.startsWith("#")) return String.fromCodePoint(parseInt(lower.slice(1), 10));
    return match;
  });
}

function parseState(html) {
  const match = String(html).match(/<body[^>]*\bdata-state="([^"]*)"/i);
  if (!match) throw new Error("data-state tidak ditemukan");
  return JSON.parse(decodeEntities(match[1]));
}

function buildWatchPath(item, season, episode, aud = "sub") {
  if (item.type === "movie") {
    return basePath + "/tonton/movie/" + String(item.path || "").split("/").pop();
  }
  let target = item.path + "/episode/" + season + "/" + episode;
  if (aud && aud !== "sub") target += "?aud=" + encodeURIComponent(aud);
  return target;
}

function buildSeasons(item, aud = "sub") {
  const seasons = Array.isArray(item.seasons) ? item.seasons : [];
  return seasons
    .filter(season => Number(season.season) > 0 && Number(season.episodes) > 0)
    .map(season => {
      const seasonNumber = Number(season.season);
      const count = Number(season.episodes);
      return {
        season: seasonNumber,
        name: season.name || "Musim ke " + seasonNumber,
        count,
        episodes: Array.from({ length: count }, (_, index) => ({
          season: seasonNumber,
          episode: index + 1,
          title: "Episode " + (index + 1),
          watchPath: buildWatchPath(item, seasonNumber, index + 1, aud)
        }))
      };
    });
}

function rewritePlaylist(text, baseUrl) {
  return String(text)
    .split(/\r?\n/)
    .map(line => {
      const trimmed = line.trim();
      if (!trimmed) return line;
      if (trimmed.startsWith("#")) {
        return line.replace(/URI="([^"]+)"/g, (match, value) => {
          const resolved = new URL(value, baseUrl).href;
          return "URI=\"/api/stream?url=" + encodeURIComponent(resolved) + "\"";
        });
      }
      const resolved = new URL(trimmed, baseUrl).href;
      return "/api/stream?url=" + encodeURIComponent(resolved);
    })
    .join("\n");
}

async function cached(key, ttl, loader) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await loader();
  cache.set(key, { value, expires: Date.now() + ttl });
  return value;
}

async function getHome() {
  const data = await requestJson(siteUrl("/api.php?action=home"));
  return {
    rows: Array.isArray(data.rows) ? data.rows : [],
    genres: Array.isArray(data.genres) ? data.genres : [],
    version: data.version ?? null
  };
}

async function getSearch(query) {
  const text = String(query ?? "").trim();
  if (!text) throw new Error("query kosong");
  const data = await requestJson(siteUrl("/api.php?action=search&q=" + encodeURIComponent(text)));
  return { query: text, items: Array.isArray(data.items) ? data.items : [] };
}

async function getItem(type, id) {
  const kind = parseType(type);
  const targetId = parseId(id);
  try {
    const data = await requestJson(siteUrl("/sync.php?action=item&type=" + kind + "&id=" + targetId));
    if (data.item) return data.item;
  } catch (error) {
    try {
      const html = await requestText(siteUrl("/anime/" + kind + "/" + targetId));
      const state = parseState(html);
      if (state.item) return state.item;
    } catch (fallbackError) {
      if (/HTTP 404/.test(fallbackError.message)) throw new Error("anime tidak ditemukan");
      throw fallbackError;
    }
    throw error;
  }
  throw new Error("anime tidak ditemukan");
}

async function fetchWatch(type, id, season, episode, aud = "sub") {
  const item = await getItem(type, id);
  let targetSeason = null;
  let targetEpisode = null;
  if (item.type === "tv") {
    targetSeason = Number(season ?? 1);
    targetEpisode = Number(episode ?? 1);
    const seasonInfo = (item.seasons || []).find(row => Number(row.season) === targetSeason);
    if (!seasonInfo || targetSeason <= 0) throw new Error("season tidak ditemukan");
    if (!Number.isInteger(targetEpisode) || targetEpisode < 1 || targetEpisode > Number(seasonInfo.episodes)) {
      throw new Error("episode tidak ditemukan");
    }
  }
  const audio = String(aud).toLowerCase() === "dub" ? "dub" : "sub";
  const watchPath = buildWatchPath(item, targetSeason, targetEpisode, audio);
  const html = await requestText(absoluteUrl(watchPath));
  const state = parseState(html);
  const malz = state.malz || {};
  const sources = (malz.sources || []).map(source => ({
    type: source.type,
    src: absoluteUrl(source.src)
  }));
  const subtitles = (malz.subtitles || []).map(track => ({
    label: track.label,
    src: absoluteUrl(track.src)
  }));
  return {
    type: item.type,
    id: item.id,
    title: item.title,
    season: item.type === "tv" ? (state.s ?? targetSeason) : null,
    episode: item.type === "tv" ? (state.e ?? targetEpisode) : null,
    absEpisode: item.type === "tv" ? (state.absEp ?? null) : null,
    aud: state.aud || audio,
    watchPath,
    playable: !!malz.ok,
    error: malz.error || null,
    dubAvailable: !!malz.dub_available,
    sourceTitle: malz.source_title || null,
    sources,
    subtitles,
    item
  };
}

function emit(payload) {
  process.stdout.write(JSON.stringify({ ...payload, author }, null, 2) + "\n");
}

function sendJson(res, status, payload) {
  const body = JSON.stringify({ ...payload, author }, null, 2);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(body);
}

async function handleStream(res, target) {
  const allowedPrefix = new URL(defaultHost).origin + "/Netflix/";
  if (!target || !target.startsWith(allowedPrefix)) {
    sendJson(res, 400, { ok: false, error: "url tidak diizinkan" });
    return;
  }
  const headers = { "User-Agent": userAgent, Accept: "*/*" };
  const cookie = buildCookie(target);
  if (cookie) headers.Cookie = cookie;
  const response = await fetch(target, {
    headers,
    redirect: "follow",
    signal: AbortSignal.timeout(120000)
  });
  captureCookies(response);
  if (!response.ok) {
    sendJson(res, 502, { ok: false, error: "upstream HTTP " + response.status });
    return;
  }
  const contentType = response.headers.get("content-type") || "application/octet-stream";
  const maybeText = /mpegurl|text\/plain|octet-stream/i.test(contentType);
  if (/mpegurl/i.test(contentType)) {
    const text = await response.text();
    const body = text.trimStart().startsWith("#EXTM3U") ? rewritePlaylist(text, response.url || target) : text;
    res.writeHead(200, {
      "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8",
      "Cache-Control": "no-store"
    });
    res.end(body);
    return;
  }
  if (maybeText) {
    const text = await response.text();
    if (text.trimStart().startsWith("#EXTM3U")) {
      res.writeHead(200, {
        "Content-Type": "application/vnd.apple.mpegurl; charset=utf-8",
        "Cache-Control": "no-store"
      });
      res.end(rewritePlaylist(text, response.url || target));
      return;
    }
    res.writeHead(200, { "Content-Type": contentType, "Cache-Control": "no-store" });
    res.end(text);
    return;
  }
  res.writeHead(200, { "Content-Type": contentType, "Cache-Control": "no-store" });
  if (!response.body) {
    res.end();
    return;
  }
  const stream = Readable.fromWeb(response.body);
  stream.on("error", () => {
    if (!res.writableEnded) res.end();
  });
  res.on("close", () => stream.destroy());
  stream.pipe(res);
}

async function handleRequest(req, res) {
  try {
    const parsed = new URL(req.url, "http://localhost");
    const pathname = parsed.pathname;
    if (pathname === "/" || pathname === "/index.html") {
      sendJson(res, 200, {
        ok: true,
        service: "animepink api",
        web: "http://localhost:3000",
        endpoints: ["/api/home", "/api/search?q=", "/api/detail?type=&id=", "/api/play?type=&id=", "/api/stream?url="]
      });
      return;
    }
    if (pathname === "/api/home") {
      const home = await cached("home", 60000, getHome);
      const type = parsed.searchParams.get("type");
      let rows = home.rows;
      if (type) {
        parseType(type);
        rows = rows.filter(row => row.type === type);
      }
      const unique = new Set();
      rows.forEach(row => row.items.forEach(item => unique.add(item.type + "-" + item.id)));
      sendJson(res, 200, {
        ok: true,
        count: unique.size,
        rows,
        genres: home.genres,
        version: home.version
      });
      return;
    }
    if (pathname === "/api/search") {
      const query = (parsed.searchParams.get("q") || "").trim();
      const result = await cached("search-" + query.toLowerCase(), 60000, () => getSearch(query));
      sendJson(res, 200, {
        ok: true,
        query: result.query,
        count: result.items.length,
        items: result.items
      });
      return;
    }
    if (pathname === "/api/detail") {
      const type = parsed.searchParams.get("type");
      const id = parsed.searchParams.get("id");
      const item = await cached("item-" + type + "-" + id, 300000, () => getItem(type, id));
      sendJson(res, 200, { ok: true, item });
      return;
    }
    if (pathname === "/api/play") {
      const type = parsed.searchParams.get("type");
      const id = parsed.searchParams.get("id");
      const season = parsed.searchParams.get("season");
      const episode = parsed.searchParams.get("episode");
      const aud = parsed.searchParams.get("aud") || "sub";
      const watch = await fetchWatch(type, id, season, episode, aud);
      sendJson(res, 200, { ok: true, ...watch });
      return;
    }
    if (pathname === "/api/stream") {
      await handleStream(res, parsed.searchParams.get("url") || "");
      return;
    }
    sendJson(res, 404, { ok: false, error: "not found" });
  } catch (error) {
    const status = error.message && /harus|kosong|tidak ditemukan|tidak diizinkan/.test(error.message) ? 400 : 500;
    if (!res.headersSent) sendJson(res, status, { ok: false, error: error.message });
    else res.end();
  }
}

async function runServer(port) {
  const server = http.createServer((req, res) => {
    res.on("error", () => {});
    handleRequest(req, res).catch(() => {
      if (!res.headersSent) sendJson(res, 500, { ok: false, error: "internal error" });
      else if (!res.writableEnded) res.end();
    });
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "0.0.0.0", resolve);
  });
  emit({ ok: true, url: "http://localhost:" + port, port });
}

function buildHelp() {
  return {
    ok: true,
    usage: [
      "node malz.js list [type] [limit]",
      "node malz.js search <query>",
      "node malz.js detail <type> <id>",
      "node malz.js episodes <type> <id>",
      "node malz.js play <type> <id> [season] [episode] [aud]",
      "node malz.js serve [port]",
      "node malz.js selfcheck",
      "node malz.js all"
    ],
    notes: {
      type: "tv | movie",
      aud: "sub | dub",
      host: defaultHost,
      delay: defaultDelay + " ms",
      port: defaultPort
    }
  };
}

async function runSelfcheck() {
  const checks = [];
  const assert = (name, condition) => {
    if (!condition) throw new Error("gagal: " + name);
    checks.push(name);
  };
  assert("decode-entities", decodeEntities("&quot;A &amp; B&quot; &#039;x&#039;") === "\"A & B\" 'x'");
  const state = parseState("<body data-state=\"{&quot;a&quot;:1,&quot;b&quot;:&quot;x&quot;}\">");
  assert("parse-state", state.a === 1 && state.b === "x");
  const tv = { type: "tv", path: "/Netflix/animepink/anime/tv/1-demo" };
  const movie = { type: "movie", path: "/Netflix/animepink/anime/movie/2-demo" };
  assert("watch-path-tv", buildWatchPath(tv, 2, 5) === "/Netflix/animepink/anime/tv/1-demo/episode/2/5");
  assert("watch-path-dub", buildWatchPath(tv, 1, 1, "dub") === "/Netflix/animepink/anime/tv/1-demo/episode/1/1?aud=dub");
  assert("watch-path-movie", buildWatchPath(movie) === "/Netflix/animepink/tonton/movie/2-demo");
  const seasons = buildSeasons({
    ...tv,
    seasons: [
      { season: 0, episodes: 3, name: "Specials" },
      { season: 1, episodes: 2, name: "Musim ke 1" }
    ]
  });
  assert("seasons-filter", seasons.length === 1 && seasons[0].episodes.length === 2);
  assert("seasons-last-ep", seasons[0].episodes[1].watchPath === "/Netflix/animepink/anime/tv/1-demo/episode/1/2");
  const rewritten = rewritePlaylist(
    "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\n/Netflix/api/anime-proxy.php?url=a&s=1\n",
    "https://malz-official.com/Netflix/api/anime-proxy.php?url=master&s=2"
  );
  assert("rewrite-playlist", rewritten.includes("/api/stream?url=" + encodeURIComponent("https://malz-official.com/Netflix/api/anime-proxy.php?url=a&s=1")));
  assert("absolute-url", absoluteUrl("/Netflix/x") === defaultHost + "/Netflix/x" && absoluteUrl("https://image.tmdb.org/x") === "https://image.tmdb.org/x");
  return { ok: true, checks, count: checks.length };
}

async function buildList(type, limit) {
  if (type) parseType(type);
  let max = null;
  if (limit !== undefined) {
    max = Number(limit);
    if (!Number.isInteger(max) || max <= 0) throw new Error("limit harus angka positif");
  }
  const home = await cached("home", 60000, getHome);
  let rows = type ? home.rows.filter(row => row.type === type) : home.rows;
  rows = rows.map(row => ({ ...row, items: max ? row.items.slice(0, max) : row.items }));
  const unique = new Set();
  rows.forEach(row => row.items.forEach(item => unique.add(item.type + "-" + item.id)));
  return { ok: true, count: unique.size, rows, genres: home.genres, version: home.version };
}

async function buildEpisodes(type, id) {
  const item = await getItem(type, id);
  const seasons = buildSeasons(item);
  const totalEpisodes = seasons.reduce((sum, season) => sum + season.episodes.length, 0);
  return { ok: true, type: item.type, id: item.id, title: item.title, totalEpisodes, seasons };
}

async function buildAll() {
  const list = await buildList();
  const listTv = await buildList("tv", 3);
  const listMovie = await buildList("movie", 3);
  const search = await getSearch("naruto");
  const detailTv = { ok: true, item: await getItem("tv", 31910) };
  const detailMovie = { ok: true, item: await getItem("movie", 129) };
  const episodesTv = await buildEpisodes("tv", 31910);
  const episodesShort = await buildEpisodes("tv", 335790);
  const playTv = await fetchWatch("tv", 31910, 1, 1, "sub");
  const playMovie = await fetchWatch("movie", 129);
  const selfcheck = await runSelfcheck();
  return {
    ok: true,
    list,
    listTv,
    listMovie,
    search: { ok: true, query: search.query, count: search.items.length, items: search.items },
    detailTv,
    detailMovie,
    episodesTv,
    episodesShort,
    playTv: { ok: true, ...playTv },
    playMovie: { ok: true, ...playMovie },
    selfcheck
  };
}

async function main() {
  const [command, ...args] = process.argv.slice(2);
  try {
    if (!command || command === "help" || command === "info") {
      emit(buildHelp());
      return;
    }
    if (command === "list") {
      emit(await buildList(args[0], args[1]));
      return;
    }
    if (command === "search") {
      const result = await getSearch(args.join(" "));
      emit({ ok: true, query: result.query, count: result.items.length, items: result.items });
      return;
    }
    if (command === "detail") {
      const item = await getItem(args[0], args[1]);
      emit({ ok: true, item });
      return;
    }
    if (command === "episodes") {
      emit(await buildEpisodes(args[0], args[1]));
      return;
    }
    if (command === "play") {
      const watch = await fetchWatch(args[0], args[1], args[2], args[3], args[4]);
      emit({ ok: true, ...watch });
      return;
    }
    if (command === "serve") {
      const port = Number(args[0] || defaultPort);
      if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("port tidak valid");
      await runServer(port);
      return;
    }
    if (command === "selfcheck") {
      emit(await runSelfcheck());
      return;
    }
    if (command === "all") {
      emit(await buildAll());
      return;
    }
    throw new Error("command tidak dikenal: " + command);
  } catch (error) {
    process.stderr.write(JSON.stringify({ author, ok: false, error: error.message }, null, 2) + "\n");
    process.exitCode = 1;
  }
}

module.exports = {
  author,
  absoluteUrl,
  buildSeasons,
  buildWatchPath,
  decodeEntities,
  fetchWatch,
  getHome,
  getItem,
  getSearch,
  parseState,
  rewritePlaylist,
  runServer
};

if (require.main === module) main();
