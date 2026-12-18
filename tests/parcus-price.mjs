import assert from 'node:assert/strict';
import {parcusPrice,lillePrice} from '../beta/parklibre-live-map.mjs';
import {siteInventory} from '../beta/parklibre-live.mjs';
import model from '../beta/parking-model.js';
const sites=siteInventory('Strasbourg').map(p=>({...p,coords:[p.location.lat,p.location.lon]}));
function quote(id,minutes,time='10:00',date='2026-12-21',change={}){
 const p=sites.find(p=>p.id.startsWith('Strasbourg:'+id+'_'));
 const stay=model.plannedStay(date,time,minutes);
 return parcusPrice({...p,...change},minutes,stay,stay.start-30000);
}
for(const [id,hour,four] of [[1375,2,7.6],[1377,2,7.6],[1385,2,7.2],[1386,2,7.2],[1382,2.4,8.8],[1390,1,6.2],[1383,3.2,12.8],[1378,3.2,12.8],[2413,1.6,6.4],[1703,1.6,4.6]]){
 assert.equal(quote(id,60),hour);
 assert.equal(quote(id,240),four);
}
for(const id of [1382,1390])assert.equal(quote(id,30),0);
assert.equal(quote(1382,45),1.8);
assert.equal(quote(1390,45),.5);
for(const [time,price] of [['06:59',null],['07:00',2],['19:00',2],['19:01',null]])assert.equal(quote(1375,60,time),price);
assert.equal(quote(1703,60,'20:00'),1.6);
assert.equal(quote(1375,20),null);
for(const date of ['2026-12-25','2026-12-26','2027-01-04'])assert.equal(quote(1375,60,'10:00',date),null);
for(const change of [{name:'Autre'},{coords:[0,0]},{conflict:true}])assert.equal(quote(1375,60,'10:00','2026-12-21',change),null);
for(const [id,evening,night] of [[1375,2,2],[1377,2,2],[1385,2,2],[1386,2,2],[1382,null,null],[1390,2,2],[1383,4,2],[1378,4,2],[2413,4,4],[1703,2,2]]){
 assert.equal(quote(id,180,'23:00'),evening);
 assert.equal(quote(id,180,'02:00'),night);
 assert.equal(quote(id,180,'23:01'),null);
 assert.equal(quote(id,180,'04:01'),null);
}
assert.equal(quote(1375,60,'00:30'),2);
assert.equal(quote(1375,30,'20:00'),null);
assert.equal(quote(1375,180,'23:00','2026-12-26'),null);
assert.equal(quote(1703,180,'20:00'),null);
assert.equal(quote(1703,180,'21:00'),2);
for(const [id,expected] of [['LIL0001',7],['LIL0009',6.2],['LIL0014',5.7],['LIL0005',null]]){
 const site=siteInventory('Lille').find(p=>p.id==='Lille:'+id);
 const p={...site,coords:[site.location.lat,site.location.lon]};
 for(const [minutes,time,price] of [[180,'16:00',expected],[180,'16:01',null],[120,'10:00',null]]){
  const stay=model.plannedStay('2026-12-21',time,minutes);
  assert.equal(lillePrice(p,minutes,stay,stay.start-30000),price);
  assert.equal(lillePrice({...p,name:'Autre'},minutes,stay,stay.start-30000),null);
 }
}
