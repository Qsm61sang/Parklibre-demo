import assert from 'node:assert/strict';
import {metparkPrice} from '../beta/parklibre-live-map.mjs';
import model from '../beta/parking-model.js';
const p={id:'bordeaux:222',name:'Gambetta',coords:[44.84001,-0.58301],operatorUrl:'https://www.mtpk.fr/'};
const grand={id:'bordeaux:593',name:'Grand Parc',coords:[44.8632,-0.57851]};
function quote(minutes,change={},time='10:00',date='2026-12-21'){
 const stay=model.plannedStay(date,time,minutes);
 return metparkPrice({...p,...change},minutes,stay,stay.start-30000);
}
for(const [duration,expected] of [[15,.8],[60,3.2],[180,9.6],[195,10.2],[240,12],[480,21.6],[495,null],[17,null]])
 assert.equal(quote(duration),expected);
for(const change of [{name:'Autre'},{coords:[0,0]},{operatorUrl:'https://example.invalid/'},{id:'bordeaux:220'}])
 assert.equal(quote(60,change),null);
assert.equal(quote(60,grand),2.8);
for(const date of ['2026-12-19','2026-12-20','2026-12-25','2027-02-01','2026-12-17'])
 assert.equal(quote(60,grand,'10:00',date),null);
for(const [time,price] of [['06:59',null],['07:00',3.2],['19:00',3.2],['19:01',null],['23:30',null]])
 assert.equal(quote(60,{},time),price);
const victor={id:'bordeaux:215',name:'Victor Hugo',coords:[44.83513,-0.57215]};
for(const [site,limit] of [[victor,105],[{},120],[grand,150]]){
 assert.equal(quote(limit,site,'20:00'),null);
 assert.equal(quote(limit+15,site,'20:00'),7);
 assert.equal(quote(180,site,'23:30'),7);
 assert.equal(quote(180,site,'04:00'),7);
 assert.equal(quote(180,site,'04:01'),null);
 assert.equal(quote(180,site,'19:59'),null);
 assert.equal(quote(660,site,'20:00'),7);
 assert.equal(quote(180,site,'23:30','2026-12-24'),null);
}
assert.equal(quote(180,grand,'23:30','2026-12-18'),null);
const jan='2027-01-04';
for(const [duration,hyper,centre] of [[15,.9,.7],[60,3.6,2.8],[180,10.8,8.4],[240,13.2,11.2],[480,22.8,22.4]]){
 assert.equal(quote(duration,{},'10:00',jan),hyper);
 assert.equal(quote(duration,grand,'10:00',jan),centre);
}
assert.equal(quote(120,victor,'20:00',jan),7.2);
assert.equal(quote(135,victor,'20:00',jan),7);
assert.equal(quote(180,grand,'20:00',jan),8.4);
assert.equal(quote(180,{},'19:00',jan),null);
assert.equal(quote(180,{},'23:00','2026-12-31'),null);
