#!/usr/bin/env bash
# Simulation sur boucle locale uniquement. Aucun déploiement.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
wd=$(mktemp -d)
cleanup(){
 if [[ -n ${server:-} ]]; then
  kill "$server" 2>/dev/null || true
  wait "$server" || true
 fi
 rm -rf -- "${wd:?}"
}
trap cleanup EXIT
export WRANGLER_SEND_METRICS=false WRANGLER_HIDE_BANNER=true
unset CLOUDFLARE_API_TOKEN CLOUDFLARE_API_KEY CLOUDFLARE_ACCOUNT_ID
cp -r functions analytics "$wd/"
export ANALYTICS_ORIGIN=https://localhost:18931
ANALYTICS_CONTROLLER=Simulation ANALYTICS_CONTACT=local@park.test \
 ANALYTICS_TRANSFERS=Simulation ANALYTICS_REVIEWED=yes ANALYTICS_NO_IP_RETENTION=confirmed \
 node analytics/build.mjs "$wd/beta"
testfile=$PWD/tests/analytics-local.cjs
cd "$wd"
cat > wrangler.toml <<'CONF'
name = "analytics-local"
pages_build_output_dir = "./beta"
compatibility_date = "2025-01-01"
[[d1_databases]]
binding = "ANALYTICS_DB"
database_name = "analytics-test"
database_id = "00000000-0000-0000-0000-000000000001"
CONF
node -e 'console.log("ANALYTICS_SECRET="+require("node:crypto").randomBytes(32).toString("hex"))' >.dev.vars
cat >>.dev.vars <<CONF
ANALYTICS_ORIGIN=$ANALYTICS_ORIGIN
ANALYTICS_ENABLED=yes
ANALYTICS_REVIEWED=yes
ANALYTICS_NO_IP_RETENTION=confirmed
CONF
wrangler d1 execute analytics-test --local --file analytics/schema.sql >d1.log 2>&1
# Simuler le dernier passage du planificateur uniquement dans cette base locale.
check=$(node --input-type=module -e 'import {createCheck,markCheck} from "./analytics/retention.js";console.log(createCheck+";"+markCheck)')
wrangler d1 execute analytics-test --local --command="$check" >>d1.log 2>&1
wrangler pages dev --local-protocol https --port 18931 --ip 127.0.0.1 >pages.log 2>&1 &
server=$!
for i in {1..60}; do
 kill -0 "$server"
 if grep -q 'Ready on' pages.log && curl --noproxy '*' -ksf "$ANALYTICS_ORIGIN/analytics-admin" >/dev/null; then
  node "$testfile"
  exit 0
 fi
 sleep 0.5
done
echo "Démarrage local impossible. Voir $wd/pages.log" >&2
exit 1
