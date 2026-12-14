#!/usr/bin/env bash
# One pass for a user timer. Never publish from a replay.
set -eu
cd "$(dirname "$0")/.."
unset PL_CAPTURE PL_DB
mkdir -p .collecte
exec 9>.collecte/collector.lock
flock -n 9 || exit 0
status=0
node --use-env-proxy scripts/history.mjs || status=1
if [[ ${PL_PUBLISH:-0} == 1 ]]; then
  python3 scripts/archive-history.py || status=1
fi
exit "$status"
