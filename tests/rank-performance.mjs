import {scoreEntries} from '../parklibre-live.mjs';
import assert from 'node:assert/strict';
// Benchmark only, never application data.
const rows=Array.from({length:100},(_,i)=>({d:i%19,price:null,p:{free:i%7?i%11:null,status:i%7?'available':'unknown'}}));
const available=rows.filter(x=>x.p.status==='available');
const old=()=>{for(const a of rows)a.score=available.reduce((s,b)=>s+Number(b.d<a.d)+Number(b.p.free>a.p.free),0)};
const current=()=>scoreEntries(rows,false);
old();
const expected=rows.map(a=>a.score);
current();
assert.deepEqual(rows.map(a=>a.score),expected);
for(const run of [old,current]){
 for(let i=0;i<500;i++)run();
 const times=[];
 for(let i=0;i<7;i++){
  const start=performance.now();
  for(let n=0;n<1000;n++)run();
  times.push(performance.now()-start);
 }
 console.log(run.name,'median ms per 1000',times.sort((a,b)=>a-b)[3].toFixed(2));
}
