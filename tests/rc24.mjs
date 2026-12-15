import assert from 'node:assert/strict';
import {onRequestGet} from '../functions/larochelle.json.js';
import {normalizeRegional} from '../parklibre-live.mjs';
const original=globalThis.fetch;
const header='id,nom,ylat,xlong,date_comptage,nb_places,nb_places_disponibles\n';
const row='17300-P-001,"Test, parking",46.15,-1.15,2026-07-01 12:00:00.0,10,';
async function run(text){
 globalThis.fetch=async()=>new Response(header+text);
 return onRequestGet();
}
const now=Date.parse('2026-07-01T10:01Z');
try{
 for(const [count,status] of [['0','full'],['2','available'],['','unknown'],['11','unknown'],['-1','unknown']]){
  const [r]=(await (await run(row+count)).json()).results;
  assert.equal(r.name,'Test, parking');
  assert.equal(normalizeRegional('La Rochelle',r,now).status,status);
  assert.equal(normalizeRegional('La Rochelle',r,now+900000).status,'unknown');
 }
 for(const date of ['2026-10-25 02:30:00','2026-03-29 02:30:00','2099-01-01 12:00:00']){
  const [r]=(await (await run(row.replace('2026-07-01 12:00:00',date)+'1')).json()).results;
  assert.equal(r.free,null);
 }
 assert.equal((await run(row+'1\n'+row+'2')).status,503);
 assert.equal((await run('<html>')).status,503);
 const quoted=row.replace('Test, parking','Test ""Nord"", parking');
 const parsed=await (await run('\r\n'+quoted+'3\r\n')).json();
 assert.equal(parsed.results[0].name,'Test "Nord", parking');
 assert.equal(parsed.results[0].free,3);
 for(const malformed of [row+'2,extra',row.replace('Test, parking"', 'Test, parking')+'2',row.replace('"Test, parking"','Test"Nord')+'2']){
  assert.equal((await run(malformed)).status,503);
 }
 for(const body of [header.replace('date_comptage','id')+row+'2',header.replace('nb_places,','autre,')+row+'2','<html>Erreur</html>']){
  globalThis.fetch=async()=>new Response(body);
  assert.equal((await onRequestGet()).status,503);
 }
 console.log('CSV OK');
}finally{globalThis.fetch=original}
