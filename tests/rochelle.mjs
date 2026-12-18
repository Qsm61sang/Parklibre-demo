import assert from 'node:assert/strict';
import {rochellePrice} from '../beta/parklibre-live-map.mjs';
import model from '../beta/parking-model.js';
const surface={id:'La Rochelle:17300-P-005',name:'Verdun (surface)',coords:[46.1627085,-1.1541917]};
const underground={id:'La Rochelle:17300-P-007',name:'Verdun',coords:[46.1625275,-1.1533092]};
function quote(p,minutes,time='09:00',date='2026-12-21'){
 const stay=model.plannedStay(date,time,minutes);
 return rochellePrice(p,minutes,stay,stay.start-30000);
}
for(const p of [surface,underground]){
 for(const [minutes,price] of [[30,0],[60,0],[90,1.1],[120,1.9],[150,2.7],[180,3.5],[240,4.7],[540,null]])
  assert.equal(quote(p,minutes),price);
 assert.equal(quote(p,120,'07:00'),null);
 assert.equal(quote(p,120,'09:00','2027-01-04'),null);
 assert.equal(quote(p,60,'09:00','2026-12-25'),null);
 for(const change of [{name:'Autre'},{coords:[0,0]},{conflict:true}])assert.equal(quote({...p,...change},60),null);
}
assert.equal(quote(surface,480),8);
assert.equal(quote(underground,480),7.9);
assert.equal(quote(surface,180,'23:00'),0);
assert.equal(quote(underground,180,'23:00'),null);
assert.equal(quote(underground,120,'23:00','2026-12-19'),1);
assert.equal(quote(underground,120,'01:00','2026-12-21'),1);
assert.equal(quote(underground,120,'01:00','2026-12-22'),null);
assert.equal(quote(surface,120,'19:00'),null);
