import assert from 'node:assert/strict';
import {marseillePrice} from '../beta/parklibre-live-map.mjs';
import {normalizeRegional} from '../beta/parklibre-live.mjs';
import model from '../beta/parking-model.js';
const parks=[
 ['Monthyon',43.290933678662,5.3752835750873],
 ['Baret Saint-Ferreol',43.29176415,5.379313044],
 ['Cours Julien',43.293540005612,5.3832685947418],
 ['Gambetta',43.299009952998,5.3831022977829],
 ['Corderie',43.290178145014,5.3691279888153]
];
for(const [nom,lat,lon] of parks){
 const site=normalizeRegional('Marseille',{nom,pointgeo:{lat,lon}});
 function quote(minutes,date='2026-12-21',time='10:00',change={}){
  const stay=model.plannedStay(date,time,minutes);
  return marseillePrice({...site,coords:[lat,lon],...change},minutes,stay,stay.start-30000);
 }
 for(const [minutes,price] of [[15,0],[30,0],[60,2.4],[90,null],[180,7.2],[360,11.7],[720,15.5]])assert.equal(quote(minutes),price);
 assert.equal(quote(60,'2026-12-21','23:30'),null);
 for(const date of ['2026-12-25','2027-01-04'])assert.equal(quote(60,date),null);
 for(const change of [{name:'Autre'},{coords:[0,0]},{conflict:true}])assert.equal(quote(60,'2026-12-21','10:00',change),null);
}
