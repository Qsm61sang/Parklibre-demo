import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import assert from 'node:assert/strict';
import {onRequest} from '../functions/analytics.js';
import purge from '../analytics/purge.js';
const db=new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('../analytics/schema.sql',import.meta.url),'utf8'));
const env={
 ANALYTICS_DB:{
  prepare(sql){
   const stmt=db.prepare(sql);
   let values=[];
   return {bind(...args){values=args;return this},run(){return {results:stmt.all(...values)}}};
  },
  async batch(statements){
   db.exec('BEGIN');
   try{const results=statements.map(s=>s.run());db.exec('COMMIT');return results}
   catch(e){db.exec('ROLLBACK');throw e}
  }
 },
 ANALYTICS_SECRET:randomBytes(32).toString('hex'),ANALYTICS_ORIGIN:'https://park.test'
};
const origin=env.ANALYTICS_ORIGIN;
const auth={Authorization:'Bearer '+env.ANALYTICS_SECRET};
const metric={'X-ParkLibre-Metric':'v.phone'};
function call(headers={},config=env,options={},path='/analytics'){
 return onRequest({request:new Request(origin+path,{method:'POST',headers:{Origin:origin,...headers},...options}),env:config});
}
const status=async(promise,code)=>assert.equal((await promise).status,code);
await status(call(metric),404);
await status(call(auth,{}),404);
await status(call(auth,{...env,ANALYTICS_SECRET:''}),401);
await status(call({...auth,Origin:'https://else.test'}),403);
await status(call(auth,env,{method:'GET'}),405);
await status(call(auth,env,{},'/analytics?x=1'),403);
await status(call({Authorization:'Bearer '+'0'.repeat(64)}),401);
assert.equal((await (await call(auth)).json()).active,false);
assert.deepEqual((await (await call(auth)).json()).purge,{recent:false,last:null});
await purge.scheduled(null,env);
const disabledReport=await (await call(auth)).json();
assert.equal(disabledReport.active,false);
assert.equal(disabledReport.purge.recent,true);
assert.match(disabledReport.purge.last,/^\d{4}-/);
db.exec('DROP TABLE analytics_purge');
env.ANALYTICS_ENABLED='yes';
await status(call(metric),404);
env.ANALYTICS_REVIEWED='yes';
await status(call(metric),404);
assert.equal((await (await call(auth)).json()).active,false);
env.ANALYTICS_NO_IP_RETENTION='confirmed';
await status(call(metric,{...env,ANALYTICS_REVIEWED:'no'}),404);
await status(call(metric),503);
assert.equal((await (await call(auth)).json()).purgeBlocked,true);
await purge.scheduled(null,env);
for(const offset of [-90001,3600]){
 db.prepare('UPDATE analytics_purge SET completed=unixepoch()+?').run(offset);
 await status(call(metric),503);
 assert.equal((await (await call(auth)).json()).purgeBlocked,true);
}
await purge.scheduled(null,env);
assert.equal((await (await call(auth)).json()).active,true);
await status(call(metric,{...env,ANALYTICS_SECRET:''}),404);
await status(call(metric,{...env,ANALYTICS_ORIGIN:'https://preview.test'}),404);
await status(call({...metric,'Sec-Fetch-Site':'cross-site'}),403);
await status(call({...metric,Origin:'null'}),403);
await status(call(metric,env,{body:'texte'}),400);
await status(call({...metric,DNT:'1'}),204);
await status(call({...metric,'Sec-GPC':'1'}),204);
for(const value of ['s.rue du port','s.48.858','s.__proto__','v.phone,s.paris','r.drive?url','s.75001','v.iphone16','']){
 await status(call({'X-ParkLibre-Metric':value}),400);
}
assert.equal(db.prepare('SELECT count(*) n FROM audience').get().n,0);
const run=code=>call({'X-ParkLibre-Metric':code,'CF-Connecting-IP':'192.0.2.1','User-Agent':'exemple privé',Cookie:'session=private'});
await status(run('v.phone'),204);
await Promise.all(Array.from({length:15},()=>status(run('s.paris'),204)));
for(const code of ['s.angers','s.parking','s.charge','r.ign','r.drive','r.walk'])await status(run(code),204);
db.exec("INSERT INTO audience VALUES(date('now','-30 days'),'v.phone',99),(date('now','-29 days'),'v.phone',1)");
const response=await call(auth);
assert.equal(response.status,200);
assert.match(response.headers.get('Cache-Control'),/no-store/);
assert(!response.headers.has('Set-Cookie'));
const data=await response.json();
assert.equal(data.days.length,30);
assert.equal(data.days[0].v,1);
assert.deepEqual(data.devices,[{label:'Téléphone',n:2}]);
assert.equal(data.days.at(-1).s,18);
assert.equal(data.days.at(-1).r,3);
assert.deepEqual(data.towns,[{label:'Paris',n:15}]);
assert.doesNotMatch(JSON.stringify(data),/Angers|192\.0|private|exemple/);
assert.deepEqual(db.prepare('PRAGMA table_info(audience)').all().map(row=>row.name),['day','metric','n']);
db.exec("INSERT INTO audience VALUES(date('now','-31 days'),'s.paris',1)");
await purge.scheduled(null,env);
assert.equal(db.prepare("SELECT count(*) n FROM audience WHERE day<date('now','-29 days')").get().n,0);
await status(call(auth,{...env,ANALYTICS_DB:{}}),503);
console.log('Analytics · contrôles d’accès, compteurs SQLite, confidentialité et purge OK');
await status(call(auth,{...env,ANALYTICS_ORIGIN:' '+origin+'/\n'}),200);
for(const suffix of ['/path','?x=1','#x','.example.org']){
 await status(call(auth,{...env,ANALYTICS_ORIGIN:origin+suffix}),404);
}
const testOrigin='https://parklibre-analytics-test.pages.dev';
const diagnose=config=>onRequest({request:new Request(testOrigin+'/analytics?configuration'),env:config});
assert.deepEqual(await (await diagnose({})).json(),{origin:false,d1:false});
const health=await (await diagnose({...env,ANALYTICS_ORIGIN:testOrigin})).json();
if("cron" in health){assert.equal(typeof health.cron,"boolean");delete health.cron}
assert.deepEqual(health,{origin:true,d1:true});
await status(call(auth,env,{method:'GET'},'/analytics?configuration'),405);
