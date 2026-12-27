import assert from 'node:assert/strict';
import {nightSites} from '../beta/live-rates.mjs';
import {plannedStay,naolibNight} from '../beta/parking-model.js';
import {lyonPrice} from '../beta/parklibre-live-map.mjs';

// Historical fixtures. Re-evaluate the 2026 grid as of each simulated arrival.
const holidays=new Set(['01-01','04-06','05-01','05-08','05-14','05-25','07-14','08-15','11-01','11-11','12-25']);
const sites=Object.values(nightSites());
assert.equal(sites.length,9);
const day=i=>new Date(Date.UTC(2026,0,i)).toISOString().slice(0,10);
let priced=0,withheld=0;
for(let i=1;i<=365;i++){
 const start=day(i),end=day(i+1);
 const stay=plannedStay(start,'23:30',60);
 assert.equal(stay.finish,end+' 00:30');
 const exceptional=[start,end].some(date=>holidays.has(date.slice(5)));
 for(const site of sites){
  const quote=naolibNight(site,60,'23:30',stay,stay.start-60000);
  const expected=exceptional?null:site.id==='naolib:288'?1.5:1.6;
  assert.equal(quote?.price??null,expected,site.id+' '+start);
  if(quote)priced++;else withheld++;
 }
}
console.log({priced,withheld});
const halles={id:'Lyon:LPA0703',name:'Parking LPA Les Halles',coords:[45.76287,4.85133]};
for(const [date,expected] of [['2026-12-19',7.2],['2026-12-24',null],['2026-12-25',null],['2026-12-31',null]]){
 const stay=plannedStay(date,'23:30',180);
 assert.equal(lyonPrice(halles,180,stay,stay.start-60000),expected,date);
}
for(const date of ['2026-03-28','2026-10-24']){
 const stay=plannedStay(date,'23:30',300);
 assert.equal(stay.clockChange,true);
 for(const site of sites)assert.equal(naolibNight(site,300,'23:30',stay,stay.start-60000),null);
}
assert.ok(plannedStay('2027-12-31','23:30',60).error);
