import assert from 'node:assert/strict';
import {loadBordeaux} from '../beta/parklibre-live.mjs';

async function run(count,change=()=>{}){
 const offsets=[];
 const [batch]=await loadBordeaux(async url=>{
  const params=new URL(url).searchParams;
  assert.equal(params.get('order_by'),'gid');
  const start=Number(params.get('offset'));
  offsets.push(start);
  const page={total_count:count,results:Array.from({length:Math.min(count-start,100)},(_,i)=>({gid:start+i+1}))};
  if(start)change(page);
  return {ok:true,json:async()=>page};
 });
 return {batch,offsets};
}
for(const count of [1,100,101,200,201]){
 const {batch,offsets}=await run(count);
 assert.equal(batch.value.at(-1).id,'bordeaux:'+count);
 assert.deepEqual(offsets,Array.from({length:Math.ceil(count/100)},(_,i)=>100*i));
}
for(const change of [p=>p.results.pop(),p=>p.total_count++,p=>p.results[0].gid='1']){
 const {batch}=await run(101,change);
 assert.match(batch.reason.message,/incomplet/);
}
