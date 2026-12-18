import assert from 'node:assert/strict';
import {metparkDay} from '../beta/parklibre-live-map.mjs';
import model from '../beta/parking-model.js';
const p={id:'bordeaux:222',name:'Gambetta',coords:[44.84001,-0.58301],operatorUrl:'https://www.mtpk.fr/'};
const grand={id:'bordeaux:593',name:'Grand Parc',coords:[44.8632,-0.57851]};
function quote(minutes,change={},time='10:00',date='2026-12-21'){
 const stay=model.plannedStay(date,time,minutes);
 return metparkDay({...p,...change},minutes,stay,stay.start-30000);
}
for(const [duration,expected] of [[15,.8],[60,3.2],[180,9.6],[195,10.2],[240,12],[480,21.6],[495,null],[17,null]])
 assert.equal(quote(duration),expected);
for(const change of [{name:'Autre'},{coords:[0,0]},{operatorUrl:'https://example.invalid/'},{id:'bordeaux:220'}])
 assert.equal(quote(60,change),null);
assert.equal(quote(60,grand),2.8);
for(const date of ['2026-12-19','2026-12-20','2026-12-25','2027-01-04','2026-12-17'])
 assert.equal(quote(60,grand,'10:00',date),null);
for(const [time,price] of [['06:59',null],['07:00',3.2],['19:00',3.2],['19:01',null],['23:30',null]])
 assert.equal(quote(60,{},time),price);
