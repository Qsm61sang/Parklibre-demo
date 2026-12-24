#!/usr/bin/env bash
# Cloudflare Pages integration check with temporary local KV only.
set -eu
cd "$(dirname "$0")/.."
temp=$(mktemp -d)
export AVIS_SECRET=$(node -p 'crypto.randomUUID()')
export LOCAL_PORT=${LOCAL_PORT:-8798}
export WRANGLER_SEND_METRICS=false
"${WRANGLER:-wrangler}" pages dev beta --ip 127.0.0.1 --port "$LOCAL_PORT" --kv AVIS --persist-to "$temp" --binding "AVIS_SECRET=$AVIS_SECRET" --compatibility-date 2026-01-01 >"$temp/server.log" 2>&1 &
pid=$!
cleanup(){
 kill "$pid" 2>/dev/null || true
 wait "$pid" 2>/dev/null || true
 node -e "require('node:fs').rmSync(process.argv[1],{recursive:true,force:true})" "$temp"
}
trap cleanup EXIT
for i in {1..100}; do
 kill -0 "$pid"
 if grep -q "Ready on http://127.0.0.1:$LOCAL_PORT" "$temp/server.log"; then break; fi
 sleep .2
done
grep -q "Ready on http://127.0.0.1:$LOCAL_PORT" "$temp/server.log"
node --input-type=module <<'JS'
import assert from 'node:assert/strict';
const origin='http://127.0.0.1:'+process.env.LOCAL_PORT;
const read=path=>fetch(origin+path,{redirect:'error'});
const post=(path,headers)=>fetch(origin+path,{method:'POST',headers:{Origin:origin,...headers},redirect:'error'});
const page=await read('/');
assert.equal(page.status,200);
assert.equal(page.headers.get('x-frame-options'),'DENY');
assert.equal((await (await read('/avis')).json()).code,'ready');
assert.equal((await post('/stats-avis',{})).status,401);
assert.equal((await post('/avis',{'X-ParkLibre-Vote':'oui'})).status,201);
const report=await post('/stats-avis',{Authorization:'Bearer '+process.env.AVIS_SECRET});
assert.equal(report.status,200);
const data=await report.json();
assert.equal(data.oui,1);
assert.equal(data.days.length,30);
console.log('Pages OK · en-têtes, avis, accès privé et bilan sur 30 jours');
JS
