// Rejouer deux séries de réponses brutes, sans requête réseau.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {join} from 'node:path';
import {normalizeRegional} from '../parklibre-live.mjs';

const [before,after,utc]=process.argv.slice(2);
const now=Date.parse(utc);
if(!before||!after||!utc?.endsWith('Z')||!Number.isFinite(now))
 throw Error('Usage: node scripts/controle-horloges.mjs ancien nouveau instant-UTC-Z');

for(const [city,fields] of Object.entries({
 Lille:r=>[r.properties.id,r.properties.dtdate],
 Poitiers:r=>[r.Id,r.Dernière_mise_à_jour_Base],
 Strasbourg:r=>[r.idsurfs,r.ts]
})){
 function snapshot(dir){
  const bytes=readFileSync(join(dir,city));
  const doc=JSON.parse(bytes.readUInt16BE()===0x1f8b?gunzipSync(bytes):bytes);
  const rows=doc.features??doc.results;
  if(!rows?.length)throw Error(city+' vide');
  const ids=new Set();
  for(const row of rows){
   const [id]=fields(row);
   if(id==null||!String(id).trim()||ids.has(String(id)))throw Error(city+' ID invalide ou dupliqué '+id);
   ids.add(String(id));
  }
  return {rows,ids};
 }
 const old=snapshot(before), current=snapshot(after);
 const added=[...current.ids].filter(id=>!old.ids.has(id));
 const removed=[...old.ids].filter(id=>!current.ids.has(id));
 const stats={city,total:current.ids.size,added,removed,future:0,invalidDate:0,excluded:[],counts:0};
 for(const row of current.rows){
  const [id,time]=fields(row);
  const stamp=Date.parse(time);
  if(!Number.isFinite(stamp))stats.invalidDate++;
  if(stamp>now)stats.future++;
  const site=normalizeRegional(city,row,now);
  if(!site)stats.excluded.push(id);
  if(site?.free!=null){
   stats.counts++;
   if(stamp>now||!Number.isFinite(stamp)||site.invalidClock)process.exitCode=1;
  }
 }
 console.log(JSON.stringify(stats));
}
