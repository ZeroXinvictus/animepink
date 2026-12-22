#!/usr/bin/env bash
# start.sh — jalankan API malz.js (:4174) + web UI Next.js (:3000)
# author: zeprhx
set -euo pipefail
BASE="$(cd "$(dirname "$0")" && pwd)"

node "$BASE/malz.js" serve 4174 > /tmp/animepink-api.log 2>&1 &
API_PID=$!

cd "$BASE/web"
[ -d .next ] || npm run build
./node_modules/.bin/next start -p 3000 > /tmp/animepink-web.log 2>&1 &
WEB_PID=$!

echo "web http://localhost:3000 | api http://localhost:4174"
trap 'kill "$API_PID" "$WEB_PID" 2>/dev/null || true' EXIT INT TERM
wait
