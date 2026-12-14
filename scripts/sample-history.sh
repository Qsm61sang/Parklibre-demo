#!/usr/bin/env bash
# Run from the repository root. Stop with Ctrl+C.
set -eu
unset PL_CAPTURE
while true; do
  date -u
  node --use-env-proxy scripts/history.mjs || echo 'Collecte incomplète' >&2
  sleep 900
done
