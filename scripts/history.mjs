// Server-side only. One writer, no application logs or user identifiers.
import {DatabaseSync} from 'node:sqlite';
import {mkdirSync,readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {loadRegional,loadNantes,loadBordeaux} from '../parklibre-live.mjs';

const path=process.env.PL_DB||'.collecte/occupation.sqlite';
mkdirSync(dirname(path),{recursive:true});
const db=new DatabaseSync(path);
db.exec(`PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS observation(
 city TEXT, id TEXT, observed INTEGER, collected INTEGER, free INTEGER, capacity INTEGER,
 PRIMARY KEY(city,id,observed), CHECK(free>=0 AND free<=capacity AND capacity>0));
CREATE TABLE IF NOT EXISTS attempt(city TEXT PRIMARY KEY,stamp INTEGER);`);
const insert=db.prepare('INSERT OR IGNORE INTO observation VALUES(?,?,?,?,?,?)');
const sources={Grenoble:f=>loadRegional('Grenoble',f),Lyon:f=>loadRegional('Lyon',f),Nantes:loadNantes,Bordeaux:loadBordeaux};
const replay=process.env.PL_CAPTURE;
const fetcher=replay?async url=>{
 const name=url.includes('mobilites-m.fr')?'Grenoble':url.includes('nantesmetropole')?url.split('/').at(-2):url.includes('grandlyon')?'Lyon':'Bordeaux';
 return {ok:true,json:async()=>JSON.parse(readFileSync(join(replay,name+'.json'),'utf8'))};
}:fetch;
const reserve=db.prepare(`INSERT INTO attempt VALUES(?,?) ON CONFLICT(city) DO UPDATE SET stamp=excluded.stamp
 WHERE attempt.stamp<=excluded.stamp-300000`);
for(const [city,load] of Object.entries(sources)){
 if(!replay&&!reserve.run(city,Date.now()).changes)continue;
 const batches=await load(fetcher);
 const now=Date.now();
 let added=0;
 db.exec('BEGIN IMMEDIATE');
 try{
  for(const batch of batches){
   if(batch.status!=='fulfilled'){console.error(city,batch.reason.message);process.exitCode=1;continue}
   const ids=new Set();
   const duplicate=new Set();
   for(const p of batch.value){if(ids.has(p.id))duplicate.add(p.id);ids.add(p.id)}
   for(const p of batch.value){
    const t=Date.parse(p.updatedAt);
    if(!/(Z|[+-][0-9]{2}:[0-9]{2})$/.test(p.updatedAt)||duplicate.has(p.id)||!['available','full'].includes(p.status)||!Number.isFinite(t)||
     t>now||now-t>900000||!Number.isSafeInteger(p.free)||!Number.isSafeInteger(p.capacity))continue;
    added+=insert.run(city,p.id,t,now,p.free,p.capacity).changes;
   }
  }
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e}
 console.log(city,'+',added);
}
db.prepare('DELETE FROM observation WHERE observed<?').run(Date.now()-90*86400000);
console.table(db.prepare('SELECT city,count(*) samples,count(DISTINCT id) sites FROM observation GROUP BY city').all());
db.close();
