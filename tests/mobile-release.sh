#!/usr/bin/env bash
# Run from any directory. Requires Python 3, Node, Playwright and local browsers.
set -eu
cd "$(dirname "$0")/.."
port="${PARKLIBRE_TEST_PORT:-8795}"
export BASE="http://127.0.0.1:$port/"
python3 -m http.server "$port" --bind 127.0.0.1 --directory beta >/dev/null 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for i in {1..50}; do
  kill -0 "$server" || exit 1
  if curl -fs "$BASE" >/dev/null; then break; fi
  sleep .1
done
kill -0 "$server"
node tests/validite-tarifs.mjs
node tests/pages-release.mjs
for test in recherche-locale choix-mobile destinations budget services-mobile poitiers detour adresses rochelle-offline compact groupes-live duo-repli nantes-janvier metpark flux-vide code-bilan; do
  echo "$test"
  node "tests/$test.cjs"
done
