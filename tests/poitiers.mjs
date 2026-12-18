import assert from 'node:assert/strict';
import {poitiersPrice} from '../beta/parklibre-live-map.mjs';
import {siteInventory} from '../beta/parklibre-live.mjs';
import model from '../beta/parking-model.js';
const sites=siteInventory('Poitiers');
function quote(id,minutes,date='2026-12-21',time='10:00',change={}){
 const p=sites.find(p=>p.id==='Poitiers:'+id);
 const stay=model.plannedStay(date,time,minutes);
 return poitiersPrice({...p,coords:[p.location.lat,p.location.lon],...change},minutes,stay,stay.start-30000);
}
for(const id of [0,1,2,3,9]){
 for(const [minutes,standard,notre] of [[10,.5,.4],[20,1,.8],[60,2,1.6],[180,6,4.8],[181,6.4,5.8],[240,7.6,8.8],[241,7.9,9.2],[480,12.4,15.2]]){
  assert.equal(quote(id,minutes),id===1?notre:standard);
 }
 assert.equal(quote(id,90,'2026-12-19'),id===9?null:0);
 assert.equal(quote(id,91,'2026-12-19'),null);
 for(const date of ['2026-12-20','2026-12-25','2027-01-04'])assert.equal(quote(id,60,date),null);
}
assert.equal(quote(12,60),null);
assert.equal(quote(0,60,'2026-12-31','18:00'),2);
assert.equal(quote(0,60,'2026-12-31','18:01'),null);
assert.equal(quote(0,60,'2026-12-21','10:00',{name:'Autre'}),null);
