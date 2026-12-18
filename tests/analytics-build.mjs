import {execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
const out=mkdtempSync(tmpdir()+'/pl-test-')+'/site';
const config={ANALYTICS_ORIGIN:'https://park.test',ANALYTICS_REVIEWED:'yes',
 ANALYTICS_NO_IP_RETENTION:'confirmed',ANALYTICS_CONTROLLER:'Test & Démo',
 ANALYTICS_CONTACT:'test@park.test',ANALYTICS_TRANSFERS:'Données fictives uniquement'};
function build(extra){
 execFileSync(process.execPath,['analytics/build.mjs',out],{env:{...config,...extra},stdio:'pipe'});
}
for(const key of Object.keys(config)){
 assert.throws(()=>build({[key]:''}));
 assert(!existsSync(out));
}
assert.throws(()=>build({ANALYTICS_CONTROLLER:'<script>'}));
assert.throws(()=>build({ANALYTICS_CONTACT:'invalide'}));
build({ANALYTICS_SECRET:'never-publish'});
const notice=readFileSync(out+'/confidentialite-analytics.html','utf8');
assert.match(notice,/Test &amp; Démo/);
assert.doesNotMatch(notice,/never-publish|<script/i);
assert.match(readFileSync(out+'/index.html','utf8'),/https:\/\/park.test\/confidentialite-analytics/);
for(const file of ['analytics-cle.html','analytics-purge.html']){
 assert(!existsSync(out+'/'+file),file);
}
for(const file of ['index.html','analytics-admin.html','analytics-admin.js','sw.js']){
 assert(!readFileSync(out+'/'+file,'utf8').includes('never-publish'),file);
}
assert.match(readFileSync(out+'/sw.js','utf8'),/-audience-/);
assert.doesNotMatch(readFileSync('beta/index.html','utf8'),/setupAudience|X-ParkLibre-Metric/);
console.log(out);
