# AnimePink Scraper + Local Player

Scraper dan pemutar lokal untuk `https://malz-official.com/Netflix/animepink/` — CLI JSON (CommonJS, tanpa dependency npm) + web UI Next.js bergaya BINFORGE dengan aksen merah lembut.

author: **zeprhx**

## Checklist syarat challenge

| Syarat | Implementasi |
|---|---|
| Menampilkan banyak list anime | `node malz.js list` / halaman `/anime` (9 rak, 148 kartu, 120 judul unik) |
| Search anime berdasarkan judul | `node malz.js search <query>` / form search → `/anime?q=<query>` |
| Detail dan sinopsis anime | `node malz.js detail <type> <id>` / `/anime/<type>/<id>` |
| Daftar episode lengkap | `node malz.js episodes <type> <id>` / grid episode per musim di halaman detail |
| Thumbnail dan metadata | `poster`, `backdrop`, `title`, `year`, `date`, `rating`, `genres`, `runtime`, `overview`, `seasons` |
| Video bisa di-play | HLS.js memutar lewat `/api/stream` same-origin (playlist, segmen, subtitle diproksi) |
| Source code berfungsi dan bisa dijalankan ulang | `./start.sh` atau `node malz.js serve 4174` + `web` Next.js |
| Bahasa bebas | JavaScript (Node.js CommonJS + TypeScript/React untuk UI) |

## Struktur

```text
animepink/
├── malz.js                  # scraper, CLI, API server :4174, proxy HLS, selfcheck
├── start.sh                  # jalankan API :4174 + web UI :3000
├── output/semua.json         # gabungan semua output JSON
└── web/                       # web UI Next.js 16 (App Router, Tailwind, React 19)
    ├── app/
    │   ├── page.tsx                        # landing "/" — penjelasan + tombol Tonton
    │   ├── anime/page.tsx                  # katalog "/anime" + hasil cari "/anime?q="
    │   └── anime/[type]/[id]/page.tsx      # detail + episode + pemutar
    ├── components/            # site-header, site-footer, landing-hero, landing-fungsi,
    │                            # landing-cta, button-3d, search-form, anime-card,
    │                            # anime-catalog, anime-detail, hls-player
    ├── lib/api.ts             # tipe data + fetch JSON
    ├── public/hls.min.js      # HLS.js (diambil dari aset situs)
    └── next.config.ts         # rewrite /api/* → http://localhost:4174/api/*
```

## Menjalankan

Butuh Node.js 20+ (dites di `v24.22.3`) dan `ffmpeg` hanya untuk uji proxy (opsional).

Satu perintah (API + web UI):

```bash
cd /home/boxd/.config/opencode/animepink
./start.sh
```

Buka `http://localhost:3000`.

- `/` — landing: kegunaan dan fungsi, tombol **Tonton sekarang** → `/anime`
- `/anime` — katalog semua anime (shelf + grid poster, metadata)
- `/anime?q=naruto` — hasil pencarian judul
- `/anime/tv/31910` — detail, sinopsis, daftar episode, pemutar HLS
- `/anime/movie/129` — detail film + tombol tonton

Manual (dua terminal):

```bash
node malz.js serve 4174
cd web && npm run build && npm run start
```

`web/node_modules` sudah tersedia. Jika port API berbeda, set env `malzApi` saat build/start web. Tema: palet BINFORGE (`#202126` graphite, `#292a30` slate, `#ebe7dd` bone, font Plus Jakarta Sans / JetBrains Mono) dengan aksen merah lembut `#f08a8f`. Tidak ada link WhatsApp.

## CLI

Semua output stdout berupa JSON rapi 2 spasi dengan field terakhir `"author": "zeprhx"`. Error keluar sebagai JSON di stderr + exit code 1.

```bash
node malz.js list
node malz.js list tv
node malz.js list movie 5
node malz.js search "naruto"
node malz.js detail tv 31910
node malz.js episodes tv 31910
node malz.js play tv 31910
node malz.js play tv 31910 1 1
node malz.js play movie 129
node malz.js selfcheck
node malz.js all
```

`type` = `tv` atau `movie`. `aud` opsional = `sub` (default) atau `dub`. `all` mengeluarkan satu JSON berisi `list`, `listTv`, `listMovie`, `search`, `detailTv`, `detailMovie`, `episodesTv`, `episodesShort`, `playTv`, `playMovie`, `selfcheck`.

## Endpoint sumber yang dipakai

Semua data diambil dari situs asli `https://malz-official.com` (bukan data karangan):

- List katalog: `GET /Netflix/animepink/api.php?action=home` → `rows[]`, `genres[]`, `version`
- Search: `GET /Netflix/animepink/api.php?action=search&q=<query>` → `items[]`
- Detail: `GET /Netflix/animepink/sync.php?action=item&type=tv|movie&id=<id>` → `item` (termasuk `seasons[]`); fallback ke halaman detail `/anime/<type>/<id>` bila endpoint gagal/timeout
- Halaman tonton:
  - TV: `GET /Netflix/animepink/anime/tv/<id>-<slug>/episode/<season>/<episode>`
  - Film: `GET /Netflix/animepink/tonton/movie/<id>-<slug>`
- `data-state` di `<body>` halaman tonton berisi JSON `item`, `s`, `e`, `aud`, `absEp`, `malz.sources[]`, `malz.subtitles[]`
- Stream HLS: `GET /Netflix/animepink/stream.php?ps=...&pt=...` (atau `anime-proxy.php` bila situs mengembalikan bentuk lama)

