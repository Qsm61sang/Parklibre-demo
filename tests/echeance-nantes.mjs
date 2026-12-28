import assert from 'node:assert/strict';
import {nightSites} from '../beta/live-rates.mjs';
import {naolibNight,plannedStay} from '../beta/parking-model.js';
import {nantesJanuary,nextTariffCheck} from '../beta/parklibre-live-map.mjs';

const before=plannedStay('2026-12-31','22:59',60);
const limit=plannedStay('2026-12-31','23:00',60);
const expiry=Date.parse('2027-01-01T00:00:00+01:00');
assert.equal(limit.end,expiry);
assert.equal(nextTariffCheck('Nantes',before.start-1000),before.start);
assert.equal(nextTariffCheck('Nantes',expiry-1),expiry);
assert.equal(nextTariffCheck('Nantes',expiry),expiry+60000);
assert.equal(nextTariffCheck('Rennes',before.start),Infinity);
const sites=Object.values(nightSites());
assert.ok(sites.length);
for(const site of sites){
 assert.equal(Date.parse(site.tariffExpiry),expiry);
 assert.ok(naolibNight(site,60,'22:59',before,before.start-60000)?.price>0);
 assert.equal(naolibNight(site,60,'23:00',limit,limit.start-60000),null);
}
console.log(sites.length,'parkings vérifiés');

const check=(site,day,time,n,price)=>{
 const stay=plannedStay(day,time,n);
 assert.equal(nantesJanuary(site,n,stay,stay.start-60000),price);
};
for(const site of sites){
 for(const [i,c] of [70,90,110,120,140,160,180,220,240,250,280,290,310,330,350,360,380,390].entries())
  check(site,'2027-01-04','19:00',(i+1)*10,c/100);
 for(const [minutes,price] of [[10,0.5],[60,3.5],[120,5.8],[180,7.9],[240,9],[250,null],[480,13.2],[540,14],[550,null]])
  check(site,'2027-01-04','08:00',minutes,price);
 check(site,'2027-01-04','18:00',60,3.5);
 check(site,'2027-01-01','10:00',60,null);
 check(site,'2027-01-04','23:00',240,3.90);
 check(site,'2027-01-04','07:00',60,1.60);
 check(site,'2027-01-04','07:01',60,null);
 check(site,'2027-01-04','18:59',60,null);
 check(site,'2027-01-04','19:00',15,null);
 check(site,'2027-01-01','19:00',60,null);
 check(site,'2026-12-30','19:00',60,null);
 check(site,'2027-01-31','23:00',60,null);
 check(site,'2027-02-01','19:00',60,null);
}
check({id:'naolib:autre'},'2027-01-04','19:00',60,null);
