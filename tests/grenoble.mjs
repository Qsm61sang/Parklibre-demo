import assert from 'node:assert/strict';
import {grenoblePrice} from '../beta/parklibre-live-map.mjs';
import {normalizeRegional} from '../beta/parklibre-live.mjs';
import model from '../beta/parking-model.js';
function quote(n,minutes=60,date='2026-12-21',time='10:00',change={}){
 const site=normalizeRegional('Grenoble',{id:'38185-P-'+String(n).padStart(3,'0')});
 const stay=model.plannedStay(date,time,minutes);
 return grenoblePrice({...site,coords:[site.location.lat,site.location.lon],...change},minutes,stay,stay.start-30000);
}
for(let n=1;n<=17;n++){
 const rates=[11,17].includes(n)?[]:n===9?[1.7]:n===10?[.3,.9,1.2]:[2,7,9.5];
 for(const [i,m] of [60,180,240].entries())assert.equal(quote(n,m,'2026-12-28'),rates[i]??null);
 assert.equal(quote(n,120,'2026-12-28'),null);
 assert.equal(quote(n,60,'2027-01-04'),null);
}
for(const n of [1,3,4]){
 assert.equal(quote(n,60,'2026-12-18','19:00'),0);
 assert.equal(quote(n,60,'2026-12-19','18:59'),null);
 assert.equal(quote(n,60,'2026-12-20','19:00'),null);
}
assert.equal(quote(12,180,'2026-12-24'),0);
assert.equal(quote(12,240,'2026-12-24'),null);
assert.equal(quote(12,60,'2026-12-24','23:30'),null);
assert.equal(quote(12,60,'2026-12-25'),null);
for(const change of [{name:'Autre'},{coords:[0,0]},{conflict:true}])assert.equal(quote(1,60,'2026-12-21','10:00',change),null);
