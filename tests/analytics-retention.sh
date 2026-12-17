#!/usr/bin/env bash
# Vérifier le Worker de purge en l'absence de visites et de consultations.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
wd=$(mktemp -d)
cp analytics/{purge.js,retention.js,schema.sql} "$wd/"
node analytics/mobile-purge.mjs --worker > "$wd/purge.js"
sed 's/REMPLACER_PAR_UUID_D1/00000000-0000-0000-0000-000000000001/' analytics/wrangler.example.toml > "$wd/wrangler.toml"
cd "$wd"
export WRANGLER_SEND_METRICS=false WRANGLER_HIDE_BANNER=true
unset CLOUDFLARE_API_TOKEN CLOUDFLARE_API_KEY CLOUDFLARE_ACCOUNT_ID
sql(){ wrangler d1 execute ANALYTICS_DB --local --json --command="$1"; }
sql "$(cat schema.sql)" >/dev/null
sql "INSERT INTO audience VALUES(date('now','-31 days'),'v.phone',99),
 (date('now','-30 days'),'s.lyon',10),(date('now','-29 days'),'r.walk',3),
 (date('now'),'v.phone',12)" >/dev/null
wrangler dev --local --test-scheduled --ip 127.0.0.1 --port 18932 >worker.log 2>&1 &
server=$!
cleanup(){ kill "$server" 2>/dev/null || true; wait "$server" || true; }
trap cleanup EXIT
for i in {1..40}; do
 kill -0 "$server"
 if grep -q 'Ready on.*18932' worker.log; then
  for pass in 1 2; do
   curl --noproxy '*' -fsS 'http://127.0.0.1:18932/__scheduled?cron=5+0+*+*+*' >/dev/null
  done
  cleanup
  trap - EXIT
  sql "SELECT metric,n FROM audience ORDER BY day" | node -e '
   const rows=JSON.parse(require("fs").readFileSync(0,"utf8"))[0].results;
   require("assert/strict").deepEqual(rows,[{metric:"r.walk",n:3},{metric:"v.phone",n:12}]);'
  sql "SELECT COUNT(*) AS n FROM analytics_purge WHERE completed BETWEEN unixepoch()-120 AND unixepoch()" | node -e '
   require("assert/strict").equal(JSON.parse(require("fs").readFileSync(0,"utf8"))[0].results[0].n,1);'
  echo 'Purge D1 locale OK, deux passages sans trafic'
  exit 0
 fi
 sleep 0.5
done
echo "Démarrage à vérifier dans $wd/worker.log" >&2
exit 1
