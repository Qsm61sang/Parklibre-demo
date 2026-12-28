const assert=require('node:assert/strict');
const {performance}=require('node:perf_hooks');
const {keepClosestStreet}=require('../beta/data-policy.js');
const all=rows=>rows.slice().sort((a,b)=>a.distance-b.distance).slice(0,100);
function bounded(rows){
 const out=[];
 for(const {item,distance} of rows)keepClosestStreet(out,item,distance);
 return out;
}
let seed=235;
const rows=Array.from({length:2500},(_,item)=>({item,distance:(seed=seed*16807%2147483647)%900}));
for(const n of [0,1,99,100,101,500,2500]){
 const sample=rows.slice(0,n);
 for(const data of [sample,all(sample),sample.slice().sort((a,b)=>b.distance-a.distance),sample.map(r=>({...r,distance:1}))])
  assert.deepEqual(bounded(data),all(data));
}
for(const fn of [all,bounded]){
 const times=[];
 for(let i=0;i<31;i++){
  const t=performance.now();
  for(let j=0;j<20;j++)fn(rows);
  times.push((performance.now()-t)/20);
 }
 console.log(fn.name,times.sort((a,b)=>a-b)[15]);
}
