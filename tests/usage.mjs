import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {onRequest as collect} from '../functions/usage.js';
import {onRequest as report} from '../functions/stats-avis.js';
import worker from '../analytics/purge.js';
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('../analytics/schema.sql',import.meta.url),'utf8'));
const db={prepare(source){
 const q=sql.prepare(source);
 let args=[];
 return {bind(...values){args=values;return this},first:()=>q.get(...args),
 all:()=>({results:q.all(...args)}),run:()=>({meta:q.run(...args)})};
},batch:items=>items.map(q=>q.run())};
assert(JSON.parse(readFileSync(new URL('../beta/_routes.json',import.meta.url))).include.includes('/usage'));
const origin='https://example.org',secret=crypto.randomUUID();
const env={ANALYTICS_DB:db,ANALYTICS_ENABLED:'yes',ANALYTICS_REVIEWED:'yes',ANALYTICS_NO_IP_RETENTION:'confirmed',ANALYTICS_ORIGIN:origin,
 AVIS_SECRET:secret,AVIS:{list:async()=>({list_complete:true,keys:[]})}};
const send=(metric,headers={},body)=>collect({env,request:new Request(origin+'/usage',{method:'POST',headers:{Origin:origin,'X-ParkLibre-Usage':metric,...headers},body})});
const read=(key=secret)=>report({env,request:new Request(origin+'/stats-avis',{method:'POST',headers:{Origin:origin,Authorization:'Bearer '+key}})});
assert.equal((await read('bad')).status,401);
assert.equal((await send('visit')).status,503);
await worker.scheduled(null,env);
assert.equal((await send('visit',{Origin:'https://other.invalid'})).status,403);
assert.equal((await send('visit',{},'x')).status,400);
assert.equal((await send('address')).status,400);
for(const metric of ['visit','search','route','route'])assert.equal((await send(metric)).status,204);
for(const header of ['DNT','Sec-GPC'])await send('visit',{[header]:'1'});
const data=await (await read()).json();
assert.equal(data.usage,'active');
assert.deepEqual(data.days.at(-1).usage,{visit:1,search:1,route:2});
sql.exec("UPDATE analytics_purge SET completed=unixepoch()-91000");
assert.equal((await send('visit')).status,503);
assert.equal((await (await read()).json()).usage,'paused');
sql.exec("INSERT INTO audience VALUES(date('now','-30 days'),'visit',10)");
await worker.scheduled(null,env);
assert.equal(sql.prepare('SELECT sum(n) AS n FROM audience').get().n,4);
env.ANALYTICS_ENABLED='no';
assert.equal((await send('visit')).status,404);
assert.equal((await (await read()).json()).usage,'off');
console.log('SQLite, accès privé, consentement et purge OK');
const probe=(method='HEAD',site=origin)=>collect({env,request:new Request(site+'/usage',{method})});
assert.equal((await probe()).status,204);
assert.equal((await probe('GET')).status,404);
assert.equal((await probe('HEAD','https://other.invalid')).status,404);
sql.exec("INSERT INTO audience VALUES(date('now','-35 days'),'visit',1)");
assert.equal((await probe()).status,503);
await worker.scheduled(null,env);
sql.exec('UPDATE analytics_purge SET completed=unixepoch()-91000');
assert.equal((await probe()).status,503);
sql.exec('DROP TABLE audience');
assert.equal((await probe()).status,503);

// Chaque garantie doit bloquer la collecte même si toutes les autres sont actives.
for(const key of ['ANALYTICS_REVIEWED','ANALYTICS_NO_IP_RETENTION','ANALYTICS_ORIGIN']){
 const settings={...env,ANALYTICS_ENABLED:'yes'};
 delete settings[key];
 let queried=false;
 settings.ANALYTICS_DB={prepare(){queried=true;throw Error('unexpected query')}};
 for(const method of ['GET','POST']){
  const request=new Request(origin+'/usage',{method,headers:{Origin:origin,'X-ParkLibre-Usage':'visit'}});
  assert.equal((await collect({request,env:settings})).status,404,key);
 }
 assert.equal(queried,false,key);
}
console.log('Blocage sans confirmation de confidentialité OK');
