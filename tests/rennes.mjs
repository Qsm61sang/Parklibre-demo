import assert from 'node:assert/strict';
import rows from './rennes-fixtures.json' with {type:'json'};
import {rennesPrice} from '../beta/parklibre-live-map.mjs';
import model from '../beta/parking-model.js';
for(const [id,name,lat,lon,day,night] of rows){
 function quote(time,minutes=60,date='2026-12-21',change={}){
  const stay=model.plannedStay(date,time,minutes);
  return rennesPrice({id:'Rennes Citédia:'+id,name,coords:[lat,lon],...change},minutes,stay,stay.start-30000);
 }
 assert.equal(quote('10:00'),day);
 assert.equal(quote('23:30'),night);
 assert.equal(quote('20:01'),null);
 assert.equal(quote('06:01'),null);
 assert.equal(quote('10:00',20),null);
 assert.equal(quote('10:00',60,'2027-01-04'),null);
 assert.equal(quote('10:00',60,'2026-12-21',{coords:[0,0]}),null);
 if(name==='Kennedy'){
  assert.equal(quote('10:00',30),0);
  assert.equal(quote('10:00',90),null);
 }
}