Catatan teknis:

- `stream.php` membutuhkan cookie `ap_play` (+ `PHPSESSID`) yang di-set oleh halaman tonton. `malz.js` menangkap cookie dari respons halaman tonton, memetakan `ap_play` per nilai `ps`, lalu mengirimkannya saat proxy mengambil playlist/segmen/subtitle.
- Server lokal menulis ulang playlist `.m3u8` agar semua URL varian dan segmen melewati `/api/stream?url=...` (same-origin), sehingga browser tidak perlu cookie atau CORS ke upstream.
- Token stream upstream berumur pendek (~10 menit). `play` / `/api/play` selalu mengambil halaman tonton baru; pilih episode ulang jika token kedaluwarsa saat video lama dipause.
- Musim `0` (Specials) tidak ditampilkan situs (halaman tontonnya merespons HTTP 400), jadi `episodes` hanya memuat musim `> 0`.

## API lokal (`malz.js serve 4174`)

- `GET /` → info service JSON
- `GET /api/home`
- `GET /api/search?q=<query>`
- `GET /api/detail?type=tv|movie&id=<id>`
- `GET /api/play?type=tv|movie&id=<id>&season=<s>&episode=<e>&aud=sub|dub`
- `GET /api/stream?url=<url terenkode>` → proxy playlist/segmen/subtitle

Web Next.js (port 3000) me-rewrite `/api/*` ke `http://localhost:4174/api/*`, dan menyajikan `/hls.min.js` dari `web/public`. Semua respons JSON API berakhir dengan `"author": "zeprhx"`.

## Bukti verifikasi (live)

Environment: Node `v24.22.3`, situs live `malz-official.com`, pengujian 22 Des 2026.

CLI:

```text
$ node malz.js selfcheck
ok=true · 9 check: decode-entities, parse-state, watch-path-tv, watch-path-dub, watch-path-movie,
seasons-filter, seasons-last-ep, rewrite-playlist, absolute-url

$ node malz.js all        # 3.1s, 259506 byte, author: zeprhx
list.count=120 · rows=9 · genres=16 · cards=148 · search.count=18 · episodesTv.totalEpisodes=500
playTv.playable=true (7 subtitle) · playMovie.playable=true (30 subtitle)

$ node malz.js detail tv 999999     # exit 1, stderr:
{
  "author": "zeprhx",
  "ok": false,
  "error": "anime tidak ditemukan"
}
```

Web UI (Playwright Chromium, viewport 1280×900, `http://localhost:3000`):

```text
landing   : / · h1="Nonton anime, tanpa ribet." · aksi "Tonton sekarang -> /anime", "Lihat fungsi -> #fungsi"
            stats 120 / 9 / 16 · poster=4 · fitur=6 · bodyBg=rgb(32, 33, 38) · header sticky
katalog   : /anime · 9 rak · 148 kartu · "120 judul unik dalam 9 rak"
search    : /anime?q=naruto · 18 kartu · pertama "BORUTO: NARUTO NEXT GENERATIONS"
detail    : /anime/tv/31910 · "Naruto Shippuden" · sinopsis 495 char · 3 genre · 20 musim · S1 32 episode
player tv : status="Memutar" · readyState=4 · 1404x1089 · duration=1386.475s · currentTime=2.96s ·
            paused=false · 7 track subtitle · 15 request /api/stream · 4.665.280 byte segmen
subtitle  : pilih "Off" → 0 track showing; pilih index 2 → track "German" showing
musim     : ganti ke musim 2 → 21 episode, panel pemutar di-reset
film      : /anime/movie/129 · "Spirited Away" · tombol "Tonton film" · status="Memutar" ·
            readyState=4 · 1920x1080 · duration=7512.162s · currentTime=2.96s · paused=false ·
            30 track · 56 request /api/stream · 14.666.240 byte segmen
navigasi  : nav "Katalog" → /anime · nav "Beranda" → /
mobile    : viewport 390×844 → scrollWidth 390 = innerWidth 390 (tanpa overflow horizontal)
console   : consoleErrors=0 · pageErrors=0 · badResponses=0
```

Proxy stream diuji lewat port web (`http://localhost:3000`, hasil lengkap di `output/semua.json` → `web.streamProof`):

```text
master m3u8  : HTTP 200 · application/vnd.apple.mpegurl · 2149 byte · ditulis ulang ke /api/stream?url=
child m3u8   : HTTP 200 · 211661 byte · 326 segmen
segmen .ts   : HTTP 200 · video/mp2t · 466616 byte · byte pertama 0x47 (MPEG-TS sync)
subtitle .vtt: HTTP 200 · text/vtt; charset=utf-8 · 15387 byte · diawali WEBVTT

$ ffmpeg -protocol_whitelist file,http,https,tcp,tls -i "http://localhost:3000/api/stream?url=<master.m3u8>" -t 4 -c copy ff_test.mp4
ffmpeg_exit=0

$ ffprobe -v error -show_entries format=duration:stream=codec_name,codec_type,width,height -of json ff_test.mp4
duration=4.07s · size=502746 · video h264 1404x1080 · audio aac
```

Semua output JSON (CLI `all`, QA web, bukti proxy stream, environment) digabung di satu file: `output/semua.json` (265.8 KB, field terakhir `"author": "zeprhx"`).

Galeri tangkapan layar semua tampilan (17 gambar desktop + mobile, dengan teks tiap tampilan): `output/tampilan/index.html` — juga disajikan di `http://localhost:3000/tampilan/index.html` saat server web berjalan.
