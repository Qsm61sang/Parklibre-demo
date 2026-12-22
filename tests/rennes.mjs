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
 assert.equal(quote('10:00',60,'2027-01-04'),name==='Kennedy'?null:day);
 assert.equal(quote('10:00',60,'2027-02-01'),null);
 assert.equal(quote('10:00',60,'2027-01-01'),null);
 assert.equal(quote('23:30',60,'2026-12-31'),null);
 assert.equal(quote('10:00',60,'2026-12-21',{coords:[0,0]}),null);
 if(name==='Kennedy'){
  assert.equal(quote('10:00',30),0);
  assert.equal(quote('10:00',90),null);
 }
}
import prices from './cpark-janvier.json' with {type:'json'};
import {nextTariffCheck} from '../beta/parklibre-live-map.mjs';
assert.equal(prices.length,18);
for(const [name,time,cents] of prices){
 const [id,,lat,lon]=rows.find(row=>row[1]===name);
 assert.equal(cents.length,7);
 for(const [index,minutes] of [15,30,60,90,120,180,240].entries()){
  const stay=model.plannedStay('2027-01-04',time,minutes);
  const price=rennesPrice({id:'Rennes Citédia:'+id,name,coords:[lat,lon]},minutes,stay,stay.start-60000);
  assert.equal(price,cents[index]/100,name+' '+time+' '+minutes);
 }
}
const jan=Date.parse('2027-01-04T10:00:00+01:00');
assert.equal(nextTariffCheck('Rennes Citédia',jan),jan+60000);
assert.equal(nextTariffCheck('Lille',jan),Infinity);
