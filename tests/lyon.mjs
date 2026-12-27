import assert from 'node:assert/strict';
import {lyonPrice} from '../beta/parklibre-live-map.mjs';
import model from '../beta/parking-model.js';
const halles={id:'Lyon:LPA0703',name:'Parking LPA Les Halles',coords:[45.76287,4.85133]};
const cordeliers={id:'Lyon:LPA0702',name:'Parking LPA Cordeliers',coords:[45.764463,4.837211]};
const p0={id:'Lyon:LPA0749',name:'Parking LPA Cité Internationale P0',coords:[45.7841,4.8501]};
function quote(p,time,minutes,date='2026-12-21'){
 const stay=model.plannedStay(date,time,minutes);
 return lyonPrice(p,minutes,stay,stay.start-30000);
}
for(const [p,hour,cap] of [[halles,3.2,7.2],[cordeliers,3.4,7.7],[p0,3.2,7.2]]){
 assert.equal(quote(p,'09:00',60),hour);
 assert.equal(quote(p,'20:00',60),hour);
 assert.equal(quote(p,'23:30',180),cap);
 assert.equal(quote(p,'06:00',180),cap);
 assert.equal(quote(p,'06:01',180),null);
 for(const date of ['2026-12-25','2027-01-04'])assert.equal(quote(p,'10:00',60,date),null);
 for(const change of [{name:'Autre'},{coords:[0,0]},{conflict:true}])assert.equal(quote({...p,...change},'10:00',60),null);
}
assert.equal(quote(halles,'10:00',20),1.6);
assert.equal(quote(p0,'19:00',180),7.2);
assert.equal(quote(halles,'19:00',180),null);
assert.equal(quote(cordeliers,'21:00',135),7.65);

// Accumulate each started quarter independently of the calculator's rounding.
for(const [site,cents,nightCap,evening] of [[halles,80,720,20],[cordeliers,85,770,20],[p0,80,720,19]]){
 let total=0;
 for(let minute=1;minute<=480;minute++){
  if((minute-1)%15===0)total+=cents;
  for(const [time,expected] of [['09:00',total],['21:00',Math.min(total,nightCap)]]){
   assert.equal(quote(site,time,minute),expected/100,site.id+' '+time+' '+minute);
  }
 }
 for(const time of ['08:45',(evening-1)+':45']){
  for(const minutes of [14,15,16]){
   assert.equal(quote(site,time,minutes),minutes<=15?cents/100:null,site.id+' '+time+' '+minutes);
  }
 }
}
