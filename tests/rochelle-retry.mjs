import assert from 'node:assert/strict';
import {onRequestGet} from '../functions/larochelle.json.js';

const csv='id,nom,ylat,xlong,date_comptage,nb_places,nb_places_disponibles\n17300-P-002,Jean Moulin,46.15,-1.14,2026-01-01 12:00:00,100,20';
const original=globalThis.fetch;
try{
 for(const [first,last,expected,calls] of [
  [503,200,200,2],[502,503,503,2],[504,200,200,2],['network',200,200,2],
  [429,200,503,1],['later',200,503,1],['invalid',200,503,1],[200,200,200,1]
 ]){
  const signals=[];
  globalThis.fetch=async (_,options)=>{
   signals.push(options.signal);
   const code=signals.length===1?first:last;
   if(code==='network')throw new TypeError('network');
   if(code==='later')return new Response('',{status:503,headers:{'Retry-After':'60'}});
   if(code==='invalid')return new Response('<html>');
   return new Response(csv,{status:code});
  };
  const response=await onRequestGet();
  assert.equal(response.status,expected);
  assert.equal(signals.length,calls);
  assert.equal(new Set(signals).size,1);
  if(expected===200)assert.equal((await response.json()).results[0].free,20);
 }
}finally{globalThis.fetch=original}
